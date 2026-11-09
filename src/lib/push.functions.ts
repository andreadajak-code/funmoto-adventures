import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isAllowedPushEndpoint } from "./push-rules";
import { getPushKeys, deliverPush } from "./push-delivery.server";

async function assertCrew(context: any) {
  const { data, error } = await context.supabase.rpc("is_staff", { _user_id: context.userId });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Crew access required");
}

export const getPushConfiguration = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertCrew(context);
  const secret = process.env["PUSH_KEY_ENCRYPTION_SECRET"];
  if (!secret) return { configured: false, publicKey: "" };
  const keys = await getPushKeys(secret);
  return { configured: true, publicKey: keys.publicKey };
});

export const testPushNotification = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertCrew(context);
  const secret = process.env["PUSH_KEY_ENCRYPTION_SECRET"];
  if (!secret) throw new Error("Notifications are not configured");
  return deliverPush({ event: "booking", title: "Funmoto notification test", body: "Your crew notifications are connected.", url: "/admin/settings" }, secret, context.userId);
});

const SubInput = z.object({
  endpoint: z.string().url().max(2000).refine(isAllowedPushEndpoint, "Unsupported push service"),
  p256dh: z.string().min(1).max(500),
  auth: z.string().min(1).max(500),
  userAgent: z.string().max(500).optional(),
});

export const savePushSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SubInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCrew(context);
    const { supabase, userId } = context;
    const { error } = await (supabase as any)
      .from("push_subscriptions")
      .upsert(
        {
          user_id: userId,
          endpoint: data.endpoint,
          p256dh: data.p256dh,
          auth: data.auth,
          user_agent: data.userAgent ?? null,
        },
        { onConflict: "endpoint" },
      );
    if (error) throw new Error(error.message);
    const { error: prefsError } = await (supabase as any)
      .from("notification_preferences")
      .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });
    if (prefsError) throw new Error(prefsError.message);
    return { ok: true };
  });

export const deletePushSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ endpoint: z.string().max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await (supabase as any)
      .from("push_subscriptions")
      .delete()
      .eq("user_id", userId)
      .eq("endpoint", data.endpoint);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getNotificationPrefs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCrew(context);
    const { supabase, userId } = context;
    const { data, error } = await (supabase as any)
      .from("notification_preferences")
      .select("enabled, on_booking, on_email, on_comment, on_inquiry")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    const { count, error: countError } = await (supabase as any)
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);
    if (countError) throw new Error(countError.message);
    return {
      prefs: data ?? { enabled: true, on_booking: true, on_email: true, on_comment: true, on_inquiry: true },
      deviceCount: count ?? 0,
    };
  });

const PrefsInput = z.object({
  enabled: z.boolean(),
  on_booking: z.boolean(),
  on_email: z.boolean(),
  on_comment: z.boolean(),
  on_inquiry: z.boolean(),
});

export const saveNotificationPrefs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => PrefsInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCrew(context);
    const { supabase, userId } = context;
    const { error } = await (supabase as any)
      .from("notification_preferences")
      .upsert({ user_id: userId, ...data }, { onConflict: "user_id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });