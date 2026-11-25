import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

async function confirmBooking(session: any) {
  const code = (session.metadata?.booking_code ?? session.client_reference_id) as string | undefined;
  if (!code) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: updated } = await supabaseAdmin
    .from("bookings")
    .update({
      status: "confirmed",
      paid_at: new Date().toISOString(),
      stripe_session_id: session.id,
      stripe_payment_intent: (session.payment_intent as string | null) ?? null,
    })
    .eq("code", code)
    .not("approved_at", "is", null)
    .is("paid_at", null)
    .in("status", ["pending", "confirmed"])
    .select("id");
  if (updated?.length) {
    const { sendPush } = await import("@/lib/notify.server");
    await sendPush({
      event: "booking",
      title: "Deposit paid",
      body: `Booking ${code} deposit has been paid.`,
      url: "/admin/bookings",
    }).catch((e) => console.error("push failed", e));
  }
}

async function markRefunded(charge: any) {
  const intent = charge.payment_intent as string | undefined;
  if (!intent || !charge.refunded) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("bookings").update({ status: "refunded" }).eq("stripe_payment_intent", intent);
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          return Response.json({ received: true, ignored: "invalid env" });
        }
        const env: StripeEnv = rawEnv;
        let event;
        try {
          event = await verifyWebhook(request, env);
        } catch (e) {
          console.error("Webhook verification failed:", e);
          return new Response("Webhook error", { status: 400 });
        }
        try {
          const obj = event.data.object;
          if (event.type === "checkout.session.completed" && obj.payment_status !== "unpaid") await confirmBooking(obj);
          else if (event.type === "checkout.session.async_payment_succeeded") await confirmBooking(obj);
          else if (event.type === "charge.refunded") await markRefunded(obj);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook handling failed:", e);
          return new Response("Handler error", { status: 500 });
        }
      },
    },
  },
});
