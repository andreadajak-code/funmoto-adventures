import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getBookingByCode } from "@/lib/booking.functions";
import { ClientOnly } from "@tanstack/react-router";
import { DepositCheckout } from "@/components/site/DepositCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";

export const Route = createFileRoute("/book/pending/$code")({
  loader: ({ params }) => getBookingByCode({ data: { code: params.code } }),
  component: PendingBookingPage,
  head: ({ matches }) => applyPageHead("booking_pending", ({ meta: [{ title: "Booking received · Funmoto" }, { name: "robots", content: "noindex" }] }), matches),
});

function PendingBookingPage() {
  const pageText = usePageText("booking_pending");
  const { code } = Route.useParams();
  const booking = Route.useLoaderData() as { code: string; total_cents: number; deposit_cents: number; currency: string; status: string; approved_at: string | null; paid_at: string | null } | null;
  return (
    <main className="min-h-screen">
      <PaymentTestModeBanner />
      <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">{pageText("request_received_text_1")}</p>
        <h1 className="font-display text-4xl font-extrabold mt-3">{pageText("request_received_text_2")}{code}</h1>
        <p className="text-muted-foreground mt-4 whitespace-pre-line">
          {booking?.paid_at ? pageText("request_paid_text") : booking?.approved_at ? pageText("request_received_text_3") : pageText("request_awaiting_text")}</p>
        {booking?.approved_at && (
          <p className="mt-6 text-sm">
            {pageText("request_received_text_4")}{" "}
            <strong>
              {new Intl.NumberFormat("en-US", { style: "currency", currency: booking.currency }).format(booking.deposit_cents / 100)}
            </strong>
          </p>
        )}
        {booking && booking.approved_at && !booking.paid_at && booking.status !== "cancelled" && booking.deposit_cents >= 50 && (
          <div className="mt-8 text-left">
            <ClientOnly fallback={<div className="h-96 rounded-md border border-border bg-card" />}>
              <DepositCheckout code={code} />
            </ClientOnly>
          </div>
        )}
        <div className="mt-10 flex gap-3 justify-center">
          <Link to="/" className="underline underline-offset-4">{pageText("request_received_text_5")}</Link>
        </div>
      </div>
    </main>
  );
}