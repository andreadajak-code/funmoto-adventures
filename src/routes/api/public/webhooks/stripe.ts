import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendPush } from "@/lib/notify.server";

/**
 * Stripe webhook receiver.
 *
 * IMPORTANT: signature verification is enforced once STRIPE_WEBHOOK_SECRET is
 * configured. Without it the endpoint refuses every request — we never
 * mutate bookings from an unverified payload.
 */
export const Route = createFileRoute("/api/public/webhooks/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET;
        const sigHeader = request.headers.get("stripe-signature");
        const raw = await request.text();

        if (!secret) {
          console.warn("Stripe webhook hit but STRIPE_WEBHOOK_SECRET not set");
          return new Response("Webhook secret not configured", { status: 503 });
        }
        if (!sigHeader) return new Response("Missing signature", { status: 400 });

        // Stripe signature header: t=timestamp,v1=signature[,v1=...]
        const parts = Object.fromEntries(
          sigHeader.split(",").map((kv) => {
            const i = kv.indexOf("=");
            return [kv.slice(0, i), kv.slice(i + 1)];
          }),
        ) as Record<string, string>;
        const ts = parts["t"];
        const v1 = parts["v1"];
        if (!ts || !v1) return new Response("Bad signature header", { status: 400 });

        const enc = new TextEncoder();
        const key = await crypto.subtle.importKey(
          "raw",
          enc.encode(secret),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["sign"],
        );
        const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(`${ts}.${raw}`));
        const expected = Array.from(new Uint8Array(sigBuf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");

        // constant-time compare
        if (expected.length !== v1.length) return new Response("Invalid signature", { status: 401 });
        let diff = 0;
        for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ v1.charCodeAt(i);
        if (diff !== 0) return new Response("Invalid signature", { status: 401 });

        const event = JSON.parse(raw);
        try {
          if (event.type === "checkout.session.completed") {
            const session = event.data.object;
            const code = session.client_reference_id as string | undefined;
            const paymentIntent = session.payment_intent as string | undefined;
            if (code) {
              await supabaseAdmin
                .from("bookings")
                .update({
                  status: "confirmed",
                  stripe_session_id: session.id,
                  stripe_payment_intent: paymentIntent ?? null,
                })
                .eq("code", code);
              await sendPush({
                event: "booking",
                title: "New booking confirmed",
                body: `Booking ${code} has been paid and confirmed.`,
                url: "/admin/bookings",
              });
            }
          } else if (event.type === "checkout.session.expired" || event.type === "payment_intent.canceled") {
            const obj = event.data.object;
            const code = obj.client_reference_id as string | undefined;
            if (code) {
              await supabaseAdmin.from("bookings").update({ status: "cancelled" }).eq("code", code);
            }
          } else if (event.type === "charge.refunded") {
            const obj = event.data.object;
            const intent = obj.payment_intent as string | undefined;
            if (intent) {
              await supabaseAdmin
                .from("bookings")
                .update({ status: "refunded" })
                .eq("stripe_payment_intent", intent);
            }
          }
        } catch (e) {
          console.error("Stripe webhook handling failed:", e);
          return new Response("Handler error", { status: 500 });
        }

        return new Response("ok", { status: 200 });
      },
    },
  },
});