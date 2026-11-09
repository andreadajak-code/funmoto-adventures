import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getTourAdmin, saveTourAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Trash2, ChevronLeft } from "lucide-react";
import { ImageUploadField, GalleryEditor } from "@/components/admin/media-upload";
import { toast } from "sonner";
import { QueryState } from "@/components/admin/QueryState";

export const Route = createFileRoute("/_authenticated/admin/tours/$id")({
  component: TourEditor,
  head: () => adminHead("Edit tour"),
});

type Itin = { day_label: string; title: string; body: string };
type Incl = { label: string; is_excluded: boolean };
type Faq = { question: string; answer: string };
type Addon = { name: string; description: string; price_cents: number; optional: boolean };
type GalleryItem = { url: string; alt: string };

function TourEditor() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const fetchTour = useServerFn(getTourAdmin);
  const saveTour = useServerFn(saveTourAdmin);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-tour", id],
    queryFn: () => fetchTour({ data: { id } }),
  });

  const [t, setT] = useState<any>(null);
  const [itin, setItin] = useState<Itin[]>([]);
  const [incl, setIncl] = useState<Incl[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setT(data.tour);
      setItin(data.itinerary.map((x: any) => ({ day_label: x.day_label, title: x.title, body: x.body ?? "" })));
      setIncl(data.inclusions.map((x: any) => ({ label: x.label, is_excluded: x.is_excluded })));
      setFaqs(data.faqs.map((x: any) => ({ question: x.question, answer: x.answer })));
      setAddons(data.addons.map((x: any) => ({ name: x.name, description: x.description ?? "", price_cents: x.price_cents, optional: x.optional })));
      setGallery((data.gallery ?? []).map((x: any) => ({ url: x.media?.url ?? "", alt: x.media?.alt ?? "" })));
    }
  }, [data]);

  if (error) return <QueryState error={error} retry={() => refetch()} />;
  if (isLoading || !t) return <p className="text-muted-foreground">Loading…</p>;

  function update(field: string, value: any) {
    setT((prev: any) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveTour({
        data: {
          id: t.id,
          title: t.title,
          slug: t.slug,
          region: t.region || null,
          tagline: t.tagline || null,
          story: t.story || null,
          duration_label: t.duration_label || null,
          duration_days: t.duration_days ? Number(t.duration_days) : null,
          distance_km: t.distance_km ? Number(t.distance_km) : null,
          difficulty: t.difficulty,
          surface: t.surface || null,
          price_cents: Number(t.price_cents) || 0,
          deposit_cents: Number(t.deposit_cents) || 0,
          currency: t.currency || "EUR",
          max_participants: t.max_participants ? Number(t.max_participants) : null,
          min_age: t.min_age ? Number(t.min_age) : null,
          meeting_time: t.meeting_time || null,
          meeting_point: t.meeting_point || null,
          hero_image_url: t.hero_image_url || null,
          seo_title: t.seo_title || null,
          seo_description: t.seo_description || null,
          og_image_url: t.og_image_url || null,
          position: Number(t.position) || 0,
          published: !!t.published,
          itinerary: itin.filter((x) => x.day_label && x.title).map((x) => ({ ...x, body: x.body || null })),
          inclusions: incl.filter((x) => x.label),
          faqs: faqs.filter((x) => x.question && x.answer),
          addons: addons.filter((x) => x.name).map((x) => ({ ...x, description: x.description || null, price_cents: Number(x.price_cents) || 0 })),
          gallery: gallery.filter((x) => x.url).map((x) => ({ url: x.url, alt: x.alt || null })),
        },
      });
      toast.success("Tour saved");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-5xl">
      <div className="flex items-center gap-2 mb-2">
        <Link to="/admin/tours" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
          <ChevronLeft className="size-3" /> All tours
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <h1 className="font-display text-3xl">{t.title || "Untitled"}</h1>
          <p className="text-xs text-muted-foreground font-mono">/{t.slug}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Switch checked={!!t.published} onCheckedChange={(v) => update("published", v)} />
            <span className="text-sm">{t.published ? "Published" : "Draft"}</span>
          </div>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </div>
      </div>

      <Tabs defaultValue="basics" className="space-y-6">
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap [&>*]:shrink-0">
          <TabsTrigger value="basics">Basics</TabsTrigger>
          <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
          <TabsTrigger value="incl">Includes</TabsTrigger>
          <TabsTrigger value="extras">Add-ons & FAQs</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="basics" className="space-y-5 bg-background border border-border p-6">
          <Row><Field label="Title"><Input value={t.title} onChange={(e) => update("title", e.target.value)} /></Field>
            <Field label="Slug"><Input value={t.slug} onChange={(e) => update("slug", e.target.value)} /></Field></Row>
          <Row><Field label="Region"><Input value={t.region ?? ""} onChange={(e) => update("region", e.target.value)} /></Field>
            <Field label="Difficulty">
              <select className="h-9 border border-input bg-background px-3 text-sm rounded-md w-full" value={t.difficulty} onChange={(e) => update("difficulty", e.target.value)}>
                <option value="beginner">beginner</option>
                <option value="intermediate">intermediate</option>
                <option value="advanced">advanced</option>
              </select>
            </Field></Row>
          <Field label="Tagline"><Input value={t.tagline ?? ""} onChange={(e) => update("tagline", e.target.value)} /></Field>
          <Field label="Story"><Textarea rows={6} value={t.story ?? ""} onChange={(e) => update("story", e.target.value)} /></Field>
          <Row>
            <Field label="Duration label"><Input value={t.duration_label ?? ""} onChange={(e) => update("duration_label", e.target.value)} /></Field>
            <Field label="Duration days"><Input type="number" value={t.duration_days ?? ""} onChange={(e) => update("duration_days", e.target.value)} /></Field>
            <Field label="Distance km"><Input type="number" value={t.distance_km ?? ""} onChange={(e) => update("distance_km", e.target.value)} /></Field>
          </Row>
          <Field label="Surface"><Input value={t.surface ?? ""} onChange={(e) => update("surface", e.target.value)} /></Field>
          <Row>
            <Field label="Meeting time"><Input value={t.meeting_time ?? ""} onChange={(e) => update("meeting_time", e.target.value)} /></Field>
            <Field label="Meeting point"><Input value={t.meeting_point ?? ""} onChange={(e) => update("meeting_point", e.target.value)} /></Field>
          </Row>
          <Row>
            <Field label="Price (cents)"><Input type="number" value={t.price_cents} onChange={(e) => update("price_cents", e.target.value)} /></Field>
            <Field label="Deposit (cents)"><Input type="number" value={t.deposit_cents} onChange={(e) => update("deposit_cents", e.target.value)} /></Field>
            <Field label="Currency"><Input value={t.currency} onChange={(e) => update("currency", e.target.value.toUpperCase())} maxLength={3} /></Field>
          </Row>
          <Row>
            <Field label="Max participants"><Input type="number" value={t.max_participants ?? ""} onChange={(e) => update("max_participants", e.target.value)} /></Field>
            <Field label="Min age"><Input type="number" value={t.min_age ?? ""} onChange={(e) => update("min_age", e.target.value)} /></Field>
            <Field label="Position"><Input type="number" value={t.position} onChange={(e) => update("position", e.target.value)} /></Field>
          </Row>
          <Field label="Hero image"><ImageUploadField value={t.hero_image_url ?? ""} onChange={(v) => update("hero_image_url", v)} label="Hero" /></Field>
        </TabsContent>

        <TabsContent value="itinerary" className="bg-background border border-border p-6">
          <Repeater
            items={itin}
            onChange={setItin}
            blank={{ day_label: "", title: "", body: "" }}
            label="day"
            renderRow={(it, set) => (
              <div className="space-y-3">
                <Row>
                  <Field label="Day label"><Input value={it.day_label} onChange={(e) => set({ ...it, day_label: e.target.value })} /></Field>
                  <Field label="Title"><Input value={it.title} onChange={(e) => set({ ...it, title: e.target.value })} /></Field>
                </Row>
                <Field label="Body"><Textarea rows={3} value={it.body} onChange={(e) => set({ ...it, body: e.target.value })} /></Field>
              </div>
            )}
          />
        </TabsContent>

        <TabsContent value="incl" className="bg-background border border-border p-6">
          <Repeater
            items={incl}
            onChange={setIncl}
            blank={{ label: "", is_excluded: false }}
            label="item"
            renderRow={(it, set) => (
              <Row>
                <Field label="Label"><Input value={it.label} onChange={(e) => set({ ...it, label: e.target.value })} /></Field>
                <Field label="Excluded">
                  <div className="h-9 flex items-center"><Switch checked={it.is_excluded} onCheckedChange={(v) => set({ ...it, is_excluded: v })} /></div>
                </Field>
              </Row>
            )}
          />
        </TabsContent>

        <TabsContent value="extras" className="space-y-6">
          <div className="bg-background border border-border p-6">
            <h3 className="font-display text-xl mb-4">Add-ons</h3>
            <Repeater
              items={addons}
              onChange={setAddons}
              blank={{ name: "", description: "", price_cents: 0, optional: true }}
              label="add-on"
              renderRow={(a, set) => (
                <div className="space-y-3">
                  <Row>
                    <Field label="Name"><Input value={a.name} onChange={(e) => set({ ...a, name: e.target.value })} /></Field>
                    <Field label="Price (cents)"><Input type="number" value={a.price_cents} onChange={(e) => set({ ...a, price_cents: Number(e.target.value) || 0 })} /></Field>
                    <Field label="Optional"><div className="h-9 flex items-center"><Switch checked={a.optional} onCheckedChange={(v) => set({ ...a, optional: v })} /></div></Field>
                  </Row>
                  <Field label="Description"><Textarea rows={2} value={a.description} onChange={(e) => set({ ...a, description: e.target.value })} /></Field>
                </div>
              )}
            />
          </div>
          <div className="bg-background border border-border p-6">
            <h3 className="font-display text-xl mb-4">FAQs</h3>
            <Repeater
              items={faqs}
              onChange={setFaqs}
              blank={{ question: "", answer: "" }}
              label="FAQ"
              renderRow={(f, set) => (
                <div className="space-y-3">
                  <Field label="Question"><Input value={f.question} onChange={(e) => set({ ...f, question: e.target.value })} /></Field>
                  <Field label="Answer"><Textarea rows={3} value={f.answer} onChange={(e) => set({ ...f, answer: e.target.value })} /></Field>
                </div>
              )}
            />
          </div>
        </TabsContent>

        <TabsContent value="seo" className="space-y-5 bg-background border border-border p-6">
          <Field label="SEO title"><Input value={t.seo_title ?? ""} onChange={(e) => update("seo_title", e.target.value)} /></Field>
          <Field label="SEO description"><Textarea rows={3} value={t.seo_description ?? ""} onChange={(e) => update("seo_description", e.target.value)} /></Field>
          <Field label="Social share image"><ImageUploadField value={t.og_image_url ?? ""} onChange={(v) => update("og_image_url", v)} label="Social share" /></Field>
        </TabsContent>

        <TabsContent value="gallery" className="bg-background border border-border p-6">
          <GalleryEditor items={gallery} onChange={setGallery} />
        </TabsContent>
      </Tabs>

      <div className="sticky bottom-20 lg:bottom-4 mt-8 flex justify-end border-t bg-background/95 p-3 backdrop-blur">
        <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save tour"}</Button>
      </div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function Repeater<T>({
  items, onChange, blank, label, renderRow,
}: {
  items: T[]; onChange: (next: T[]) => void; blank: T; label: string;
  renderRow: (item: T, set: (next: T) => void) => React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      {items.map((it, i) => (
        <div key={i} className="border border-border p-4 relative">
          <span className="absolute top-2 right-2 text-xs text-muted-foreground font-mono">#{i + 1}</span>
          {renderRow(it, (next) => {
            const copy = items.slice();
            copy[i] = next;
            onChange(copy);
          })}
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" disabled={i === 0} onClick={() => {
              const copy = items.slice(); [copy[i - 1], copy[i]] = [copy[i], copy[i - 1]]; onChange(copy);
            }}>↑</Button>
            <Button type="button" size="sm" variant="ghost" disabled={i === items.length - 1} onClick={() => {
              const copy = items.slice(); [copy[i + 1], copy[i]] = [copy[i], copy[i + 1]]; onChange(copy);
            }}>↓</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, blank])}>
        <Plus className="size-3 mr-1" /> Add {label}
      </Button>
    </div>
  );
}