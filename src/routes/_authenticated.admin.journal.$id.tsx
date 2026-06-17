import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getJournalAdmin, saveJournalAdmin, polishChapterAi } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChapterContent, type Chapter } from "@/components/site/ChapterContent";
import { ImageUploadField, uploadMedia } from "@/components/admin/media-upload";
import { ArrowLeft, ArrowUp, ArrowDown, Plus, Trash2, Sparkles, Image as ImageIcon, Video, Link2, Eye, Upload, Loader2, Youtube } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/journal/$id")({
  component: JournalEditor,
});

type MediaItem = { type: "image" | "video"; url: string; caption?: string | null };
type LinkItem = { label: string; url: string };
type ChapterDraft = { title: string; body: string; media: MediaItem[]; links: LinkItem[]; layout: string };

const emptyChapter = (): ChapterDraft => ({ title: "", body: "", media: [], links: [], layout: "auto" });

function JournalEditor() {
  const { id } = Route.useParams();
  const fetchPost = useServerFn(getJournalAdmin);
  const savePost = useServerFn(saveJournalAdmin);
  const polish = useServerFn(polishChapterAi);
  const { data, isLoading } = useQuery({ queryKey: ["admin-journal", id], queryFn: () => fetchPost({ data: { id } }) });

  const [form, setForm] = useState({
    title: "", slug: "", category: "blog", post_date: "", cover_url: "", excerpt: "",
    seo_title: "", seo_description: "", og_image_url: "", published: false,
  });
  const [chapters, setChapters] = useState<ChapterDraft[]>([]);
  const [preview, setPreview] = useState(false);
  const [polishing, setPolishing] = useState<number | null>(null);

  useEffect(() => {
    if (!data?.post) return;
    const p = data.post;
    setForm({
      title: p.title ?? "", slug: p.slug ?? "", category: p.category ?? "blog",
      post_date: (p.post_date ?? "").slice(0, 10), cover_url: p.cover_url ?? "", excerpt: p.excerpt ?? "",
      seo_title: p.seo_title ?? "", seo_description: p.seo_description ?? "", og_image_url: p.og_image_url ?? "",
      published: !!p.published,
    });
    setChapters((data.chapters ?? []).map((c: any) => ({
      title: c.title ?? "", body: c.body ?? "",
      media: Array.isArray(c.media) ? c.media : [], links: Array.isArray(c.links) ? c.links : [],
      layout: c.layout ?? "auto",
    })));
  }, [data]);

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));
  const updateCh = (i: number, patch: Partial<ChapterDraft>) =>
    setChapters((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const moveCh = (i: number, dir: -1 | 1) =>
    setChapters((cs) => {
      const n = [...cs]; const t = i + dir;
      if (t < 0 || t >= n.length) return cs;
      [n[i], n[t]] = [n[t], n[i]]; return n;
    });

  const saveMut = useMutation({
    mutationFn: () =>
      savePost({
        data: {
          id,
          title: form.title.trim(),
          slug: form.slug.trim(),
          category: form.category as any,
          post_date: form.post_date || new Date().toISOString().slice(0, 10),
          cover_url: form.cover_url || null,
          excerpt: form.excerpt || null,
          seo_title: form.seo_title || null,
          seo_description: form.seo_description || null,
          og_image_url: form.og_image_url || null,
          published: form.published,
          position: 0,
          chapters: chapters.map((c) => ({
            title: c.title || null,
            body: c.body || null,
            media: c.media.filter((m) => m.url.trim()),
            links: c.links.filter((l) => l.url.trim()),
            layout: c.layout || "auto",
          })),
        },
      }),
    onSuccess: () => toast.success("Saved"),
    onError: (e: any) => toast.error(e?.message ?? "Failed to save"),
  });

  async function runPolish(i: number) {
    const ch = chapters[i];
    if (!ch.body.trim()) { toast.error("Write some text first"); return; }
    setPolishing(i);
    try {
      const res = await polish({ data: { title: ch.title || undefined, body: ch.body } });
      updateCh(i, { body: res.body });
      toast.success("Polished by AI");
    } catch (e: any) {
      toast.error(e?.message ?? "AI failed");
    } finally {
      setPolishing(null);
    }
  }

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;

  return (
    <div className="max-w-3xl pb-24">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm"><Link to="/admin/journal"><ArrowLeft className="size-4 mr-1" /> Back</Link></Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPreview((p) => !p)}>
            <Eye className="size-4 mr-1" /> {preview ? "Edit" : "Preview"}
          </Button>
          <Button size="sm" disabled={saveMut.isPending} onClick={() => saveMut.mutate()}>
            {saveMut.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      {preview ? (
        <article className="rounded-2xl border border-border bg-background p-5 md:p-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{form.title || "Untitled"}</h1>
          {chapters.map((c, i) => (
            <ChapterContent key={i} chapter={c as Chapter} />
          ))}
        </article>
      ) : (
        <>
          {/* Post meta */}
          <div className="space-y-4 rounded-2xl border border-border bg-background p-4 md:p-6">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={(e) => set("slug", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => set("category", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ad-ventures-rtw-trips">AD.Ventures RTW Trips</SelectItem>
                    <SelectItem value="blog">Blog</SelectItem>
                    <SelectItem value="vlog">Vlog</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={form.post_date} onChange={(e) => set("post_date", e.target.value)} />
              </div>
              <div className="flex items-center gap-3 pt-7">
                <Switch checked={form.published} onCheckedChange={(v) => set("published", v)} />
                <span className="text-sm">{form.published ? "Published" : "Draft"}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Cover image</Label>
              <ImageUploadField value={form.cover_url} onChange={(v) => set("cover_url", v)} label="Cover" />
            </div>
            <div className="space-y-2">
              <Label>Excerpt</Label>
              <Textarea rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
            </div>
            <details className="text-sm">
              <summary className="cursor-pointer text-muted-foreground">SEO (optional)</summary>
              <div className="mt-3 space-y-3">
                <Input value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} placeholder="SEO title" />
                <Textarea rows={2} value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} placeholder="SEO description" />
                <Label className="text-xs text-muted-foreground">Social share image</Label>
                <ImageUploadField value={form.og_image_url} onChange={(v) => set("og_image_url", v)} label="Social share" />
              </div>
            </details>
          </div>

          {/* Chapters */}
          <div className="mt-8 flex items-center justify-between">
            <h2 className="font-serif text-xl">Chapters</h2>
            <Button size="sm" variant="outline" onClick={() => setChapters((c) => [...c, emptyChapter()])}>
              <Plus className="size-4 mr-1" /> Add chapter
            </Button>
          </div>

          <div className="mt-4 space-y-5">
            {chapters.map((ch, i) => (
              <div key={i} className="rounded-2xl border border-border bg-background p-4 md:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Chapter {i + 1}</span>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="size-8" onClick={() => moveCh(i, -1)}><ArrowUp className="size-4" /></Button>
                    <Button size="icon" variant="ghost" className="size-8" onClick={() => moveCh(i, 1)}><ArrowDown className="size-4" /></Button>
                    <Button size="icon" variant="ghost" className="size-8" onClick={() => setChapters((c) => c.filter((_, j) => j !== i))}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <Input placeholder="Chapter title (optional)" value={ch.title} onChange={(e) => updateCh(i, { title: e.target.value })} />
                  <div>
                    <Textarea rows={6} placeholder="Write the chapter text. Separate paragraphs with a blank line. Use '- ' for list items and '> ' for quotes." value={ch.body} onChange={(e) => updateCh(i, { body: e.target.value })} />
                    <Button size="sm" variant="outline" className="mt-2" disabled={polishing === i} onClick={() => runPolish(i)}>
                      <Sparkles className="size-4 mr-1" /> {polishing === i ? "Polishing…" : "AI polish"}
                    </Button>
                  </div>

                  {/* Media */}
                  <ChapterMediaEditor media={ch.media} onChange={(media) => updateCh(i, { media })} />

                  {/* Links */}
                  <div className="rounded-lg border border-dashed border-border p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium">Links</span>
                      <Button size="sm" variant="ghost" onClick={() => updateCh(i, { links: [...ch.links, { label: "", url: "" }] })}>
                        <Link2 className="size-4 mr-1" /> Add link
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {ch.links.map((l, li) => (
                        <div key={li} className="flex items-center gap-2">
                          <Input className="w-1/3" placeholder="Label" value={l.label}
                            onChange={(e) => updateCh(i, { links: ch.links.map((x, j) => (j === li ? { ...x, label: e.target.value } : x)) })} />
                          <Input className="flex-1" placeholder="https://…" value={l.url}
                            onChange={(e) => updateCh(i, { links: ch.links.map((x, j) => (j === li ? { ...x, url: e.target.value } : x)) })} />
                          <Button size="icon" variant="ghost" className="size-8" onClick={() => updateCh(i, { links: ch.links.filter((_, j) => j !== li) })}>
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {chapters.length === 0 && <p className="text-muted-foreground">No chapters yet. Add your first chapter.</p>}
          </div>
        </>
      )}
    </div>
  );
}

const isYouTube = (url: string) => /youtube\.com|youtu\.be/.test(url);

function ChapterMediaEditor({
  media,
  onChange,
}: {
  media: MediaItem[];
  onChange: (media: MediaItem[]) => void;
}) {
  const imgRef = useRef<HTMLInputElement>(null);
  const vidRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function uploadFiles(files: FileList | null, type: "image" | "video") {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const uploaded: MediaItem[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadMedia(file);
        uploaded.push({ type, url, caption: "" });
      }
      onChange([...media, ...uploaded]);
      toast.success(`${uploaded.length} file${uploaded.length > 1 ? "s" : ""} uploaded`);
    } catch (e: any) {
      toast.error(e?.message ?? "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  const update = (idx: number, patch: Partial<MediaItem>) =>
    onChange(media.map((m, j) => (j === idx ? { ...m, ...patch } : m)));
  const remove = (idx: number) => onChange(media.filter((_, j) => j !== idx));
  const addYouTube = () => onChange([...media, { type: "video", url: "", caption: "" }]);

  return (
    <div className="rounded-lg border border-dashed border-border p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">Media</span>
        <div className="flex flex-wrap gap-2">
          <input ref={imgRef} type="file" accept="image/*" multiple className="hidden"
            onChange={(e) => { uploadFiles(e.target.files, "image"); e.target.value = ""; }} />
          <input ref={vidRef} type="file" accept="video/*" className="hidden"
            onChange={(e) => { uploadFiles(e.target.files, "video"); e.target.value = ""; }} />
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => imgRef.current?.click()}>
            {busy ? <Loader2 className="size-4 mr-1 animate-spin" /> : <ImageIcon className="size-4 mr-1" />} Images
          </Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => vidRef.current?.click()}>
            <Video className="size-4 mr-1" /> Video
          </Button>
          <Button size="sm" variant="ghost" onClick={addYouTube}>
            <Youtube className="size-4 mr-1" /> YouTube
          </Button>
        </div>
      </div>
      {media.length === 0 && (
        <p className="text-xs text-muted-foreground">Upload images (2+ become a gallery), upload a video file, or embed a YouTube link.</p>
      )}
      <div className="space-y-2">
        {media.map((m, mi) => (
          <div key={mi} className="flex items-center gap-2">
            <span className="flex size-12 flex-none items-center justify-center overflow-hidden rounded bg-muted text-muted-foreground">
              {m.type === "image" && m.url ? (
                <img src={m.url} alt="" className="size-12 object-cover" />
              ) : m.type === "video" ? (
                <Video className="size-4" />
              ) : (
                <ImageIcon className="size-4" />
              )}
            </span>
            <div className="flex-1 space-y-1">
              {m.type === "video" && !m.url ? (
                <Input placeholder="Paste YouTube URL" value={m.url}
                  onChange={(e) => update(mi, { url: e.target.value })} />
              ) : m.type === "video" && isYouTube(m.url) ? (
                <Input value={m.url} onChange={(e) => update(mi, { url: e.target.value })} />
              ) : (
                <p className="truncate text-xs text-muted-foreground">{m.type === "video" ? "Uploaded video" : "Uploaded image"}</p>
              )}
              <Input className="h-8 text-xs" placeholder="Caption (optional)" value={m.caption ?? ""}
                onChange={(e) => update(mi, { caption: e.target.value })} />
            </div>
            <Button size="icon" variant="ghost" className="size-8" onClick={() => remove(mi)}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}