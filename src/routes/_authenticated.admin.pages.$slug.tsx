import { adminHead } from "@/lib/admin-ui";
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
import { ImageUploadField } from "@/components/admin/media-upload";
import { QueryState } from "@/components/admin/QueryState";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";

export const Route = createFileRoute("/_authenticated/admin/pages/$slug")({
  component: PageEditor,
  head: () => adminHead("Edit page"),
});

/* Suggested keys per page so editors see the right fields up front.
 * Grouped into sections that mirror the public layout. */
type Preset = { key: string; label: string; long?: boolean };
type Group = { title: string; items: Preset[] };

const GROUPS: Record<string, Group[]> = {
  home: [
    {
      title: "Hero",
      items: [
        { key: "hero_kicker", label: "Kicker line" },
        { key: "hero_title_top", label: "Title — top line" },
        { key: "hero_title_bottom", label: "Title — bottom line (italic)" },
        { key: "hero_intro", label: "Intro paragraph", long: true },
        { key: "hero_cta_primary", label: "Primary CTA label" },
        { key: "hero_cta_secondary", label: "Secondary CTA label" },
        { key: "hero_scroll", label: "Scroll hint (bottom)" },
      ],
    },
    {
      title: "Manifesto",
      items: [
        { key: "manifesto_eyebrow", label: "Eyebrow" },
        { key: "manifesto_title_top", label: "Title — top line" },
        { key: "manifesto_title_bottom", label: "Title — bottom line (italic)" },
        { key: "manifesto_body", label: "Body paragraph", long: true },
      ],
    },
    {
      title: "Signature expeditions",
      items: [
        { key: "signature_eyebrow", label: "Eyebrow" },
        { key: "signature_title_top", label: "Title — top line" },
        { key: "signature_title_mid", label: "Title — middle phrase (italic)" },
        { key: "signature_title_end", label: "Title — closing words" },
        { key: "signature_cta", label: "All-expeditions link label" },
      ],
    },
    {
      title: "Founder section",
      items: [
        { key: "founder_eyebrow", label: "Eyebrow" },
        { key: "founder_title_l1", label: "Title — line 1" },
        { key: "founder_title_l2", label: "Title — line 2 (italic)" },
        { key: "founder_title_l3", label: "Title — line 3" },
        { key: "founder_body", label: "Body paragraph", long: true },
        { key: "founder_quote", label: "Pull quote", long: true },
        { key: "founder_cta", label: "CTA link label" },
      ],
    },
    {
      title: "The feeling",
      items: [
        { key: "feeling_eyebrow", label: "Eyebrow" },
        { key: "feeling_title_l1", label: "Title — line 1" },
        { key: "feeling_title_l2", label: "Title — line 2 (italic)" },
        { key: "feeling_title_l3", label: "Title — line 3" },
        { key: "feeling_body", label: "Body paragraph", long: true },
      ],
    },
    {
      title: "Closing CTA",
      items: [
        { key: "cta_eyebrow", label: "Eyebrow" },
        { key: "cta_title_top", label: "Title — top line" },
        { key: "cta_title_bottom", label: "Title — bottom line (italic)" },
        { key: "cta_primary_label", label: "Primary button label" },
        { key: "cta_secondary_label", label: "Secondary button label" },
      ],
    },
  ],
  about: [
    {
      title: "Hero",
      items: [
        { key: "hero_eyebrow", label: "Eyebrow" },
        { key: "hero_title_top", label: "Title — top line" },
        { key: "hero_title_mid", label: "Title — middle phrase (italic)" },
        { key: "hero_title_end", label: "Title — closing word" },
        { key: "hero_intro", label: "Intro paragraph", long: true },
      ],
    },
    {
      title: "Founder",
      items: [
        { key: "founder_name", label: "Name" },
        { key: "founder_role", label: "Role" },
        { key: "founder_headline", label: "Headline" },
        { key: "founder_bio", label: "Bio (paragraphs separated by blank line)", long: true },
        { key: "founder_quote", label: "Pull quote", long: true },
      ],
    },
    {
      title: "Closing CTA",
      items: [
        { key: "cta_eyebrow", label: "Eyebrow" },
        { key: "cta_title_top", label: "Title — top line" },
        { key: "cta_title_mid", label: "Title — middle phrase (italic)" },
        { key: "cta_title_end", label: "Title — closing line" },
        { key: "cta_label", label: "Button label" },
      ],
    },
  ],
  contact: [
    {
      title: "Hero",
      items: [
        { key: "hero_eyebrow", label: "Eyebrow" },
        { key: "hero_title_top", label: "Title — top line" },
        { key: "hero_title_bottom", label: "Title — bottom line (italic)" },
        { key: "hero_intro", label: "Intro paragraph", long: true },
      ],
    },
    {
      title: "Contact details",
      items: [
        { key: "email", label: "Email address" },
        { key: "address", label: "Base address" },
        { key: "season", label: "Season" },
      ],
    },
  ],
  faq: [
    {
      title: "Hero",
      items: [
        { key: "hero_eyebrow", label: "Eyebrow" },
        { key: "hero_title", label: "Title" },
        { key: "hero_intro", label: "Intro paragraph", long: true },
      ],
    },
    {
      title: "Sidebar",
      items: [
        { key: "nav_eyebrow", label: "Sidebar eyebrow" },
      ],
    },
    {
      title: "Closing CTA",
      items: [
        { key: "cta_eyebrow", label: "Eyebrow" },
        { key: "cta_title", label: "Title" },
      ],
    },
  ],
};

