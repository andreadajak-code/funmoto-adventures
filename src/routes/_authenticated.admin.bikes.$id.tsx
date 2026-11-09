import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getBikeAdmin, saveBikeAdmin } from "@/lib/admin.functions";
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

export const Route = createFileRoute("/_authenticated/admin/bikes/$id")({
  component: BikeEditor,
  head: () => adminHead("Edit motorcycle"),
});

type Spec = { label: string; value: string };
type Addon = { name: string; description: string; price_cents: number; optional: boolean };
type GalleryItem = { url: string; alt: string };

function BikeEditor() {
  const { id } = Route.useParams();
  const fetchBike = useServerFn(getBikeAdmin);
  const saveBike = useServerFn(saveBikeAdmin);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-bike", id],
    queryFn: () => fetchBike({ data: { id } }),
  });

  const [b, setB] = useState<any>(null);
  const [specs, setSpecs] = useState<Spec[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setB(data.bike);
      setSpecs(data.specs.map((x: any) => ({ label: x.label, value: x.value })));
      setAddons(data.addons.map((x: any) => ({ name: x.name, description: x.description ?? "", price_cents: x.price_cents, optional: x.optional })));
      setGallery((data.gallery ?? []).map((x: any) => ({ url: x.media?.url ?? "", alt: x.media?.alt ?? "" })));
    }
  }, [data]);

  if (error) return <QueryState error={error} retry={() => refetch()} />;
  if (isLoading || !b) return <p className="text-muted-foreground">Loading…</p>;

  function update(field: string, value: any) {
    setB((prev: any) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveBike({
        data: {
          id: b.id,
          name: b.name,
          slug: b.slug,
          brand: b.brand || null,
          model: b.model || null,
          year: b.year ? Number(b.year) : null,
          engine_cc: b.engine_cc ? Number(b.engine_cc) : null,
          category: b.category || null,
          transmission: b.transmission || null,
          fuel: b.fuel || null,
          seat_height_mm: b.seat_height_mm ? Number(b.seat_height_mm) : null,
          weight_kg: b.weight_kg ? Number(b.weight_kg) : null,
          tagline: b.tagline || null,
          description: b.description || null,
          conditions: b.conditions || null,
          daily_rate_cents: Number(b.daily_rate_cents) || 0,
          weekly_rate_cents: b.weekly_rate_cents ? Number(b.weekly_rate_cents) : null,
          deposit_cents: Number(b.deposit_cents) || 0,
          currency: b.currency || "EUR",
          stock: Number(b.stock) || 0,
          status: b.status,
          hero_image_url: b.hero_image_url || null,
          position: Number(b.position) || 0,
          published: !!b.published,
          specs: specs.filter((x) => x.label && x.value),
          addons: addons.filter((x) => x.name).map((x) => ({ ...x, description: x.description || null, price_cents: Number(x.price_cents) || 0 })),
          gallery: gallery.filter((x) => x.url).map((x) => ({ url: x.url, alt: x.alt || null })),
        },
      });
      toast.success("Bike saved");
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
        <Link to="/admin/bikes" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
          <ChevronLeft className="size-3" /> All bikes
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <h1 className="font-display text-3xl">{b.name || "Untitled"}</h1>
          <p className="text-xs text-muted-foreground font-mono">/{b.slug}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Switch checked={!!b.published} onCheckedChange={(v) => update("published", v)} />
            <span className="text-sm">{b.published ? "Published" : "Draft"}</span>
          </div>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </div>
      </div>

      <Tabs defaultValue="basics" className="space-y-6">
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap [&>*]:shrink-0">
          <TabsTrigger value="basics">Basics</TabsTrigger>
          <TabsTrigger value="specs">Specs</TabsTrigger>
          <TabsTrigger value="addons">Add-ons</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
        </TabsList>

        <TabsContent value="basics" className="space-y-5 bg-background border border-border p-6">
          <Row>
            <Field label="Name"><Input value={b.name} onChange={(e) => update("name", e.target.value)} /></Field>
            <Field label="Slug"><Input value={b.slug} onChange={(e) => update("slug", e.target.value)} /></Field>
          </Row>
          <Row>
            <Field label="Brand"><Input value={b.brand ?? ""} onChange={(e) => update("brand", e.target.value)} /></Field>
            <Field label="Model"><Input value={b.model ?? ""} onChange={(e) => update("model", e.target.value)} /></Field>
            <Field label="Year"><Input type="number" value={b.year ?? ""} onChange={(e) => update("year", e.target.value)} /></Field>
          </Row>
          <Row>
            <Field label="Engine cc"><Input type="number" value={b.engine_cc ?? ""} onChange={(e) => update("engine_cc", e.target.value)} /></Field>
            <Field label="Category"><Input value={b.category ?? ""} onChange={(e) => update("category", e.target.value)} /></Field>
            <Field label="Transmission"><Input value={b.transmission ?? ""} onChange={(e) => update("transmission", e.target.value)} /></Field>
          </Row>
          <Row>
            <Field label="Fuel"><Input value={b.fuel ?? ""} onChange={(e) => update("fuel", e.target.value)} /></Field>
            <Field label="Seat height mm"><Input type="number" value={b.seat_height_mm ?? ""} onChange={(e) => update("seat_height_mm", e.target.value)} /></Field>
            <Field label="Weight kg"><Input type="number" value={b.weight_kg ?? ""} onChange={(e) => update("weight_kg", e.target.value)} /></Field>
          </Row>
          <Field label="Tagline"><Input value={b.tagline ?? ""} onChange={(e) => update("tagline", e.target.value)} /></Field>
          <Field label="Description"><Textarea rows={5} value={b.description ?? ""} onChange={(e) => update("description", e.target.value)} /></Field>
          <Field label="Conditions"><Textarea rows={4} value={b.conditions ?? ""} onChange={(e) => update("conditions", e.target.value)} /></Field>
          <Row>
            <Field label="Daily rate (cents)"><Input type="number" value={b.daily_rate_cents} onChange={(e) => update("daily_rate_cents", e.target.value)} /></Field>
            <Field label="Weekly rate (cents)"><Input type="number" value={b.weekly_rate_cents ?? ""} onChange={(e) => update("weekly_rate_cents", e.target.value)} /></Field>
            <Field label="Deposit (cents)"><Input type="number" value={b.deposit_cents} onChange={(e) => update("deposit_cents", e.target.value)} /></Field>
          </Row>
          <Row>
            <Field label="Currency"><Input value={b.currency} onChange={(e) => update("currency", e.target.value.toUpperCase())} maxLength={3} /></Field>
            <Field label="Stock"><Input type="number" value={b.stock} onChange={(e) => update("stock", e.target.value)} /></Field>
            <Field label="Status">
              <select className="h-9 border border-input bg-background px-3 text-sm rounded-md w-full" value={b.status} onChange={(e) => update("status", e.target.value)}>
                <option value="active">active</option>
                <option value="maintenance">maintenance</option>
                <option value="retired">retired</option>
              </select>
            </Field>
          </Row>
          <Field label="Position"><Input type="number" value={b.position} onChange={(e) => update("position", e.target.value)} /></Field>
          <Field label="Hero image"><ImageUploadField value={b.hero_image_url ?? ""} onChange={(v) => update("hero_image_url", v)} label="Hero" /></Field>
        </TabsContent>

        <TabsContent value="specs" className="bg-background border border-border p-6">
          <Repeater
            items={specs}
            onChange={setSpecs}
            blank={{ label: "", value: "" }}
            label="spec"
            renderRow={(s, set) => (
              <Row>
                <Field label="Label"><Input value={s.label} onChange={(e) => set({ ...s, label: e.target.value })} /></Field>
                <Field label="Value"><Input value={s.value} onChange={(e) => set({ ...s, value: e.target.value })} /></Field>
              </Row>
            )}
          />
        </TabsContent>

        <TabsContent value="addons" className="bg-background border border-border p-6">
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
        </TabsContent>

        <TabsContent value="gallery" className="bg-background border border-border p-6">
          <GalleryEditor items={gallery} onChange={setGallery} />
        </TabsContent>
      </Tabs>

      <div className="sticky bottom-20 lg:bottom-4 mt-8 flex justify-end border-t bg-background/95 p-3 backdrop-blur">
        <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save bike"}</Button>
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