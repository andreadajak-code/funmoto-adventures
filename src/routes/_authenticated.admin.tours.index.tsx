import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { listToursAdmin, createTourAdmin, deleteTourAdmin, duplicateTourAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Trash2, Pencil, Copy } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/PageHeader";
import { tourDifficultyLabel } from "@/lib/tour-difficulty";
import { QueryState } from "@/components/admin/QueryState";

export const Route = createFileRoute("/_authenticated/admin/tours/")({
  component: ToursAdmin,
  head: () => adminHead("Tours"),
});

function ToursAdmin() {
  const fetchTours = useServerFn(listToursAdmin);
  const createTour = useServerFn(createTourAdmin);
  const deleteTour = useServerFn(deleteTourAdmin);
  const duplicateTour = useServerFn(duplicateTourAdmin);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["admin-tours"], queryFn: () => fetchTours() });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  const createMut = useMutation({
    mutationFn: () => createTour({ data: { title, slug } }),
    onSuccess: ({ id }) => {
      toast.success("Tour created");
      setOpen(false); setTitle(""); setSlug("");
      qc.invalidateQueries({ queryKey: ["admin-tours"] });
      navigate({ to: "/admin/tours/$id", params: { id } });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to create"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteTour({ data: { id } }),
    onSuccess: () => {
      toast.success("Tour deleted");
      qc.invalidateQueries({ queryKey: ["admin-tours"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to delete"),
  });

  const duplicateMut = useMutation({
    mutationFn: (id: string) => duplicateTour({ data: { id } }),
    onSuccess: ({ id }) => {
      toast.success("Tour duplicated — edit the copy");
      qc.invalidateQueries({ queryKey: ["admin-tours"] });
      navigate({ to: "/admin/tours/$id", params: { id } });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to duplicate"),
  });

  return (
    <div className="max-w-6xl">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl">Tours</h1>
          <p className="text-muted-foreground text-sm">{data?.length ?? 0} tours in catalogue</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4 mr-1" /> New tour</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New tour</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid gap-1.5">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => {
                  const v = e.target.value;
                  setTitle(v);
                  if (!slug) setSlug(v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                }} placeholder="Vis Island Expedition" />
              </div>
              <div className="grid gap-1.5">
                <Label>Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="vis-island-expedition" />
                <p className="text-xs text-muted-foreground">Lowercase letters, numbers, and dashes only. Becomes <span className="font-mono">/tours/{slug || "your-slug"}</span></p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!title || !slug || createMut.isPending} onClick={() => createMut.mutate()}>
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
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            )}
            {data?.map((t) => (
              <tr key={t.id} className="border-t border-border hover:bg-muted/30">
                <td data-label="Title" className="px-4 py-3 font-medium">
                  <Link to="/admin/tours/$id" params={{ id: t.id }} className="hover:underline">
                    {t.title}
                  </Link>
                  <div className="text-xs text-muted-foreground">/{t.slug}</div>
                </td>
                <td data-label="Region" className="px-4 py-3">{t.region ?? "—"}</td>
                <td data-label="Duration" className="px-4 py-3">{t.duration_label ?? "—"}</td>
                <td data-label="Difficulty" className="px-4 py-3">{tourDifficultyLabel(t.difficulty)}</td>
                <td data-label="Price" className="px-4 py-3 text-right">{t.currency} {(t.price_cents / 100).toFixed(0)}</td>
                <td data-label="Status" className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 text-xs ${t.published ? "bg-olive/15 text-olive" : "bg-muted text-muted-foreground"}`}>
                    {t.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td data-label="Actions" className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button asChild size="sm" variant="outline">
                      <Link to="/admin/tours/$id" params={{ id: t.id }}>
                        <Pencil className="size-3 mr-1" /> Edit
                      </Link>
                    </Button>
                    <Button
                      variant="outline" size="sm"
                      disabled={duplicateMut.isPending}
                      onClick={() => duplicateMut.mutate(t.id)}
                      title="Duplicate this tour"
                    >
                      <Copy className="size-3 mr-1" /> Duplicate
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => {
                        if (confirm(`Delete "${t.title}"? This cannot be undone.`)) deleteMut.mutate(t.id);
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