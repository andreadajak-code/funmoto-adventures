import { createFileRoute, Link } from "@tanstack/react-router";
import { getBookingByCode } from "@/lib/booking.functions";

export const Route = createFileRoute("/book/confirmed/$code")({
  loader: ({ params }) => getBookingByCode({ data: { code: params.code } }),
  component: ConfirmedPage,
  head: () => ({ meta: [{ title: "Booking confirmed · Funmoto" }, { name: "robots", content: "noindex" }] }),
});

function ConfirmedPage() {
  const { code } = Route.useParams();
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-20">
      <div className="max-w-lg text-center">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">Confirmed</p>
        <h1 className="font-display text-4xl font-extrabold mt-3">You're locked in.</h1>
        <p className="text-muted-foreground mt-4">
          Reservation <strong>{code}</strong> is confirmed. A receipt and itinerary are on the way to your inbox.
        </p>
        <div className="mt-10"><Link to="/" className="underline underline-offset-4">Back to home</Link></div>
      </div>
    </main>
  );
}