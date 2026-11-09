import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertCrew(context: any) {
  const { data, error } = await context.supabase.rpc("is_staff", { _user_id: context.userId });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Crew access required");
}
export const listCustomersAdmin = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertCrew(context);
  const { data, error } = await context.supabase.from("customers").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  return data ?? [];
});
export const updateInquiryAdmin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().uuid(), status: z.enum(["new", "replied", "closed"]) }).parse(input)).handler(async ({ data, context }) => {
  await assertCrew(context);
  const { error } = await context.supabase.from("form_submissions").update({ status: data.status }).eq("id", data.id);
  if (error) throw new Error(error.message);
  return { ok: true };
});
export const updateMediaAdmin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().uuid(), alt: z.string().max(300) }).parse(input)).handler(async ({ data, context }) => {
  const { data: allowed, error: roleError } = await context.supabase.rpc("can_edit_content", { _user_id: context.userId });
  if (roleError) throw new Error(roleError.message);
  if (!allowed) throw new Error("Editor access required");
  const { error } = await context.supabase.from("media").update({ alt: data.alt }).eq("id", data.id);
  if (error) throw new Error(error.message);
  return { ok: true };
});