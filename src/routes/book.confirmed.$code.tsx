import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getBookingByCode } from "@/lib/booking.functions";

export const Route = createFileRoute("/book/confirmed/$code")({
  loader: ({ params }) => getBookingByCode({ data: { code: params.code } }),
  component: ConfirmedPage,
  head: ({ matches }) => applyPageHead("booking_confirmed", ({ meta: [{ title: "Booking confirmed · Funmoto" }, { name: "robots", content: "noindex" }] }), matches),
});

function ConfirmedPage() {
  const pageText = usePageText("booking_confirmed");
  const { code } = Route.useParams();
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-20">
      <div className="max-w-lg text-center">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">{pageText("confirmation_text_1")}</p>
        <h1 className="font-display text-4xl font-extrabold mt-3">{pageText("confirmation_text_2")}</h1>
        <p className="text-muted-foreground mt-4">
          {pageText("confirmation_text_3")}<strong>{code}</strong> {pageText("confirmation_text_4")}</p>
        <div className="mt-10"><Link to="/" className="underline underline-offset-4">{pageText("confirmation_text_5")}</Link></div>
      </div>
    </main>
  );
}