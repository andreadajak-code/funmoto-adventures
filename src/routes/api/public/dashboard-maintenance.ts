import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { invokeEmailFn } from "@/lib/email.server";
import { drainNotificationOutbox } from "@/lib/push-delivery.server";

export const Route = createFileRoute("/api/public/dashboard-maintenance")({
  server: { handlers: { POST: async ({ request }) => {
    const denied = await authenticateCronRequest(request);
    if (denied) return denied;
    const secret = process.env["PUSH_KEY_ENCRYPTION_SECRET"];
    if (!secret) return new Response("Notifications are not configured", { status: 503 });
    let emailError = false;
    try { await invokeEmailFn("email-sync", {}); } catch { emailError = true; console.error("Scheduled mailbox sync failed"); }
    const notifications = await drainNotificationOutbox(secret);
    return Response.json({ ok: !emailError, notifications }, { status: emailError ? 502 : 200 });
  } } },
});