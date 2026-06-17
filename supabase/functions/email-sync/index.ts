import PostalMime from "npm:postal-mime@2.2.5";
import { ImapClient } from "../_shared/imap.ts";
import { MAIL, adminClient, authorize, jsonHeaders, mailPassword } from "../_shared/mail.ts";

// Pull new messages from the IMAP INBOX into the `emails` table.
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!authorize(req)) {
    console.log("AUTH FAIL", {
      hasHeader: !!req.headers.get("x-internal-secret"),
      hasKey: !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
      match: req.headers.get("x-internal-secret") === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
    });
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = adminClient();
  const client = new ImapClient(MAIL.imapHost, MAIL.imapPort, MAIL.address, mailPassword());
  let inserted = 0;

  try {
    await client.connect();
    await client.login();
    const box = await client.select("INBOX");

    const { data: state } = await supabase
      .from("email_sync_state")
      .select("last_uid, uidvalidity")
      .eq("mailbox", "INBOX")
      .maybeSingle();

    let lastUid = state?.last_uid ?? 0;
    // If UIDVALIDITY changed, the server reassigned UIDs — resync from scratch.
    if (state && state.uidvalidity && state.uidvalidity !== box.uidvalidity) {
      lastUid = 0;
    }

    const allUids = await client.searchUids("ALL");
    let newUids = allUids.filter((u) => u > lastUid);
    // On first sync, only pull the most recent 80 to keep it fast.
    if (lastUid === 0 && newUids.length > 80) newUids = newUids.slice(-80);

    let maxUid = lastUid;
    for (const uid of newUids) {
      const msg = await client.fetchMessage(uid);
      if (!msg) continue;
      const parsed = await PostalMime.parse(msg.raw);
      const fromAddr = parsed.from?.address ?? "";
      const text = parsed.text ?? "";
      const html = parsed.html ?? "";
      const snippet = (text || html.replace(/<[^>]+>/g, " "))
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
          mailbox: "INBOX",
          imap_uid: uid,
          message_id: parsed.messageId ?? null,
          in_reply_to: parsed.inReplyTo ?? null,
          references_ids: typeof refs === "string" ? refs : null,
          thread_key: threadKey,
          direction: "in",
          from_name: parsed.from?.name ?? null,
          from_email: fromAddr,
          to_emails: (parsed.to ?? []).map((a) => a.address ?? "").filter(Boolean),
          cc_emails: (parsed.cc ?? []).map((a) => a.address ?? "").filter(Boolean),
          subject: parsed.subject ?? "(no subject)",
          snippet,
          body_text: text || null,
          body_html: html || null,
          message_date: parsed.date ? new Date(parsed.date).toISOString() : new Date().toISOString(),
          is_read: msg.flags.some((f) => f.toLowerCase() === "\\seen"),
          size_bytes: msg.raw.length,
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
        mailbox: "INBOX",
        last_uid: maxUid,
        uidvalidity: box.uidvalidity,
        last_synced_at: new Date().toISOString(),
      },
      { onConflict: "mailbox" },
    );

    await client.logout();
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