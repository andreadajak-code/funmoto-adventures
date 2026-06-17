import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listSubmissionsAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  component: CustomersAdmin,
});

function CustomersAdmin() {
  const fetchSubs = useServerFn(listSubmissionsAdmin);
  const { data, isLoading } = useQuery({ queryKey: ["admin-submissions"], queryFn: () => fetchSubs() });

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-3xl">Customers</h1>
      <p className="text-muted-foreground text-sm mt-1">
        Inbound contact + booking-request submissions. Full CRM lands in Phase 2.
      </p>
      <div className="mt-6 border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Payload</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>}
            {data?.length === 0 && !isLoading && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No submissions yet.</td></tr>
            )}
            {data?.map((s: any) => (
              <tr key={s.id} className="border-t border-border align-top">
                <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                  {new Date(s.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3">{s.form_type}</td>
                <td className="px-4 py-3">{s.email ?? "—"}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 bg-muted text-xs">{s.status}</span></td>
                <td className="px-4 py-3"><pre className="text-xs max-w-md overflow-x-auto">{JSON.stringify(s.payload, null, 2)}</pre></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}