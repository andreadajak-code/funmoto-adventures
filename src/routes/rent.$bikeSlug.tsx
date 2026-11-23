import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getBikeBySlugPublic, listBikesPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";
import { PhotoGallery } from "@/components/PhotoGallery";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Gauge,
  Zap,
  Cog,
  Flame,
  Fuel,
  Droplets,
  Weight,
  Ruler,
  ArrowUpDown,
  Disc,
  Waves,
  CircleDot,
  Luggage,
  Power,
  Wrench,
  Mountain,
} from "lucide-react";

// Maps a free-text spec label to a representative icon so the table reads
// visually instead of as a wall of text.
function specIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes("engine")) return Cog;
  if (l.includes("bore")) return Ruler;
  if (l.includes("compression")) return Flame;
  if (l.includes("power")) return Zap;
  if (l.includes("torque")) return Gauge;
  if (l.includes("fuelling") || l.includes("fueling") || l.includes("injection")) return Wrench;
  if (l.includes("starter")) return Power;
  if (l.includes("weight")) return Weight;
  if (l.includes("seat")) return ArrowUpDown;
  if (l.includes("tank")) return Fuel;
  if (l.includes("consumption")) return Droplets;
  if (l.includes("ground") || l.includes("clearance")) return Mountain;
  if (l.includes("brake")) return Disc;
  if (l.includes("suspension") || l.includes("fork")) return Waves;
  if (l.includes("tyre") || l.includes("tire") || l.includes("wheel")) return CircleDot;
  if (l.includes("luggage")) return Luggage;
  return Gauge;
}

export const Route = createFileRoute("/rent/$bikeSlug")({
  loader: async ({ params }) => {
    const [bike, all] = await Promise.all([
      getBikeBySlugPublic({ data: { slug: params.bikeSlug } }),
      listBikesPublic(),
    ]);
    if (!bike) throw notFound();
    return { bike, all };
  },
  head: ({ loaderData , matches }) => {
    const b = loaderData?.bike;
    return applyPageHead("bike_template", {
      meta: [
        { title: b ? `${b.name} rental — Funmoto ADVentures` : "Bike rental" },
        { name: "description", content: b ? `Rent the ${b.name} in Split, Croatia. ${b.tagline}` : "" },
        { property: "og:title", content: b ? `${b.name} rental — Funmoto ADVentures` : "Bike rental" },
        { property: "og:description", content: b ? `Rent the ${b.name} in Split, Croatia. ${b.tagline}` : "" },
        { property: "og:url", content: b ? `/rent/${b.slug}` : "/rent" },
        { property: "og:type", content: "product" },
        { property: "og:image", content: b?.image },
      ],
      links: b ? [{ rel: "canonical", href: `/rent/${b.slug}` }] : [],
      scripts: b
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: b.name,
                image: b.image,
                description: b.tagline,
                brand: { "@type": "Brand", name: b.brand },
                offers: {
                  "@type": "Offer",
                  price: b.pricePerDay,
                  priceCurrency: "EUR",
                  availability: "https://schema.org/InStock",
                },
              }),
            },
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: "/" },
                  { "@type": "ListItem", position: 2, name: "Rentals", item: "/rent" },
                  { "@type": "ListItem", position: 3, name: b.name, item: `/rent/${b.slug}` },
                ],
              }),
            },
          ]
        : [],
    }, matches);
  },
  component: BikeDetail,
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="font-display text-3xl font-extrabold">Bike not in the garage.</h1>
        <Link to="/rent" className="btn btn-outline mt-6"><ArrowLeft />Back to the escadrille</Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <h1 className="font-display text-2xl font-bold text-muted-foreground">{(error as Error).message}</h1>
    </div>
  ),
});

const bookingSchema = z
  .object({
    startDate: z.string().min(1, "Start date required"),
    endDate: z.string().min(1, "End date required"),
    quantity: z.number().int().min(1).max(4),
    name: z.string().trim().min(1, "Your name").max(80),
    email: z.string().trim().email("Valid email required").max(200),
    notes: z.string().trim().max(500).optional(),
  })
  .refine(
    (d) => new Date(d.endDate) >= new Date(d.startDate),
    { message: "End date must be after start date", path: ["endDate"] },
  )
  .refine(
    (d) => new Date(d.startDate) >= new Date(new Date().toDateString()),
    { message: "Start date must be today or later", path: ["startDate"] },
  );

type BookingState = {
  startDate: string;
  endDate: string;
  quantity: number;
  name: string;
  email: string;
  notes: string;
};

