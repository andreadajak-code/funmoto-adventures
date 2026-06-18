import PostalMime from "npm:postal-mime@2.2.5";
import { ImapClient } from "../_shared/imap.ts";
import { MAIL, adminClient, authorize, jsonHeaders, mailPassword } from "../_shared/mail.ts";

const MAX_MESSAGES_PER_SYNC = 3;
const MAX_FULL_MESSAGE_BYTES = 500_000;

// Sync new messages from one IMAP folder into the `emails` table.
async function syncFolder(
  client: ImapClient,
  supabase: ReturnType<typeof adminClient>,
  opts: { imapFolder: string; mailbox: string; direction: "in" | "out" },
): Promise<number> {
  const { imapFolder, mailbox, direction } = opts;
  let inserted = 0;
  const box = await client.select(imapFolder);

  const { data: state } = await supabase
    .from("email_sync_state")
    .select("last_uid, uidvalidity")
    .eq("mailbox", mailbox)
    .maybeSingle();

  let lastUid = state?.last_uid ?? 0;
  // If UIDVALIDITY changed, the server reassigned UIDs — resync from scratch.
  if (state && state.uidvalidity && state.uidvalidity !== box.uidvalidity) {
    lastUid = 0;
  }

  const allUids = await client.searchUids("ALL");
  let newUids = allUids.filter((u) => u > lastUid);
  // Keep each edge request comfortably under CPU limits. First sync starts
  // with the newest messages; later syncs advance in small batches.
  if (lastUid === 0 && newUids.length > MAX_MESSAGES_PER_SYNC) {
    newUids = newUids.slice(-MAX_MESSAGES_PER_SYNC);
  } else if (newUids.length > MAX_MESSAGES_PER_SYNC) {
    newUids = newUids.slice(0, MAX_MESSAGES_PER_SYNC);
  }

  let maxUid = lastUid;
  for (const uid of newUids) {
    const headerMsg = await client.fetchMessageHeader(uid);
    if (!headerMsg) continue;
    const msg = !headerMsg.size || headerMsg.size <= MAX_FULL_MESSAGE_BYTES
      ? (await client.fetchMessage(uid)) ?? headerMsg
      : headerMsg;
    const parsed = await PostalMime.parse(msg.raw);
    const fromAddr = parsed.from?.address ?? "";
    const text = parsed.text ?? "";
    const html = parsed.html ?? "";
    const snippet = (text || html.replace(/<[^>]+>/g, " ") || (headerMsg.size && headerMsg.size > MAX_FULL_MESSAGE_BYTES ? "Large message synced without body preview." : ""))
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200);
    const refs = parsed.references ?? "";
    const threadKey =
      parsed.inReplyTo ||
      (typeof refs === "string" ? refs.split(/\s+/)[0] : "") ||
      parsed.messageId ||
      `uid-${uid}`;

    const { error } = await supabase.from("emails").upsert(
      {
        mailbox,
        imap_uid: uid,
        message_id: parsed.messageId ?? null,
        in_reply_to: parsed.inReplyTo ?? null,
        references_ids: typeof refs === "string" ? refs : null,
        thread_key: threadKey,
        direction,
        from_name: parsed.from?.name ?? null,
        from_email: fromAddr,
        to_emails: (parsed.to ?? []).map((a) => a.address ?? "").filter(Boolean),
        cc_emails: (parsed.cc ?? []).map((a) => a.address ?? "").filter(Boolean),
        subject: parsed.subject ?? "(no subject)",
        snippet,
        body_text: text || null,
        body_html: html || null,
        message_date: parsed.date ? new Date(parsed.date).toISOString() : new Date().toISOString(),
        is_read: direction === "out" ? true : headerMsg.flags.some((f) => f.toLowerCase() === "\\seen"),
        size_bytes: headerMsg.size ?? msg.raw.length,
      },
      { onConflict: "mailbox,imap_uid" },
    );
    if (!error) {
      inserted += 1;
      if (uid > maxUid) maxUid = uid;
    } else {
      console.error("upsert error", error.message);
    }
  }

  await supabase.from("email_sync_state").upsert(
    {
      mailbox,
      last_uid: maxUid,
      uidvalidity: box.uidvalidity,
      last_synced_at: new Date().toISOString(),
    },
    { onConflict: "mailbox" },
  );

  return inserted;
}

// Find the IMAP folder that holds sent mail (name varies by provider).
function findSentFolder(names: string[]): string | null {
  const lower = names.map((n) => ({ name: n, l: n.toLowerCase() }));
  return (
    lower.find((x) => x.l === "sent")?.name ||
    lower.find((x) => x.l === "inbox.sent")?.name ||
    lower.find((x) => /(^|[./])sent([./]|$)|sent items|sent mail/.test(x.l))?.name ||
    null
  );
}

// Pull new messages from the IMAP INBOX and Sent folder into the `emails` table.
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!authorize(req)) return new Response("Unauthorized", { status: 401 });

  const supabase = adminClient();
  const client = new ImapClient(MAIL.imapHost, MAIL.imapPort, MAIL.address, mailPassword());
  let inserted = 0;

  try {
    await client.connect();
    await client.login();
    inserted += await syncFolder(client, supabase, { imapFolder: "INBOX", mailbox: "INBOX", direction: "in" });

    // Also pull the Sent folder so the dashboard Sent view reflects mail sent
    // from webmail / other clients, not just messages composed here.
    try {
      const mailboxes = await client.listMailboxes();
      const sentFolder = findSentFolder(mailboxes);
      if (sentFolder) {
        await syncFolder(client, supabase, { imapFolder: sentFolder, mailbox: "Sent", direction: "out" });
      }
    } catch (e) {
      console.error("sent-folder sync failed", e);
    }

    await client.logout();
    if (inserted > 0) {
      try {
        await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/push-send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
            "x-internal-secret": mailPassword(),
          },
          body: JSON.stringify({
            event: "email",
            title: inserted === 1 ? "New email" : `${inserted} new emails`,
            body: "You have new messages in your inbox.",
            url: "/admin/mail",
          }),
        });
      } catch (e) {
        console.error("push notify failed", e);
      }
    }
    return new Response(JSON.stringify({ ok: true, inserted }), { headers: jsonHeaders });
  } catch (e) {
    console.error("email-sync error", e);
    return new Response(JSON.stringify({ ok: false, error: String(e?.message ?? e) }), {
      status: 500,
      headers: jsonHeaders,
    });
  } finally {
    client.close();
  }
});