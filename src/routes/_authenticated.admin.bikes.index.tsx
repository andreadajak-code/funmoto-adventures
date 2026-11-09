import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listBikesAdmin, createBikeAdmin, deleteBikeAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";

export const Route = createFileRoute("/_authenticated/admin/bikes/")({
  component: BikesAdmin,
  head: () => adminHead("Motorcycles"),
});

function BikesAdmin() {
  const fetchBikes = useServerFn(listBikesAdmin);
  const createBike = useServerFn(createBikeAdmin);
  const deleteBike = useServerFn(deleteBikeAdmin);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["admin-bikes"], queryFn: () => fetchBikes() });
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const createMut = useMutation({
    mutationFn: () => createBike({ data: { name, slug } }),
    onSuccess: ({ id }) => {
      toast.success("Bike created");
      setOpen(false); setName(""); setSlug("");
      qc.invalidateQueries({ queryKey: ["admin-bikes"] });
      navigate({ to: "/admin/bikes/$id", params: { id } });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to create"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteBike({ data: { id } }),
    onSuccess: () => {
      toast.success("Bike deleted");
      qc.invalidateQueries({ queryKey: ["admin-bikes"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to delete"),
  });

  return (
    <div className="max-w-6xl">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl">Bikes</h1>
          <p className="text-muted-foreground text-sm">{data?.length ?? 0} bikes in fleet</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4 mr-1" /> New bike</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New bike</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid gap-1.5">
                <Label>Name</Label>
                <Input value={name} onChange={(e) => {
                  const v = e.target.value;
                  setName(v);
                  if (!slug) setSlug(v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                }} placeholder="Honda CRF300L Rally" />
              </div>
              <div className="grid gap-1.5">
                <Label>Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="honda-crf300l-rally" />
                <p className="text-xs text-muted-foreground">Becomes <span className="font-mono">/rent/{slug || "your-slug"}</span></p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!name || !slug || createMut.isPending} onClick={() => createMut.mutate()}>
                {createMut.isPending ? "Creating…" : "Create draft"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <QueryState error={error} retry={() => refetch()} />
      <div className="admin-records border border-border bg-background overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Bike</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Daily</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            )}
            {data?.map((b) => (
              <tr key={b.id} className="border-t border-border hover:bg-muted/30">
                <td data-label="Bike" className="px-4 py-3 font-medium">
                  <Link to="/admin/bikes/$id" params={{ id: b.id }} className="hover:underline">{b.name}</Link>
                  <div className="text-xs text-muted-foreground">{b.brand ?? ""} · /{b.slug}</div>
                </td>
                <td data-label="Category" className="px-4 py-3">{b.category ?? "—"}</td>
                <td data-label="Daily" className="px-4 py-3 text-right">{b.currency} {(b.daily_rate_cents / 100).toFixed(0)}</td>
                <td data-label="Stock" className="px-4 py-3 text-right">{b.stock}</td>
                <td data-label="Status" className="px-4 py-3 capitalize">{b.status}</td>
                <td data-label="Visibility" className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 text-xs ${b.published ? "bg-olive/15 text-olive" : "bg-muted text-muted-foreground"}`}>
                    {b.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td data-label="Actions" className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button asChild size="sm" variant="outline">
                      <Link to="/admin/bikes/$id" params={{ id: b.id }}>
                        <Pencil className="size-3 mr-1" /> Edit
                      </Link>
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => {
                        if (confirm(`Delete "${b.name}"? This cannot be undone.`)) deleteMut.mutate(b.id);
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}