function BikeDetail() {
  const pageText = usePageText("bike_template");
  const { bike, all } = Route.useLoaderData() as {
    bike: any;
    all: Array<{ slug: string; name: string; image: string; pricePerDay: number }>;
  };
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState<BookingState>({
    startDate: "",
    endDate: "",
    quantity: 1,
    name: "",
    email: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<null | { ref: string; total: number; days: number }>(null);

  const days = useMemo(() => {
    if (!form.startDate || !form.endDate) return 0;
    const ms = new Date(form.endDate).getTime() - new Date(form.startDate).getTime();
    if (Number.isNaN(ms) || ms < 0) return 0;
    // Inclusive day count, matching the original wceb_picker behaviour
    return Math.max(1, Math.round(ms / 86400000) + 1);
  }, [form.startDate, form.endDate]);

  const total = days * bike.pricePerDay * form.quantity;

  const update = <K extends keyof BookingState>(k: K, v: BookingState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k as string]: "" }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = bookingSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = (issue.path[0] as string) ?? "_";
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    const ref = `FM-${Date.now().toString(36).toUpperCase()}`;
    const summary = [
      `Funmoto ADVentures — booking request`,
      ``,
      `Bike:     ${bike.name}`,
      `Dates:    ${form.startDate} → ${form.endDate} (${days} day${days === 1 ? "" : "s"})`,
      `Quantity: ${form.quantity}`,
      `Total:    €${total}`,
      ``,
      `Name:     ${form.name}`,
      `Email:    ${form.email}`,
      form.notes ? `Notes:    ${form.notes}` : "",
      ``,
      `Ref:      ${ref}`,
    ].filter(Boolean).join("\n");

    // Open the rider's email client with a prefilled message — same outcome as the
    // original WooCommerce cart, just routed through email instead of a checkout page.
    const mailto = `mailto:info@funmoto-adventures.com?subject=${encodeURIComponent(
      `Booking — ${bike.name} (${form.startDate} → ${form.endDate})`,
    )}&body=${encodeURIComponent(summary)}`;
    window.location.href = mailto;

    setConfirmed({ ref, total, days });
  };

  const otherBikes = all.filter((b) => b.slug !== bike.slug);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Cinematic full-bleed hero */}
      <section className="relative h-[72vh] min-h-[520px] w-full overflow-hidden bg-charcoal">
        <img
          src={resolveAsset(bike.image)}
          alt={bike.name}
          className="absolute inset-0 h-full w-full scale-105 object-cover cinematic-img"
        />
        {/* Layered overlays give the rugged, graded-photo feel */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/55 to-charcoal/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-charcoal/10 to-transparent" />
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_60px_rgba(0,0,0,0.55)]" />

        <div className="container-x absolute inset-x-0 bottom-0 pb-10 md:pb-16">
          <Link
            to="/rent"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/65 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> {pageText("motorcycle_booking_details_text_1")}</Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="chip chip-glass">{bike.no} · {bike.category}</span>
            <span className="chip chip-red">€{bike.pricePerDay} {pageText("motorcycle_booking_details_text_2")}</span>
          </div>
          <h1 className="mt-5 max-w-4xl font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)] md:text-7xl">
            {bike.name}
          </h1>
          <p className="mt-5 max-w-xl text-lg italic text-white/80 md:text-xl">{bike.tagline}</p>
        </div>
      </section>

      <section className="container-x mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <div className="max-w-xl space-y-5">
            {bike.blurb.map((p: string, i: number) => (
              <p key={i} className="leading-relaxed text-foreground/85">{p}</p>
            ))}
          </div>

          {bike.specs?.length > 0 && <SpecSheet specs={bike.specs} />}
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.4)] md:p-8">
            <p className="eyebrow eyebrow-plain">{pageText("reserve_this_bike_text_1")}</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-5xl font-extrabold text-brand">€{bike.pricePerDay}</span>
              <span className="text-sm text-muted-foreground">{pageText("reserve_this_bike_text_2")}</span>
            </div>

            {confirmed ? (
              <div className="mt-8">
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="h-6 w-6" />
                  <p className="font-display text-2xl font-extrabold text-foreground">{pageText("reserve_this_bike_text_3")}</p>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  {pageText("reserve_this_bike_text_4")}</p>
                <div className="mt-6 space-y-1 border-t border-border pt-4 font-mono text-xs uppercase tracking-widest text-foreground/70">
                  <p>{pageText("reserve_this_bike_text_5")}{confirmed.ref}</p>
                  <p>{confirmed.days} {pageText("reserve_this_bike_text_6")}{confirmed.days === 1 ? "" : pageText("reserve_this_bike_text_8")} · €{confirmed.total}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand hover:underline"
                >
                  {pageText("reserve_this_bike_text_9")}</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
                <div className="grid grid-cols-2 gap-4">
                  <Field label={pageText("reserve_this_bike_text_10")} error={errors.startDate}>
                    <input type="date" value={form.startDate} min={today} onChange={(e) => update("startDate", e.target.value)} className="form-input" />
                  </Field>
                  <Field label={pageText("reserve_this_bike_text_11")} error={errors.endDate}>
                    <input type="date" value={form.endDate} min={form.startDate || today} onChange={(e) => update("endDate", e.target.value)} className="form-input" />
                  </Field>
                </div>

                <Field label={`Quantity (max ${bike.stock})`} error={errors.quantity}>
                  <input
                    type="number"
                    min={1}
                    max={bike.stock}
                    value={form.quantity}
                    onChange={(e) => update("quantity", Math.max(1, Math.min(bike.stock, Number(e.target.value) || 1)))}
                    className="form-input w-24"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
                  <Field label={pageText("reserve_this_bike_text_12")} error={errors.name}>
                    <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} maxLength={80} className="form-input" />
                  </Field>
                  <Field label={pageText("reserve_this_bike_text_13")} error={errors.email}>
                    <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} maxLength={200} className="form-input" />
                  </Field>
                </div>

                <Field label={pageText("reserve_this_bike_text_14")} error={errors.notes}>
                  <textarea
                    value={form.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder={pageText("reserve_this_bike_text_15")}
                    className="form-input resize-none"
                  />
                </Field>

                <div className="space-y-1 rounded-xl bg-card p-4 font-mono text-sm">
                  <Row label={pageText("reserve_this_bike_text_16")} value={`€${bike.pricePerDay}`} />
                  <Row label={pageText("reserve_this_bike_text_17")} value={days || "—"} />
                  <Row label={pageText("reserve_this_bike_text_18")} value={form.quantity} />
                  <Row label={pageText("reserve_this_bike_text_19")} value={total ? `€${total}` : "—"} bold />
                </div>

                <button type="submit" className="btn btn-primary w-full">
                  {pageText("reserve_this_bike_text_20")}<ArrowRight />
                </button>
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-success" />
                  {pageText("reserve_this_bike_text_21")}</p>
              </form>
            )}
          </div>
        </aside>
      </section>

      <section className="container-x mb-28 mt-24">
        <p className="eyebrow">{pageText("also_in_the_garage_text_1")}</p>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {otherBikes.map((b) => (
            <Link key={b.slug} to="/rent/$bikeSlug" params={{ bikeSlug: b.slug }} className="group card-surface">
              <div className="card-media aspect-[4/3]">
                <img src={resolveAsset(b.image)} alt={b.name} loading="lazy" className="h-full w-full object-cover cinematic-img" />
              </div>
              <div className="flex items-center justify-between p-5">
                <p className="font-display text-lg font-bold transition-colors group-hover:text-brand">{b.name}</p>
                <p className="font-mono text-xs uppercase tracking-widest text-brand">€{b.pricePerDay}{pageText("also_in_the_garage_text_2")}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {bike.gallery && bike.gallery.length > 1 && (
        <PhotoGallery images={bike.gallery} title={bike.name} />
      )}

      <Footer />
    </div>
  );
}

type Spec = { label: string; value: string };

function SpecSheet({ specs }: { specs: Spec[] }) {
  const pageText = usePageText("bike_template");
  // Pull the four headline numbers for a visual hero strip if present.
  const pick = (kw: string) => specs.find((s) => s.label.toLowerCase().includes(kw));
  const highlights = [
    { spec: pick("power"), icon: Zap, fallback: "Power" },
    { spec: pick("torque"), icon: Gauge, fallback: "Torque" },
    { spec: pick("weight"), icon: Weight, fallback: "Weight" },
    { spec: pick("seat"), icon: ArrowUpDown, fallback: "Seat" },
  ].filter((h) => h.spec) as { spec: Spec; icon: typeof Zap; fallback: string }[];

  return (
    <div className="mt-12">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <p className="eyebrow eyebrow-plain whitespace-nowrap">{pageText("technical_sheet_text_1")}</p>
        <span className="h-px flex-1 bg-border" />
      </div>

      {highlights.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {highlights.map(({ spec, icon: Icon }) => (
            <div
              key={spec.label}
              className="relative overflow-hidden rounded-2xl border border-brand/20 bg-brand/5 p-5"
            >
              <Icon className="absolute -right-3 -top-3 h-16 w-16 text-brand/10" strokeWidth={1.5} />
              <Icon className="h-5 w-5 text-brand" />
              <p className="mt-3 font-display text-2xl font-extrabold leading-tight">{spec.value}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {spec.label}
              </p>
            </div>
          ))}
        </div>
      )}

      <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
        {specs.map((s) => {
          const Icon = specIcon(s.label);
          return (
            <div key={s.label} className="flex items-center gap-4 bg-card p-4 transition-colors hover:bg-muted/50">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-brand/10 text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{s.label}</dt>
                <dd className="mt-0.5 font-display text-base font-bold leading-snug">{s.value}</dd>
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-brand">{error}</span> : null}
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "border-t border-border pt-2 text-base text-foreground" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span className={bold ? "font-semibold text-brand" : ""}>{value}</span>
    </div>
  );
}
