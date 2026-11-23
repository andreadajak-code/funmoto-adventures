import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getBookingByCode } from "@/lib/booking.functions";

export const Route = createFileRoute("/book/pending/$code")({
  loader: ({ params }) => getBookingByCode({ data: { code: params.code } }),
  component: PendingBookingPage,
  head: ({ matches }) => applyPageHead("booking_pending", ({ meta: [{ title: "Booking received · Funmoto" }, { name: "robots", content: "noindex" }] }), matches),
});

function PendingBookingPage() {
  const pageText = usePageText("booking_pending");
  const { code } = Route.useParams();
  const booking = Route.useLoaderData() as { code: string; total_cents: number; deposit_cents: number; currency: string } | null;
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-20">
      <div className="max-w-lg text-center">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">{pageText("request_received_text_1")}</p>
        <h1 className="font-display text-4xl font-extrabold mt-3">{pageText("request_received_text_2")}{code}</h1>
        <p className="text-muted-foreground mt-4">
          {pageText("request_received_text_3")}</p>
        {booking && (
          <p className="mt-6 text-sm">
            {pageText("request_received_text_4")}{" "}
            <strong>
              {new Intl.NumberFormat("en-US", { style: "currency", currency: booking.currency }).format(booking.deposit_cents / 100)}
            </strong>
          </p>
        )}
        <div className="mt-10 flex gap-3 justify-center">
          <Link to="/" className="underline underline-offset-4">{pageText("request_received_text_5")}</Link>
        </div>
      </div>
    </main>
  );
}