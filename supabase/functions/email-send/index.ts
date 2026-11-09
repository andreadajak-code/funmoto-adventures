import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { MAIL, adminClient, authorize, jsonHeaders, mailPassword } from "../_shared/mail.ts";

interface SendBody {
  to: string | string[];
  cc?: string[];
  replyTo?: string;
  subject: string;
  text?: string;
  html?: string;
  inReplyTo?: string | null;
  references?: string | null;
  threadKey?: string | null;
  // When true (form notifications/autoreplies), don't store in the dashboard Sent view.
  store?: boolean;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!authorize(req)) return new Response("Unauthorized", { status: 401 });

  let body: SendBody;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), { status: 400, headers: jsonHeaders });
  }

  const toList = Array.isArray(body.to) ? body.to : [body.to];
  if (!toList.length || !body.subject) {
    return new Response(JSON.stringify({ ok: false, error: "Missing to/subject" }), { status: 400, headers: jsonHeaders });
  }

  const client = new SMTPClient({
    connection: {
      hostname: MAIL.smtpHost,
      port: MAIL.smtpPort,
      tls: true,
      auth: { username: MAIL.address, password: mailPassword() },
    },
  });

  try {
    const headers: Record<string, string> = {};
    if (body.inReplyTo) headers["In-Reply-To"] = body.inReplyTo;
    if (body.references) headers["References"] = body.references;
    const messageId = `<${crypto.randomUUID()}@funmoto-adventures.com>`;
    headers["Message-ID"] = messageId;

    await client.send({
      from: `${MAIL.fromName} <${MAIL.address}>`,
      to: toList,
      cc: body.cc && body.cc.length ? body.cc : undefined,
      replyTo: body.replyTo || undefined,
      subject: body.subject,
      content: body.text ?? (body.html ? body.html.replace(/<[^>]+>/g, " ") : ""),
      html: body.html ?? undefined,
      headers: Object.keys(headers).length ? headers : undefined,
    });
    await client.close();

    if (body.store !== false) {
      const supabase = adminClient();
      const text = body.text ?? "";
      const html = body.html ?? "";
      const snippet = (text || html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 200);
      const { error: storageError } = await supabase.from("emails").insert({
        message_id: messageId,
        mailbox: "Sent",
        direction: "out",
        thread_key: body.threadKey ?? body.inReplyTo ?? `out-${Date.now()}`,
        in_reply_to: body.inReplyTo ?? null,
        references_ids: body.references ?? null,
        from_name: MAIL.fromName,
        from_email: MAIL.address,
        to_emails: toList,
        cc_emails: body.cc ?? [],
        subject: body.subject,
        snippet,
        body_text: text || null,
        body_html: html || null,
        message_date: new Date().toISOString(),
        is_read: true,
      });
      if (storageError) return new Response(JSON.stringify({ ok: true, warning: "Message sent, but the Sent copy could not be saved. Do not resend." }), { headers: jsonHeaders });
    }

    return new Response(JSON.stringify({ ok: true }), { headers: jsonHeaders });
  } catch (e) {
    try { await client.close(); } catch (_) { /* ignore */ }
    console.error("email-send error", e);
    return new Response(JSON.stringify({ ok: false, error: String(e?.message ?? e) }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
});