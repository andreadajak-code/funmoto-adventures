import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listBikesAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/bikes")({
  component: BikesAdmin,
});

function BikesAdmin() {
  const fetchBikes = useServerFn(listBikesAdmin);
  const { data, isLoading } = useQuery({ queryKey: ["admin-bikes"], queryFn: () => fetchBikes() });

  return (
    <div className="max-w-6xl">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl">Bikes</h1>
          <p className="text-muted-foreground text-sm">{data?.length ?? 0} bikes in fleet</p>
        </div>
      </div>

      <div className="border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Bike</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Daily</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Visibility</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            )}
            {data?.map((b) => (
              <tr key={b.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">
                  <Link to="/admin/bikes/$id" params={{ id: b.id }} className="hover:underline">{b.name}</Link>
                  <div className="text-xs text-muted-foreground">{b.brand ?? ""} · /{b.slug}</div>
                </td>
                <td className="px-4 py-3">{b.category ?? "—"}</td>
                <td className="px-4 py-3 text-right">{b.currency} {(b.daily_rate_cents / 100).toFixed(0)}</td>
                <td className="px-4 py-3 text-right">{b.stock}</td>
                <td className="px-4 py-3 capitalize">{b.status}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 text-xs ${b.published ? "bg-olive/15 text-olive" : "bg-muted text-muted-foreground"}`}>
                    {b.published ? "Published" : "Draft"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}