import { createFileRoute, Link } from "@tanstack/react-router";
import { getBookingByCode } from "@/lib/booking.functions";

export const Route = createFileRoute("/book/pending/$code")({
  loader: ({ params }) => getBookingByCode({ data: { code: params.code } }),
  component: PendingBookingPage,
  head: () => ({ meta: [{ title: "Booking received · Funmoto" }, { name: "robots", content: "noindex" }] }),
});

function PendingBookingPage() {
  const { code } = Route.useParams();
  const booking = Route.useLoaderData() as { code: string; total_cents: number; deposit_cents: number; currency: string } | null;
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-20">
      <div className="max-w-lg text-center">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">Booking received</p>
        <h1 className="font-display text-4xl font-extrabold mt-3">Reservation {code}</h1>
        <p className="text-muted-foreground mt-4">
          We've recorded your request. Payment isn't live yet — our team will email you within 24 hours to finalise the
          deposit and confirm your dates.
        </p>
        {booking && (
          <p className="mt-6 text-sm">
            Deposit due:{" "}
            <strong>
              {new Intl.NumberFormat("en-US", { style: "currency", currency: booking.currency }).format(booking.deposit_cents / 100)}
            </strong>
          </p>
        )}
        <div className="mt-10 flex gap-3 justify-center">
          <Link to="/" className="underline underline-offset-4">Back to home</Link>
        </div>
      </div>
    </main>
  );
}