import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listBookingsAdmin } from "@/lib/booking.functions";

export const Route = createFileRoute("/_authenticated/admin/bookings")({
  component: BookingsAdmin,
});

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-rose-100 text-rose-900",
  completed: "bg-sky-100 text-sky-900",
  refunded: "bg-zinc-200 text-zinc-800",
};

const fmt = (cents: number, ccy = "EUR") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(cents / 100);

function BookingsAdmin() {
  const fetchList = useServerFn(listBookingsAdmin);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-bookings"],
    queryFn: () => fetchList(),
  });

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Bookings</h1>
          <p className="text-muted-foreground text-sm">Latest 200 reservations across all channels.</p>
        </div>
      </div>

      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {error && <p className="text-destructive">{(error as Error).message}</p>}

      {data && (
        <div className="border rounded-md overflow-hidden bg-background">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium">Riders</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">No bookings yet.</td></tr>
              )}
              {data.map((b: any) => (
                <tr key={b.id} className="border-t">
                  <td className="px-4 py-3 font-mono">{b.code}</td>
                  <td className="px-4 py-3 capitalize">{b.type.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3">{b.start_date} → {b.end_date}</td>
                  <td className="px-4 py-3">{b.party_size}</td>
                  <td className="px-4 py-3 tabular-nums">{fmt(b.total_cents, b.currency)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${STATUS_STYLES[b.status] ?? ""}`}>{b.status}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to="/admin/bookings/$id" params={{ id: b.id }} className="text-foreground underline underline-offset-4">Open</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}