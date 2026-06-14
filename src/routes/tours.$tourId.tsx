import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getTourBySlugPublic, listToursPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";
import { ArrowRight, Check, X, Plus, Clock, Route as RouteIcon, Gauge, Mountain, Tag, MapPin, Users, ShieldCheck, ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/tours/$tourId")({
  loader: async ({ params }) => {
    const [tour, all] = await Promise.all([
      getTourBySlugPublic({ data: { slug: params.tourId } }),
      listToursPublic(),
    ]);
    if (!tour) throw notFound();
    return { tour, all };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.tour.title} — Funmoto ADVentures` },
          { name: "description", content: loaderData.tour.tagline },
          { property: "og:title", content: `${loaderData.tour.title} — Funmoto ADVentures` },
          { property: "og:description", content: loaderData.tour.tagline },
          { property: "og:image", content: loaderData.tour.image },
          { property: "og:url", content: `/tours/${loaderData.tour.slug}` },
          { property: "og:type", content: "product" },
        ]
      : [],
    links: loaderData ? [{ rel: "canonical", href: `/tours/${loaderData.tour.slug}` }] : [],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: loaderData.tour.title,
              image: loaderData.tour.image,
              description: loaderData.tour.tagline,
              brand: { "@type": "Brand", name: "Funmoto ADVentures" },
              offers: {
                "@type": "Offer",
                price: String(loaderData.tour.price ?? "").replace(/[^0-9.]/g, "") || undefined,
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
                { "@type": "ListItem", position: 2, name: "Expeditions", item: "/tours" },
                { "@type": "ListItem", position: 3, name: loaderData.tour.title, item: `/tours/${loaderData.tour.slug}` },
              ],
            }),
          },
          ...((loaderData.tour as any).faqs?.length
            ? [
                {
                  type: "application/ld+json",
                  children: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: (loaderData.tour as any).faqs.map((f: { question: string; answer: string }) => ({
                      "@type": "Question",
                      name: f.question,
                      acceptedAnswer: { "@type": "Answer", text: f.answer },
                    })),
                  }),
                },
              ]
            : []),
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <p className="eyebrow eyebrow-plain justify-center">404</p>
        <h1 className="mt-4 font-display text-5xl font-extrabold">Route not on the map.</h1>
        <Link to="/tours" className="btn btn-primary mt-8">Back to expeditions<ArrowRight /></Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-foreground">
      <div>
        <p className="eyebrow eyebrow-plain justify-center">Something gave out</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold">{error.message}</h1>
        <Link to="/tours" className="btn btn-outline mt-8">Back to expeditions<ArrowRight /></Link>
      </div>
    </div>
  ),
  component: TourPage,
});

function TourPage() {
  const { tour, all } = Route.useLoaderData() as {
    tour: any;
    all: Array<{ slug: string; no: string; title: string; image: string; price: string; duration: string }>;
  };
  const others = all.filter((t) => t.slug !== tour.slug).slice(0, 3);

  const stats: Array<[typeof Clock, string, string]> = [
    [Clock, "Duration", tour.duration],
    [RouteIcon, "Distance", tour.distance],
    [Gauge, "Surface", tour.surface],
    [Mountain, "Level", tour.difficulty],
    [Tag, "From", tour.price],
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header overlay />

      {/* Cinematic header */}
      <section className="relative h-[85svh] min-h-[560px] overflow-hidden">
        <img src={resolveAsset(tour.image)} alt={tour.title} className="absolute inset-0 h-full w-full object-cover cinematic-img" />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/50 via-charcoal/20 to-charcoal/90" />
        <div className="container-x relative flex h-full flex-col justify-end pb-16 text-bone">
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip chip-red">№ {tour.no}</span>
            <span className="chip chip-glass">{tour.region}</span>
            {tour.difficulty && <span className="chip chip-glass">{tour.difficulty}</span>}
          </div>
          <h1 className="mt-5 max-w-5xl font-display text-[clamp(2.6rem,8vw,6.5rem)] font-extrabold leading-[0.92] tracking-tight text-balance">
            {tour.title}
          </h1>
          <p className="mt-5 max-w-2xl font-serif text-xl italic text-bone/85 md:text-2xl">"{tour.tagline}"</p>
        </div>
      </section>

      {/* Field stats */}
      <section className="border-b border-border bg-card">
        <div className="container-x grid grid-cols-2 gap-px md:grid-cols-5">
          {stats.map(([Icon, k, v]) => (
            <div key={k} className="py-6 md:py-7">
              <div className="flex items-center gap-2 text-brand">
                <Icon className="h-4 w-4" />
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{k}</span>
              </div>
              <p className="mt-2 font-display text-lg font-bold leading-snug md:text-xl">{v || "—"}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story + itinerary */}
      <section className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">The story</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">
            What you'll <span className="text-brand">actually</span> remember.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-foreground/85">{tour.story}</p>

          {tour.includes?.length > 0 && (
            <div className="mt-10 rounded-2xl border border-border bg-card p-6">
              <p className="eyebrow eyebrow-plain">Included</p>
              <ul className="mt-4 space-y-3 text-sm">
                {tour.includes.map((i: string) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-success/15 text-success">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tour.excludes?.length > 0 && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-6">
              <p className="eyebrow eyebrow-plain">Not included</p>
              <ul className="mt-4 space-y-3 text-sm">
                {tour.excludes.map((i: string) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-brand/15 text-brand">
                      <X className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(tour.meetingTime || tour.meetingPoint || tour.maxParticipants || tour.minAge) && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-6">
              <p className="eyebrow eyebrow-plain">Good to know</p>
              <ul className="mt-4 space-y-4 text-sm">
                {tour.meetingTime && (
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 flex-none text-brand" />
                    <span><span className="font-semibold">Meeting time</span><br />{tour.meetingTime}</span>
                  </li>
                )}
                {tour.meetingPoint && (
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 flex-none text-brand" />
                    <span><span className="font-semibold">Meeting point</span><br />{tour.meetingPoint}</span>
                  </li>
                )}
                {tour.maxParticipants && (
                  <li className="flex items-start gap-3">
                    <Users className="mt-0.5 h-4 w-4 flex-none text-brand" />
                    <span><span className="font-semibold">Max group size</span><br />{tour.maxParticipants} riders</span>
                  </li>
                )}
                {tour.minAge && (
                  <li className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-brand" />
                    <span><span className="font-semibold">Minimum age</span><br />{tour.minAge}+</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <p className="eyebrow">Field itinerary</p>
          <ol className="mt-6 space-y-4">
            {tour.itinerary.map((s: { day: string; title: string; body: string }, i: number) => (
              <li key={i} className="relative rounded-2xl border border-border bg-card p-6 transition-colors hover:border-brand/40">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 min-w-9 place-items-center rounded-lg bg-brand px-2 font-mono text-xs font-semibold uppercase tracking-wider text-white">
                    {s.day}
                  </span>
                  <h3 className="font-display text-xl font-bold leading-tight">{s.title}</h3>
                </div>
                <p className="mt-3 text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>

          {/* Enlist box */}
          <div className="relative mt-10 overflow-hidden rounded-3xl bg-charcoal p-8 text-bone md:p-10">
            <div className="absolute inset-0 topo-bg" />
            <div className="relative">
              <p className="eyebrow eyebrow-plain !text-brand">Enlist</p>
              <h3 className="mt-2 font-display text-3xl font-extrabold">Ready to ride this one?</h3>
              <p className="mt-3 max-w-md text-bone/75">
                Drop us a note with your dates. We answer within 24h, usually with a counter-suggestion or two.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className="btn btn-primary">Request dates<ArrowRight /></Link>
                <Link to="/tours" className="btn btn-ghost-light">Compare expeditions</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Field photos */}
      {tour.gallery && tour.gallery.length > 0 && (
        <PhotoGallery images={tour.gallery} title={tour.title} />
      )}

      {/* FAQ + other expeditions */}
      <section className="border-t border-border bg-card py-20 md:py-28">
        {tour.faqs && tour.faqs.length > 0 && (
          <div className="container-x mb-20 border-b border-border pb-20">
            <p className="eyebrow">Field questions</p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-tight md:text-5xl">
              The things <span className="text-brand">people ask</span> before they enlist.
            </h2>
            <ul className="mt-10 space-y-3">
              {tour.faqs.map((f: { question: string; answer: string }, i: number) => (
                <li key={i} className="overflow-hidden rounded-2xl border border-border bg-background">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 p-5">
                      <h3 className="font-display text-lg font-bold leading-tight transition-colors group-hover:text-brand md:text-xl">
                        {f.question}
                      </h3>
                      <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-border text-brand transition-transform group-open:rotate-45">
                        <Plus className="h-4 w-4" />
                      </span>
                    </summary>
                    <p className="px-5 pb-5 leading-relaxed text-foreground/80">{f.answer}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="container-x">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">Other expeditions</h2>
            <Link to="/tours" className="btn btn-outline">All<ArrowRight /></Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {others.map((o) => (
              <Link key={o.slug} to="/tours/$tourId" params={{ tourId: o.slug }} className="group card-surface">
                <div className="card-media aspect-[4/3]">
                  <img src={resolveAsset(o.image)} alt={o.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                  <span className="absolute left-4 top-4 chip chip-glass">№ {o.no}</span>
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{o.duration.split("·")[0].trim()}</p>
                    <h3 className="mt-1 font-display text-xl font-bold transition-colors group-hover:text-brand">{o.title}</h3>
                  </div>
                  <span className="font-display text-lg font-extrabold">{o.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
