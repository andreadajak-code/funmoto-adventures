import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPageAdmin, savePageAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/pages/$slug")({
  component: PageEditor,
});

/* Suggested keys per page so editors see the right fields up front. */
const PRESETS: Record<string, { key: string; label: string; long?: boolean }[]> = {
  home: [
    { key: "hero_eyebrow", label: "Hero eyebrow line" },
    { key: "hero_title_top", label: "Hero title — top line" },
    { key: "hero_title_bottom", label: "Hero title — bottom line (italic)" },
    { key: "hero_intro", label: "Hero paragraph", long: true },
    { key: "manifesto_title", label: "Manifesto title" },
    { key: "manifesto_body", label: "Manifesto body", long: true },
    { key: "cta_title", label: "Closing CTA title" },
    { key: "cta_body", label: "Closing CTA body", long: true },
  ],
  about: [
    { key: "hero_eyebrow", label: "Hero eyebrow" },
    { key: "hero_title", label: "Hero title" },
    { key: "hero_intro", label: "Hero paragraph", long: true },
    { key: "founder_name", label: "Founder name" },
    { key: "founder_role", label: "Founder role" },
    { key: "founder_headline", label: "Founder headline" },
    { key: "founder_bio", label: "Founder bio", long: true },
    { key: "founder_quote", label: "Founder pull-quote", long: true },
  ],
  contact: [
    { key: "hero_eyebrow", label: "Hero eyebrow" },
    { key: "hero_title_top", label: "Hero title — top line" },
    { key: "hero_title_bottom", label: "Hero title — bottom line (italic)" },
    { key: "hero_intro", label: "Hero paragraph", long: true },
    { key: "email", label: "Email address" },
    { key: "address", label: "Base address" },
    { key: "season", label: "Season" },
  ],
};

function PageEditor() {
  const { slug } = Route.useParams();
  const fetchPage = useServerFn(getPageAdmin);
  const savePage = useServerFn(savePageAdmin);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-page", slug],
    queryFn: () => fetchPage({ data: { slug } }),
  });

  const [title, setTitle] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [content, setContent] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [newKey, setNewKey] = useState("");

  useEffect(() => {
    if (data) {
      setTitle(data.title ?? slug);
      setSeoTitle(data.seo_title ?? "");
      setSeoDesc(data.seo_description ?? "");
      setOgImage(data.og_image_url ?? "");
      setContent((data.content as Record<string, string>) ?? {});
    } else if (data === null) {
      setTitle(slug);
    }
  }, [data, slug]);

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;

  const presets = PRESETS[slug] ?? [];
  const presetKeys = new Set(presets.map((p) => p.key));
  const customKeys = Object.keys(content).filter((k) => !presetKeys.has(k));

  function setVal(key: string, value: string) {
    setContent((prev) => ({ ...prev, [key]: value }));
  }
  function removeKey(key: string) {
    setContent((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }
  function addKey() {
    const k = newKey.trim();
    if (!/^[a-zA-Z0-9_]+$/.test(k)) {
      toast.error("Key must use letters, numbers, and underscores only");
      return;
    }
    if (content[k] !== undefined || presetKeys.has(k)) {
      toast.error("Key already exists");
      return;
    }
    setVal(k, "");
    setNewKey("");
  }

  async function handleSave() {
    setSaving(true);
    try {
      // Drop empty preset values so fallbacks kick back in
      const cleaned: Record<string, string> = {};
      Object.entries(content).forEach(([k, v]) => {
        if (typeof v === "string" && v.length > 0) cleaned[k] = v;
      });
      await savePage({
        data: {
          slug,
          title: title || slug,
          seo_title: seoTitle || null,
          seo_description: seoDesc || null,
          og_image_url: ogImage || null,
          content: cleaned,
        },
      });
      toast.success("Page saved");
      refetch();
    } catch (e: any) {
      toast.error(e?.message ?? "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-2 mb-2">
        <Link to="/admin/pages" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
          <ChevronLeft className="size-3" /> All pages
        </Link>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl">Edit page</h1>
          <p className="text-xs text-muted-foreground font-mono">/{slug}</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save page"}</Button>
      </div>

      <div className="space-y-6">
        <section className="bg-background border border-border p-6 space-y-4">
          <h2 className="font-serif text-xl">Meta</h2>
          <Field label="Page title (admin)"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="SEO title"><Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} /></Field>
          <Field label="SEO description"><Textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} /></Field>
          <Field label="OG image URL"><Input value={ogImage} onChange={(e) => setOgImage(e.target.value)} /></Field>
        </section>

        <section className="bg-background border border-border p-6 space-y-5">
          <h2 className="font-serif text-xl">Content blocks</h2>
          <p className="text-xs text-muted-foreground">
            Leave a field blank to fall back to the in-code default.
          </p>
          {presets.map((p) => (
            <Field key={p.key} label={`${p.label}  ·  ${p.key}`}>
              {p.long ? (
                <Textarea rows={4} value={content[p.key] ?? ""} onChange={(e) => setVal(p.key, e.target.value)} />
              ) : (
                <Input value={content[p.key] ?? ""} onChange={(e) => setVal(p.key, e.target.value)} />
              )}
            </Field>
          ))}

          {customKeys.length > 0 && (
            <div className="pt-4 border-t border-border space-y-4">
              <h3 className="text-xs uppercase tracking-widest text-muted-foreground">Custom keys</h3>
              {customKeys.map((k) => (
                <div key={k} className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs uppercase tracking-widest text-muted-foreground font-mono">{k}</Label>
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeKey(k)}>
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                  <Textarea rows={3} value={content[k] ?? ""} onChange={(e) => setVal(k, e.target.value)} />
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-border">
            <Label className="text-xs uppercase tracking-widest text-muted-foreground">Add custom block</Label>
            <div className="mt-2 flex gap-2">
              <Input
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="key_name"
                className="font-mono"
              />
              <Button type="button" variant="outline" onClick={addKey} disabled={!newKey}>
                <Plus className="size-3 mr-1" /> Add
              </Button>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-8 flex justify-end">
        <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save page"}</Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}