function PageEditor() {
  const { slug } = Route.useParams();
  const fetchPage = useServerFn(getPageAdmin);
  const savePage = useServerFn(savePageAdmin);
  const { data, isLoading, error, refetch } = useQuery({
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

  const defaults = PAGE_DEFAULTS[slug] ?? {};

  useEffect(() => {
    if (data) {
      setTitle(data.title ?? slug);
      setSeoTitle(data.seo_title ?? "");
      setSeoDesc(data.seo_description ?? "");
      setOgImage(data.og_image_url ?? "");
      // Pre-populate every preset key with the live-site default so editors
      // see exactly what's on the page today and can tweak it.
      const stored = (data.content as Record<string, string>) ?? {};
      const seeded: Record<string, string> = { ...defaults, ...stored };
      setContent(seeded);
    } else if (data === null) {
      setTitle(slug);
      setContent({ ...defaults });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, slug]);

  if (error) return <QueryState error={error} retry={() => refetch()} />;
  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;

  const groups = GROUPS[slug] ?? [];
  const presetKeys = new Set(groups.flatMap((g) => g.items.map((p) => p.key)));
  const customKeys = Object.keys(content).filter((k) => !presetKeys.has(k));

  function setVal(key: string, value: string) {
    setContent((prev) => ({ ...prev, [key]: value }));
  }
  function resetToDefault(key: string) {
    setContent((prev) => ({ ...prev, [key]: defaults[key] ?? "" }));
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
      // Drop empty values, AND drop preset values that exactly match the
      // default — keeps the stored content lean and means editing the file
      // default later will flow through to live for un-overridden fields.
      const cleaned: Record<string, string> = {};
      Object.entries(content).forEach(([k, v]) => {
        if (typeof v !== "string" || v.length === 0) return;
        if (defaults[k] !== undefined && defaults[k] === v) return;
        cleaned[k] = v;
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
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl">Edit page</h1>
          <p className="text-xs text-muted-foreground font-mono">/{slug}</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save page"}</Button>
      </div>

      <div className="space-y-6">
        <section className="border-t border-border pt-6 space-y-4">
          <h2 className="font-display text-xl">Meta</h2>
          <Field label="Page title (admin)"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="SEO title"><Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} /></Field>
          <Field label="SEO description"><Textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} /></Field>
          <Field label="Social share image"><ImageUploadField value={ogImage} onChange={setOgImage} /></Field>
        </section>

        {groups.map((group) => (
          <section key={group.title} className="border-t border-border pt-6 space-y-5">
            <h2 className="font-display text-xl">{group.title}</h2>
            {group.items.map((p) => {
              const value = content[p.key] ?? "";
              const isDefault = defaults[p.key] !== undefined && value === defaults[p.key];
              const isOverride = !isDefault && defaults[p.key] !== undefined && value.length > 0;
              return (
                <div key={p.key} className="grid gap-1.5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                      {p.label}{" "}
                      <span className="font-mono text-[10px] normal-case tracking-normal text-muted-foreground/60">
                        · {p.key}
                      </span>
                    </Label>
                    <div className="flex items-center gap-2">
                      {isOverride && (
                        <span className="text-[10px] font-mono uppercase tracking-widest text-rust">edited</span>
                      )}
                      {defaults[p.key] !== undefined && !isDefault && (
                        <button
                          type="button"
                          onClick={() => resetToDefault(p.key)}
                          className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                  {p.long ? (
                    <Textarea rows={4} value={value} onChange={(e) => setVal(p.key, e.target.value)} />
                  ) : (
                    <Input value={value} onChange={(e) => setVal(p.key, e.target.value)} />
                  )}
                </div>
              );
            })}
          </section>
        ))}

        <section className="border-t border-border pt-6 space-y-5">
          <h2 className="font-display text-xl">Custom blocks</h2>
          <p className="text-xs text-muted-foreground">
            Extra named blocks not part of the page presets above. Useful for ad-hoc content the front-end reads by key.
          </p>
          {customKeys.length > 0 && (
            <div className="space-y-4">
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

          <div className={customKeys.length > 0 ? "pt-4 border-t border-border" : ""}>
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