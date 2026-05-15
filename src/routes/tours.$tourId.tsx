import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getTourBySlugPublic, listToursPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";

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
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <p className="label-eyebrow">404</p>
        <h1 className="font-serif text-5xl mt-4">Route not on the map.</h1>
        <Link to="/tours" className="inline-block mt-6 underline underline-offset-4">Back to expeditions</Link>
      </div>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6 text-center">
      <div>
        <p className="label-eyebrow text-rust">Something gave out</p>
        <h1 className="font-serif text-4xl mt-3">{error.message}</h1>
        <Link to="/tours" className="inline-block mt-6 underline">Back to expeditions</Link>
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Cinematic header */}
      <section className="relative h-[85svh] min-h-[560px] overflow-hidden">
        <img src={resolveAsset(tour.image)} alt={tour.title} className="absolute inset-0 w-full h-full object-cover cinematic-img" />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/40 via-charcoal/10 to-charcoal/85" />
        <div className="absolute inset-0 grain" />
        <div className="relative h-full mx-auto max-w-[1400px] px-6 md:px-10 flex flex-col justify-end pb-16 text-bone">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-bone/70">
            Dossier № {tour.no} · {tour.region}
          </p>
          <h1 className="font-serif text-[clamp(3rem,9vw,8.5rem)] leading-[0.9] mt-4 max-w-5xl">
            {tour.title}
          </h1>
          <p className="mt-6 font-serif italic text-xl md:text-2xl text-bone/85 max-w-2xl">"{tour.tagline}"</p>
        </div>
      </section>

      {/* Field stats */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 grid grid-cols-2 md:grid-cols-5 divide-x divide-border">
          {[
            ["Duration", tour.duration],
            ["Distance", tour.distance],
            ["Surface", tour.surface],
            ["Level", tour.difficulty],
            ["From", tour.price],
          ].map(([k, v]) => (
            <div key={k} className="px-4 md:px-6 py-6">
              <p className="label-eyebrow">{k}</p>
              <p className="font-serif text-lg md:text-xl mt-2 leading-snug">{v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story + itinerary */}
      <section className="mx-auto max-w-[1400px] px-6 md:px-10 py-24 md:py-32 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="label-eyebrow">The story</p>
          <h2 className="font-serif text-4xl md:text-5xl mt-3 leading-tight">
            What you'll <em className="not-italic text-rust">actually</em> remember.
          </h2>
          <p className="mt-6 text-lg text-foreground/85 leading-relaxed">{tour.story}</p>

          <div className="mt-12 border-t border-border pt-6">
            <p className="label-eyebrow">Included</p>
            <ul className="mt-4 space-y-2 text-sm">
              {tour.includes.map((i: string) => (
                <li key={i} className="flex gap-3">
                  <span className="text-rust">✦</span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="label-eyebrow">Field itinerary</p>
          <ol className="mt-6 border-t border-border">
            {tour.itinerary.map((s: { day: string; title: string; body: string }, i: number) => (
              <li key={i} className="grid grid-cols-12 gap-4 py-6 border-b border-border">
                <span className="col-span-3 font-mono text-xs uppercase tracking-widest text-rust pt-1">{s.day}</span>
                <div className="col-span-9">
                  <h3 className="font-serif text-2xl leading-tight">{s.title}</h3>
                  <p className="text-muted-foreground mt-2">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 p-8 bg-charcoal text-bone relative overflow-hidden">
            <div className="absolute inset-0 topo-bg" />
            <div className="relative">
              <p className="label-eyebrow text-bone/60">Enlist</p>
              <h3 className="font-serif text-3xl mt-2">Ready to ride this one?</h3>
              <p className="text-bone/75 mt-3 max-w-md">
                Drop us a note with your dates. We answer within 24h, usually with a counter-suggestion or two.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className="inline-flex items-center gap-2 bg-rust text-bone px-6 py-3 text-xs uppercase tracking-[0.22em] hover:bg-bone hover:text-charcoal transition-colors">
                  Request dates →
                </Link>
                <Link to="/tours" className="inline-flex items-center gap-2 border border-bone/40 px-6 py-3 text-xs uppercase tracking-[0.22em] hover:bg-bone hover:text-charcoal transition-colors">
                  Compare expeditions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Other expeditions */}
      <section className="bg-card border-t border-border py-24">
        {tour.faqs && tour.faqs.length > 0 && (
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 pb-24 mb-24 border-b border-border">
            <p className="label-eyebrow">Field questions</p>
            <h2 className="font-serif text-4xl md:text-5xl mt-3 leading-tight max-w-2xl">
              The things <em className="not-italic text-rust">people ask</em> before they enlist.
            </h2>
            <ul className="mt-12 divide-y divide-border border-y border-border">
              {tour.faqs.map((f: { question: string; answer: string }, i: number) => (
                <li key={i} className="py-6">
                  <details className="group">
                    <summary className="flex items-center justify-between gap-6 cursor-pointer list-none">
                      <h3 className="font-serif text-xl md:text-2xl leading-tight group-hover:text-rust transition-colors">
                        {f.question}
                      </h3>
                      <span className="font-serif text-3xl text-foreground/40 group-open:rotate-45 transition-transform">+</span>
                    </summary>
                    <p className="mt-4 text-foreground/80 max-w-3xl leading-relaxed">{f.answer}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <div className="flex items-end justify-between mb-10">
            <h2 className="font-serif text-4xl md:text-5xl leading-tight">Other expeditions</h2>
            <Link to="/tours" className="text-sm uppercase tracking-[0.22em] border-b border-foreground hover:text-rust hover:border-rust">
              All →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {others.map((o) => (
              <Link key={o.slug} to="/tours/$tourId" params={{ tourId: o.slug }} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-stone-warm">
                  <img src={resolveAsset(o.image)} alt={o.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105"/>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="label-eyebrow">№ {o.no} · {o.duration.split("·")[0]}</p>
                    <h3 className="font-serif text-2xl mt-2 group-hover:text-rust transition-colors">{o.title}</h3>
                  </div>
                  <span className="font-serif text-xl">{o.price}</span>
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
