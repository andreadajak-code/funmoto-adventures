import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listJournalAdmin, createJournalAdmin, deleteJournalAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/journal/")({
  component: JournalAdmin,
  head: () => adminHead("B/Vlog"),
});

const CAT_LABEL: Record<string, string> = {
  "ad-ventures-rtw-trips": "AD.Ventures RTW Trips",
  blog: "Blog",
  vlog: "Vlog",
};

function JournalAdmin() {
  const fetchList = useServerFn(listJournalAdmin);
  const createPost = useServerFn(createJournalAdmin);
  const deletePost = useServerFn(deleteJournalAdmin);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ["admin-journal"], queryFn: () => fetchList() });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");

  const createMut = useMutation({
    mutationFn: () => createPost({ data: { title } }),
    onSuccess: ({ id }) => {
      toast.success("Post created");
      setOpen(false); setTitle("");
      qc.invalidateQueries({ queryKey: ["admin-journal"] });
      navigate({ to: "/admin/journal/$id", params: { id } });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to create"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deletePost({ data: { id } }),
    onSuccess: () => { toast.success("Post deleted"); qc.invalidateQueries({ queryKey: ["admin-journal"] }); },
    onError: (e: any) => toast.error(e?.message ?? "Failed to delete"),
  });

  return (
    <div className="max-w-4xl">
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div>
          <h1 className="font-display text-3xl">B/Vlog</h1>
          <p className="text-muted-foreground">Manage blog and vlog posts and their chapters.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="size-4 mr-1" /> New post</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New post</DialogTitle></DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="t">Title</Label>
              <Input id="t" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Dalmatian coast in October" />
            </div>
            <DialogFooter>
              <Button disabled={!title.trim() || createMut.isPending} onClick={() => createMut.mutate()}>
                {createMut.isPending ? "Creating…" : "Create & edit"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : (
        <div className="space-y-3">
          {(data ?? []).map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-background p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium truncate">{p.title}</span>
                  {!p.published && <span className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">Draft</span>}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {CAT_LABEL[p.category] ?? p.category} · {p.post_date}
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => navigate({ to: "/admin/journal/$id", params: { id: p.id } })}>
                <Pencil className="size-4" /><span className="sr-only">Edit post</span>
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { if (confirm("Delete this post?")) deleteMut.mutate(p.id); }}>
                <Trash2 className="size-4 text-destructive" /><span className="sr-only">Delete post</span>
              </Button>
            </div>
          ))}
          {(data ?? []).length === 0 && <p className="text-muted-foreground">No posts yet.</p>}
        </div>
      )}
    </div>
  );
}