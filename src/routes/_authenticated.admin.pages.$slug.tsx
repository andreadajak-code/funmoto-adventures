import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPageAdmin, savePageAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, Save, RotateCcw, ArrowUpRight, Search } from "lucide-react";
import { toast } from "sonner";
import { QueryState } from "@/components/admin/QueryState";
import { PageMediaField } from "@/components/admin/PageMediaField";
import { PageFaqEditor } from "@/components/admin/PageFaqEditor";
import { GalleryEditor } from "@/components/admin/media-upload";
import { PAGE_CATALOG } from "@/lib/page-catalog";
import { mergePageContent, parsePagePhotos, type ContentField } from "@/lib/page-content-model";
import { parseFaqEntries, validateContentField, youtubeEmbedUrl } from "@/lib/page-content-validation";

export const Route = createFileRoute("/_authenticated/admin/pages/$slug")({ component: PageEditor, head: () => adminHead("Edit page") });

function PageEditor() {
  const { slug } = Route.useParams();
  const definition = PAGE_CATALOG[slug];
  const fetchPage = useServerFn(getPageAdmin), savePage = useServerFn(savePageAdmin);
  const queryClient = useQueryClient(), router = useRouter();
  const query = useQuery({ queryKey: ["admin-page", slug], queryFn: () => fetchPage({ data: { slug } }), refetchOnWindowFocus: false });
  const [content, setContent] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false), [dirty, setDirty] = useState(false), [search, setSearch] = useState("");

  useEffect(() => {
    if (query.data === undefined || !definition) return;
    const stored = (query.data?.content as Record<string, string> | null) ?? {};
    setContent(Object.fromEntries(definition.fields.map((field) => [field.key, stored[field.key] ?? field.defaultValue])));
    setDirty(false); setSearch("");
  }, [query.data, definition, slug]);

  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);

  if (!definition) return <div><h1 className="font-display text-3xl">Page not available</h1><Link to="/admin/pages" className="mt-4 inline-block text-brand">All pages</Link></div>;
  if (query.error || query.isLoading) return <QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} />;
  const sections = [...new Set(definition.fields.map((field) => field.section))];
  const setValue = (key: string, value: string) => { setContent((old) => ({ ...old, [key]: value })); setDirty(true); };
  const stored = (query.data?.content as Record<string, string> | null) ?? {};
  const fieldVisible = (field: ContentField) => !search || `${field.label} ${field.section} ${content[field.key] ?? ""}`.toLowerCase().includes(search.toLowerCase());

  async function handleSave() {
    if (!definition) return;
    setSaving(true);
    try {
      for (const field of definition.fields) validateContentField(field, content[field.key] ?? field.defaultValue);
      if (slug === "home" && content['hero_link_1'] && !youtubeEmbedUrl(content['hero_link_1'])) throw new Error("Choose a valid YouTube video link");
      const cleaned = mergePageContent(stored, content, definition.fields);
      await savePage({ data: { slug, title: definition.title, content: cleaned,
        seo_title: query.data?.seo_title ?? null, seo_description: query.data?.seo_description ?? null, og_image_url: query.data?.og_image_url ?? null } });
      setDirty(false);
      await Promise.all([query.refetch(), queryClient.invalidateQueries({ queryKey: ["website-content"] }), queryClient.invalidateQueries({ queryKey: ["admin-pages"] })]);
      await router.invalidate();
      toast.success(`${definition.title} saved`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save page"); }
    finally { setSaving(false); }
  }

  return <div className="min-w-0 max-w-6xl">
    <Link to="/admin/pages" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" />All pages</Link>
    <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/95 py-4 backdrop-blur">
      <div className="min-w-0"><h1 className="break-words font-display text-3xl">{definition.title}</h1><p className="mt-1 text-xs text-muted-foreground">{dirty ? "Unsaved changes" : "All changes saved"}</p></div>
      <div className="flex gap-2"><Button asChild variant="outline" size="icon" aria-label="View page" title="View page"><a href={definition.path} target="_blank" rel="noreferrer"><ArrowUpRight className="size-4" /></a></Button><Button disabled={saving || !dirty} onClick={handleSave}><Save className="size-4" />{saving ? "Saving…" : "Save page"}</Button></div>
    </div>
    <div className="mt-6 grid min-w-0 gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="min-w-0"><div className="lg:sticky lg:top-24">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Search page content" placeholder="Find text or section" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <nav aria-label="Page sections" className="mt-4 flex gap-2 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible">
          {sections.map((section, index) => <a key={section} href={`#section-${index}`} className="flex shrink-0 items-baseline gap-2 border-l-2 border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-brand hover:text-foreground lg:shrink"><span className="font-mono text-xs text-brand">{String(index + 1).padStart(2, "0")}</span>{section}</a>)}
        </nav>
      </div></aside>
      <div className="min-w-0">
        {sections.map((section, index) => {
          const fields = definition.fields.filter((field) => field.section === section && fieldVisible(field));
          if (!fields.length) return null;
          return <section key={section} id={`section-${index}`} className="scroll-mt-28 border-t border-border pb-10 pt-5 first:border-0 first:pt-0">
            <h2 className="mb-6 font-display text-2xl"><span className="mr-3 font-mono text-sm text-brand">{String(index + 1).padStart(2, "0")}</span>{section}</h2>
            {section === "Expeditions" && <Button asChild variant="outline" size="sm" className="mb-6"><Link to="/admin/tours">Edit individual tours<ArrowUpRight className="size-4" /></Link></Button>}
            {section === "Motorcycles" && <Button asChild variant="outline" size="sm" className="mb-6"><Link to="/admin/bikes">Edit individual motorcycles<ArrowUpRight className="size-4" /></Link></Button>}
            {section === "Stories" && <Button asChild variant="outline" size="sm" className="mb-6"><Link to="/admin/journal">Edit individual articles<ArrowUpRight className="size-4" /></Link></Button>}
            {((slug === "contact" && section === "Contact details & form") || (slug === "shared" && section === "Footer")) && <Button asChild variant="outline" size="sm" className="mb-6"><Link to="/admin/settings">Contact & social settings<ArrowUpRight className="size-4" /></Link></Button>}
            <div className="space-y-6">{fields.map((field) => {
              const value = content[field.key] ?? field.defaultValue, inputId = `field-${field.key}`;
              return <div key={field.key} className="min-w-0 space-y-2" data-content-key={field.key}>
                <div className="flex items-start justify-between gap-3"><Label htmlFor={inputId} className="min-w-0 break-words text-sm leading-relaxed">{field.label}</Label><Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" disabled={value === field.defaultValue} aria-label={`Reset ${field.label}`} title="Reset to original" onClick={() => setValue(field.key, field.defaultValue)}><RotateCcw className="size-3.5" /></Button></div>
                {field.kind === "gallery" ? <GalleryEditor items={parsePagePhotos(value)} onChange={(items) => setValue(field.key, JSON.stringify(items))} />
                  : field.kind === "faq" ? <PageFaqEditor items={parseFaqEntries(value)} onChange={(items) => setValue(field.key, JSON.stringify(items))} />
                  : field.kind === "image" ? <PageMediaField value={value} label={field.label} onChange={(url) => setValue(field.key, url)} />
                  : field.multiline ? <Textarea id={inputId} rows={5} value={value} onChange={(e) => setValue(field.key, e.target.value)} />
                  : <Input id={inputId} value={value} onChange={(e) => setValue(field.key, e.target.value)} />}
              </div>;
            })}</div>
          </section>;
        })}
        {search && !definition.fields.some(fieldVisible) && <p className="py-10 text-muted-foreground">No matching content.</p>}
      </div>
    </div>
  </div>;
}