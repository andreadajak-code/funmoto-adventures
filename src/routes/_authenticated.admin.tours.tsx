import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listToursAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/tours")({
  component: ToursAdmin,
});

function ToursAdmin() {
  const fetchTours = useServerFn(listToursAdmin);
  const { data, isLoading } = useQuery({ queryKey: ["admin-tours"], queryFn: () => fetchTours() });

  return (
    <div className="max-w-6xl">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl">Tours</h1>
          <p className="text-muted-foreground text-sm">{data?.length ?? 0} tours in catalogue</p>
        </div>
      </div>

      <div className="border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            )}
            {data?.map((t) => (
              <tr key={t.id} className="border-t border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">
                  <Link to="/admin/tours/$id" params={{ id: t.id }} className="hover:underline">
                    {t.title}
                  </Link>
                  <div className="text-xs text-muted-foreground">/{t.slug}</div>
                </td>
                <td className="px-4 py-3">{t.region ?? "—"}</td>
                <td className="px-4 py-3">{t.duration_label ?? "—"}</td>
                <td className="px-4 py-3 capitalize">{t.difficulty}</td>
                <td className="px-4 py-3 text-right">{t.currency} {(t.price_cents / 100).toFixed(0)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 text-xs ${t.published ? "bg-olive/15 text-olive" : "bg-muted text-muted-foreground"}`}>
                    {t.published ? "Published" : "Draft"}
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