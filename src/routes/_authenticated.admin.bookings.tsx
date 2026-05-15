import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/bookings")({
  component: BookingsAdmin,
});

function BookingsAdmin() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl">Bookings</h1>
      <p className="text-muted-foreground mt-2">
        Booking engine ships in Phase 2 along with Stripe checkout and the customer flow.
        For now, contact requests appear under <span className="font-mono">/admin/customers</span>.
      </p>
    </div>
  );
}