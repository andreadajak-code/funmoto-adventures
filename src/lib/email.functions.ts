import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { invokeEmailFn } from "./email.server";
import { escapeMailSearch } from "./email-rules";

async function assertStaff(context: any) {
  const { data, error } = await context.supabase.rpc("is_staff", { _user_id: context.userId });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

const FolderSchema = z.object({
  folder: z.enum(["inbox", "sent", "starred", "trash"]).default("inbox"),
  search: z.string().trim().max(120).optional(),
});

export const listEmails = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => FolderSchema.parse(d ?? {}))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    let q = context.supabase
      .from("emails")
      .select("id, mailbox, direction, from_name, from_email, to_emails, subject, snippet, message_date, is_read, is_starred, is_trashed, thread_key")
      .order("message_date", { ascending: false })
      .limit(200);

    if (data.folder === "inbox") q = q.eq("mailbox", "INBOX").eq("is_trashed", false);
    else if (data.folder === "sent") q = q.eq("mailbox", "Sent").eq("is_trashed", false);
    else if (data.folder === "starred") q = q.eq("is_starred", true).eq("is_trashed", false);
    else if (data.folder === "trash") q = q.eq("is_trashed", true);

    if (data.search) {
      const s = `%${escapeMailSearch(data.search)}%`;
      q = q.or(`subject.ilike.${s},from_email.ilike.${s},snippet.ilike.${s}`);
    }

    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);

    const { count, error: countError } = await context.supabase
      .from("emails")
      .select("id", { count: "exact", head: true })
      .eq("mailbox", "INBOX")
      .eq("is_trashed", false)
      .eq("is_read", false);
    if (countError) throw new Error(countError.message);

    return { emails: rows ?? [], unread: count ?? 0 };
  });

export const getEmail = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { data: row, error } = await context.supabase
      .from("emails")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Not found");
    if (!row.is_read && row.mailbox === "INBOX") {
      const { error: readError } = await context.supabase.from("emails").update({ is_read: true }).eq("id", row.id);
      if (readError) throw new Error(readError.message);
      row.is_read = true;
    }
    const root = row.references_ids?.split(/\s+/)[0] || row.thread_key || row.message_id;
    let thread = [row];
    if (root) {
      const { data: messages, error: threadError } = await context.supabase.from("emails").select("*").eq("is_trashed", false).or(`thread_key.eq.${root.replace(/[(),"]/g, "")},message_id.eq.${root.replace(/[(),"]/g, "")}`).order("message_date");
      if (threadError) throw new Error(threadError.message);
      thread = (messages ?? []).some(message => message.id === row.id) ? messages ?? [row] : [...messages ?? [], row];
    }
    return { email: row, thread };
  });

export const syncInbox = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    return await invokeEmailFn("email-sync", {});
  });

export const emailAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      action: z.enum(["read", "unread", "star", "unstar", "trash", "untrash", "delete"]),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    return await invokeEmailFn("email-action", data);
  });

const SendSchema = z.object({
  to: z.array(z.string().email()).min(1).max(20),
  cc: z.array(z.string().email()).max(20).optional(),
  subject: z.string().trim().min(1).max(300),
  text: z.string().max(50000).optional(),
  html: z.string().max(200000).optional(),
  inReplyTo: z.string().max(998).nullable().optional(),
  references: z.string().max(4000).nullable().optional(),
  threadKey: z.string().max(998).nullable().optional(),
});

export const sendEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SendSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    return await invokeEmailFn("email-send", { ...data, store: true });
  });