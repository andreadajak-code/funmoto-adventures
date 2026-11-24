import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { useCallback } from "react";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { createDepositCheckout } from "@/lib/payments.functions";

export function DepositCheckout({ code }: { code: string }) {
  const fetchClientSecret = useCallback(async () => {
    const result = await createDepositCheckout({
      data: {
        code,
        environment: getStripeEnvironment(),
        returnUrl: `${window.location.origin}/book/confirmed/${code}`,
      },
    });
    if ("error" in result) throw new Error(result.error);
    if (!result.clientSecret) throw new Error("Payment form could not be started.");
    return result.clientSecret;
  }, [code]);

  return (
    <div id="checkout" className="w-full overflow-hidden rounded-md border border-border bg-card">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
