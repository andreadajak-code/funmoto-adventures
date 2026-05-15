import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getBikeBySlugPublic, listBikesPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";

export const Route = createFileRoute("/rent/$bikeSlug")({
  loader: async ({ params }) => {
    const [bike, all] = await Promise.all([
      getBikeBySlugPublic({ data: { slug: params.bikeSlug } }),
      listBikesPublic(),
    ]);
    if (!bike) throw notFound();
    return { bike, all };
  },
  head: ({ loaderData }) => {
    const b = loaderData?.bike;
    return {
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
    };
  },
  component: BikeDetail,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="font-serif text-3xl">Bike not in the garage.</h1>
        <Link to="/rent" className="mt-4 inline-block text-rust">← back to the escadrille</Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <h1 className="text-muted-foreground font-serif text-2xl">{error.message}</h1>
    </div>
  ),
});

const bookingSchema = z
  .object({
    pickup: z.string().trim().min(1, "Pick-up location required").max(80),
    dropoff: z.string().trim().min(1, "Drop-off location required").max(80),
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
  pickup: string;
  dropoff: string;
  startDate: string;
  endDate: string;
  quantity: number;
  name: string;
  email: string;
  notes: string;
};

function BikeDetail() {
  const { bike, all } = Route.useLoaderData() as {
    bike: any;
    all: Array<{ slug: string; name: string; image: string; pricePerDay: number }>;
  };
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState<BookingState>({
    pickup: "Split",
    dropoff: "Split",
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
      `Pick-up:  ${form.pickup}`,
      `Drop-off: ${form.dropoff}`,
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
    const mailto = `mailto:hello@funmoto-adventures.com?subject=${encodeURIComponent(
      `Booking — ${bike.name} (${form.startDate} → ${form.endDate})`,
    )}&body=${encodeURIComponent(summary)}`;
    window.location.href = mailto;

    setConfirmed({ ref, total, days });
  };

  const otherBikes = all.filter((b) => b.slug !== bike.slug);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-32 mx-auto max-w-[1400px] px-6 md:px-10">
        <Link to="/rent" className="label-eyebrow hover:text-rust transition-colors">
          ← The escadrille
        </Link>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 mt-8 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden bg-card">
            <img src={resolveAsset(bike.image)} alt={bike.name} className="absolute inset-0 w-full h-full object-cover cinematic-img" />
            <div className="absolute top-4 left-4 font-mono text-[10px] uppercase tracking-widest text-bone bg-charcoal/70 px-2 py-1 backdrop-blur-sm">
              {bike.no} · {bike.category}
            </div>
          </div>

          <h1 className="font-serif text-5xl md:text-6xl mt-8 leading-[0.95]">
            {bike.name}
          </h1>
          <p className="mt-4 italic text-lg text-muted-foreground max-w-xl">{bike.tagline}</p>

          <div className="mt-10 space-y-5 max-w-xl">
            {bike.blurb.map((p: string, i: number) => (
              <p key={i} className="text-foreground/85 leading-relaxed">{p}</p>
            ))}
          </div>

          <dl className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-y-6 border-t border-border pt-8">
            {bike.specs.map((s: { label: string; value: string }) => (
              <div key={s.label}>
                <dt className="label-eyebrow">{s.label}</dt>
                <dd className="font-serif text-xl mt-1">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-28">
          <div className="border border-border bg-card p-6 md:p-8">
            <h2 className="label-eyebrow">Reserve this bike</h2>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-serif text-5xl text-rust">€{bike.pricePerDay}</span>
              <span className="text-sm text-muted-foreground">/ day</span>
            </div>

            {confirmed ? (
              <div className="mt-8">
                <p className="font-serif text-3xl leading-tight">
                  Request <em className="not-italic text-rust">received.</em>
                </p>
                <p className="mt-4 text-sm text-muted-foreground">
                  Your email client just opened with the booking summary. Hit send and we'll come
                  back within 24 hours to confirm dates and bike availability.
                </p>
                <div className="mt-6 border-t border-border pt-4 font-mono text-xs uppercase tracking-widest space-y-1 text-foreground/70">
                  <p>Ref · {confirmed.ref}</p>
                  <p>{confirmed.days} day{confirmed.days === 1 ? "" : "s"} · €{confirmed.total}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="mt-6 text-xs uppercase tracking-[0.2em] text-rust hover:underline"
                >
                  Edit booking
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
                <Field label="Pick-up from" error={errors.pickup}>
                  <input
                    type="text"
                    value={form.pickup}
                    onChange={(e) => update("pickup", e.target.value)}
                    maxLength={80}
                    placeholder="Split"
                    className="form-input"
                  />
                </Field>
                <Field label="Drop-off to" error={errors.dropoff}>
                  <input
                    type="text"
                    value={form.dropoff}
                    onChange={(e) => update("dropoff", e.target.value)}
                    maxLength={80}
                    placeholder="Split"
                    className="form-input"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Start" error={errors.startDate}>
                    <input
                      type="date"
                      value={form.startDate}
                      min={today}
                      onChange={(e) => update("startDate", e.target.value)}
                      className="form-input"
                    />
                  </Field>
                  <Field label="End" error={errors.endDate}>
                    <input
                      type="date"
                      value={form.endDate}
                      min={form.startDate || today}
                      onChange={(e) => update("endDate", e.target.value)}
                      className="form-input"
                    />
                  </Field>
                </div>

                <Field label={`Quantity (max ${bike.stock})`} error={errors.quantity}>
                  <input
                    type="number"
                    min={1}
                    max={bike.stock}
                    value={form.quantity}
                    onChange={(e) =>
                      update("quantity", Math.max(1, Math.min(bike.stock, Number(e.target.value) || 1)))
                    }
                    className="form-input w-24"
                  />
                </Field>

                <div className="border-t border-border pt-4 grid grid-cols-2 gap-4">
                  <Field label="Your name" error={errors.name}>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      maxLength={80}
                      className="form-input"
                    />
                  </Field>
                  <Field label="Email" error={errors.email}>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      maxLength={200}
                      className="form-input"
                    />
                  </Field>
                </div>

                <Field label="Notes (optional)" error={errors.notes}>
                  <textarea
                    value={form.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="Riding experience, height, gear sizes…"
                    className="form-input resize-none"
                  />
                </Field>

                <div className="border-t border-border pt-4 space-y-1 text-sm font-mono">
                  <Row label="Per day" value={`€${bike.pricePerDay}`} />
                  <Row label="Days" value={days || "—"} />
                  <Row label="Quantity" value={form.quantity} />
                  <Row label="Total" value={total ? `€${total}` : "—"} bold />
                </div>

                <button
                  type="submit"
                  className="w-full bg-foreground text-background py-4 text-xs uppercase tracking-[0.25em] font-medium hover:bg-rust transition-colors"
                >
                  Book Now →
                </button>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Sends a request to our base in Split. We confirm by email within 24 h —
                  no charge until the bike is yours for the dates.
                </p>
              </form>
            )}
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 mt-32 mb-32">
        <h2 className="label-eyebrow">Also in the garage</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-6">
          {otherBikes.map((b) => (
            <Link key={b.slug} to="/rent/$bikeSlug" params={{ bikeSlug: b.slug }} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-card">
                <img src={resolveAsset(b.image)} alt={b.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover cinematic-img transition-transform duration-700 group-hover:scale-105" />
              </div>
              <p className="font-serif text-xl mt-3 group-hover:text-rust transition-colors">{b.name}</p>
              <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">€{b.pricePerDay} / day</p>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label-eyebrow block mb-2">{label}</span>
      {children}
      {error ? <span className="block mt-1 text-xs text-rust">{error}</span> : null}
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "text-foreground text-base pt-2 border-t border-border" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span className={bold ? "text-rust font-semibold" : ""}>{value}</span>
    </div>
  );
}