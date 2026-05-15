import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminStats } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="border border-border bg-background p-6">
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-2 font-serif text-4xl">{value}</div>
    </div>
  );
}

function Dashboard() {
  const fetchStats = useServerFn(getAdminStats);
  const { data } = useQuery({ queryKey: ["admin-stats"], queryFn: () => fetchStats() });

  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-3xl mb-1">Dashboard</h1>
      <p className="text-muted-foreground mb-8">Welcome back. Here's the lay of the land.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Tours" value={data?.tours ?? "—"} />
        <Stat label="Bikes" value={data?.bikes ?? "—"} />
        <Stat label="Inquiries" value={data?.submissions ?? "—"} />
      </div>
      <div className="mt-10 border border-dashed border-border p-6 text-sm text-muted-foreground">
        Phase 2 (booking engine + Stripe payments) and Phase 3 (cinematic redesign) modules will appear here as we ship them.
      </div>
    </div>
  );
}