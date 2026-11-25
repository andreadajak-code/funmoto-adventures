import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";

// Tours and rentals are in-person services: Stripe calculates and collects tax
// only (seller files and remits). Full compliance handling is digital-only.
const SERVICE_TAX_CODE = "txcd_20030000";

const Input = z.object({
  code: z.string().regex(/^FM-[A-Z0-9]{3,12}$/),
  environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().url().max(500),
});

export const createDepositCheckout = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<{ clientSecret: string } | { error: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: booking } = await supabaseAdmin
      .from("bookings")
      .select("id,code,status,approved_at,paid_at,currency,deposit_cents,customers(email)")
      .eq("code", data.code)
      .maybeSingle();
    if (!booking) return { error: "Booking not found." };
    if (booking.status === "cancelled" || booking.status === "refunded" || booking.paid_at) return { error: "This booking is already paid or closed." };
    if (!booking.approved_at) return { error: "This booking hasn't been approved yet. We'll email you a payment link once it is." };
    if (!booking.deposit_cents || booking.deposit_cents < 50) return { error: "No deposit is due for this booking." };

    const email = (booking as any).customers?.email as string | undefined;
    try {
      const stripe = createStripeClient(data.environment as StripeEnv);
      const name = `Booking ${booking.code} — deposit`;
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        line_items: [{
          quantity: 1,
          price_data: {
            currency: booking.currency.toLowerCase(),
            unit_amount: booking.deposit_cents,
            tax_behavior: "inclusive",
            product_data: { name, tax_code: SERVICE_TAX_CODE },
          },
        }],
        automatic_tax: { enabled: true },
        client_reference_id: booking.code,
        metadata: { booking_code: booking.code, managed_payments: "false" },
        payment_intent_data: { description: name, metadata: { booking_code: booking.code } },
        ...(email && { customer_email: email }),
      });
      await supabaseAdmin.from("bookings").update({ stripe_session_id: session.id }).eq("id", booking.id);
      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });
