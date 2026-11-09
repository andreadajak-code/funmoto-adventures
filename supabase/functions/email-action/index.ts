import { ImapClient } from "../_shared/imap.ts";
import { MAIL, adminClient, authorize, jsonHeaders, mailPassword } from "../_shared/mail.ts";

// Apply read/star/trash actions both locally and on the IMAP server.
interface ActionBody {
  id: string; // emails.id
  action: "read" | "unread" | "star" | "unstar" | "trash" | "untrash" | "delete";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!authorize(req)) return new Response("Unauthorized", { status: 401 });

  let body: ActionBody;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), { status: 400, headers: jsonHeaders });
  }

  if (!["read", "unread", "star", "unstar", "trash", "untrash", "delete"].includes(body.action)) return new Response(JSON.stringify({ ok: false, error: "Invalid action" }), { status: 400, headers: jsonHeaders });
  const supabase = adminClient();
  const { data: row } = await supabase
    .from("emails")
    .select("id, mailbox, imap_uid")
    .eq("id", body.id)
    .maybeSingle();
  if (!row) return new Response(JSON.stringify({ ok: false, error: "Not found" }), { status: 404, headers: jsonHeaders });

  // Update local DB state first (fast, always works).
  const patch: Record<string, unknown> = {};
  if (body.action === "read") patch.is_read = true;
  if (body.action === "unread") patch.is_read = false;
  if (body.action === "star") patch.is_starred = true;
  if (body.action === "unstar") patch.is_starred = false;
  if (body.action === "trash") patch.is_trashed = true;
  if (body.action === "untrash") patch.is_trashed = false;

  if (body.action === "delete") {
    const { error } = await supabase.from("emails").delete().eq("id", body.id);
    if (error) return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500, headers: jsonHeaders });
  } else if (Object.keys(patch).length) {
    const { error } = await supabase.from("emails").update(patch).eq("id", body.id);
    if (error) return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500, headers: jsonHeaders });
  }

  // Mirror to IMAP for INBOX messages that have a server UID.
  if (row.mailbox === "INBOX" && row.imap_uid) {
    const client = new ImapClient(MAIL.imapHost, MAIL.imapPort, MAIL.address, mailPassword());
    try {
      await client.connect();
      await client.login();
      await client.select("INBOX");
      const uid = Number(row.imap_uid);
      if (body.action === "read") await client.storeFlag(uid, "\\Seen", true);
      if (body.action === "unread") await client.storeFlag(uid, "\\Seen", false);
      if (body.action === "star") await client.storeFlag(uid, "\\Flagged", true);
      if (body.action === "unstar") await client.storeFlag(uid, "\\Flagged", false);
      if (body.action === "delete") {
        await client.storeFlag(uid, "\\Deleted", true);
        await client.expunge();
      }
      await client.logout();
    } catch (e) {
      console.error("email-action IMAP error", e);
      // Local state already updated; report soft failure.
      return new Response(JSON.stringify({ ok: true, imap: false, error: String(e?.message ?? e) }), {
        headers: jsonHeaders,
      });
    } finally {
      client.close();
    }
  }

  return new Response(JSON.stringify({ ok: true }), { headers: jsonHeaders });
});