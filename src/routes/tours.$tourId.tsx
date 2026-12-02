import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { EnlistDialog } from "@/components/site/EnlistDialog";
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
  head: ({ loaderData , matches }) => applyPageHead("tour_template", ({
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
  }), matches),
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
        <h1 className="mt-3 font-display text-4xl font-extrabold">{(error as Error).message}</h1>
        <Link to="/tours" className="btn btn-outline mt-8">Back to expeditions<ArrowRight /></Link>
      </div>
    </div>
  ),
  component: TourPage,
});

function TourPage() {
  const pageText = usePageText("tour_template");
  const { tour, all } = Route.useLoaderData() as {
    tour: any;
    all: Array<{ slug: string; no: string; title: string; image: string; price: string; duration: string; difficulty?: string }>;
  };
  const others = all.filter((t) => t.slug !== tour.slug).slice(0, 3);
  const [enlistOpen, setEnlistOpen] = useState(false);

  const heroImages: Array<{ url: string; alt?: string }> =
    tour.gallery && tour.gallery.length > 0
      ? tour.gallery
      : [{ url: tour.image, alt: tour.title }];

  const stats: Array<[typeof Clock, string, string]> = [
    [Clock, pageText("Tour_details_5029"), tour.duration],
    [RouteIcon, pageText("Tour_details_5073"), tour.distance],
    [Gauge, pageText("Tour_details_5113"), tour.surface],
    [Mountain, pageText("Tour_details_5154"), tour.difficulty],
    [Tag, pageText("Tour_details_5191"), tour.price],
  ];

  const hasDetails =
    tour.includes?.length > 0 ||
    tour.excludes?.length > 0 ||
    tour.meetingTime ||
    tour.meetingPoint ||
    tour.maxParticipants ||
    tour.minAge;

  const navSections = [
    { id: "story", label: pageText("Tour_details_5450") },
    ...(tour.itinerary?.length ? [{ id: "itinerary", label: pageText("Tour_details_5525") }] : []),
    ...(hasDetails ? [{ id: "details", label: pageText("Tour_details_5593") }] : []),
    ...(tour.faqs?.length ? [{ id: "faq", label: pageText("Tour_details_5663") }] : []),
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header overlay />

      {/* Cinematic header gallery */}
      <HeroGallery
        images={heroImages}
        region={tour.region}
        difficulty={tour.difficulty}
        title={tour.title}
        tagline={tour.tagline}
        price={tour.price}
        duration={tour.duration}
        onEnlist={() => setEnlistOpen(true)}
      />

      <EnlistDialog
        open={enlistOpen}
        onOpenChange={setEnlistOpen}
        tour={{
          id: tour.id,
          title: tour.title,
          durationDays: tour.durationDays,
          maxParticipants: tour.maxParticipants,
        }}
      />

      {/* Field stats */}
      <FieldStats stats={stats} />

      {/* Sticky section nav */}
      {navSections.length > 1 && <SectionNav sections={navSections} />}

      {/* Single-column tour detail */}
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl space-y-20 md:space-y-28">
          {/* Story */}
          <section id="story" className="scroll-mt-28">
            <p className="eyebrow">{pageText("the_story_text_1")}</p>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">
              {pageText("the_story_text_2")}<span className="text-brand">{pageText("the_story_text_3")}</span> {pageText("the_story_text_4")}</h2>
            <p className="mt-6 text-lg leading-relaxed text-foreground/85">{tour.story}</p>
          </section>

          {/* Itinerary */}
          {tour.itinerary?.length > 0 && (
            <section id="itinerary" className="scroll-mt-28">
              <p className="eyebrow">{pageText("field_itinerary_text_1")}</p>
              <Timeline items={tour.itinerary} />
            </section>
          )}

          {/* Included / not included / good to know */}
          {hasDetails && (
            <section id="details" className="scroll-mt-28 space-y-6">
              <p className="eyebrow">{pageText("what_s_included_text_1")}</p>
              {tour.includes?.length > 0 && (
                <div className="border border-border bg-card p-6">
                  <p className="eyebrow eyebrow-plain">{pageText("what_s_included_text_2")}</p>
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
                <div className="border border-border bg-card p-6">
                  <p className="eyebrow eyebrow-plain">{pageText("what_s_included_text_3")}</p>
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
                <div className="border border-border bg-card p-6">
                  <p className="eyebrow eyebrow-plain">{pageText("what_s_included_text_4")}</p>
                  <ul className="mt-4 space-y-4 text-sm">
                    {tour.meetingTime && (
                      <li className="flex items-start gap-3">
                        <Clock className="mt-0.5 h-4 w-4 flex-none text-brand" />
                        <span><span className="font-semibold">{pageText("what_s_included_text_5")}</span><br />{tour.meetingTime}</span>
                      </li>
                    )}
                    {tour.meetingPoint && (
                      <li className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 flex-none text-brand" />
                        <span><span className="font-semibold">{pageText("what_s_included_text_6")}</span><br />{tour.meetingPoint}</span>
                      </li>
                    )}
                    {tour.maxParticipants && (
                      <li className="flex items-start gap-3">
                        <Users className="mt-0.5 h-4 w-4 flex-none text-brand" />
                        <span><span className="font-semibold">{pageText("what_s_included_text_7")}</span><br />{tour.maxParticipants} {pageText("what_s_included_text_8")}</span>
                      </li>
                    )}
                    {tour.minAge && (
                      <li className="flex items-start gap-3">
                        <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-brand" />
                        <span><span className="font-semibold">{pageText("what_s_included_text_9")}</span><br />{tour.minAge}+</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* FAQ */}
          {tour.faqs && tour.faqs.length > 0 && (
            <section id="faq" className="scroll-mt-28">
              <p className="eyebrow">{pageText("field_questions_text_1")}</p>
              <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">
                {pageText("field_questions_text_2")}<span className="text-brand">{pageText("field_questions_text_3")}</span> {pageText("field_questions_text_4")}</h2>
              <ul className="mt-10 space-y-3">
                {tour.faqs.map((f: { question: string; answer: string }, i: number) => (
                  <li key={i} className="overflow-hidden border border-border bg-card">
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 p-5">
                        <h3 className="font-display text-lg font-bold leading-tight transition-colors group-hover:text-brand md:text-xl">
                          {f.question}
                        </h3>
                        <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-border text-brand transition-transform group-open:rotate-45">
                          <Plus className="h-4 w-4" />
                        </span>
                      </summary>
                      <p className="whitespace-pre-line px-5 pb-5 leading-relaxed text-foreground/80">{f.answer}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {/* Other expeditions */}
      <section className="border-t border-border bg-card py-20 md:py-28">
        <div className="container-x">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{pageText("tour_details_text_1")}</h2>
            <Link to="/tours" className="btn btn-outline">{pageText("tour_details_text_2")}<ArrowRight /></Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {others.map((o) => (
              <Link key={o.slug} to="/tours/$tourId" params={{ tourId: o.slug }} className="group card-surface">
                <div className="card-media aspect-[4/3]">
                  <img src={resolveAsset(o.image)} alt={o.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                  <span className="absolute right-4 top-4 chip chip-red chip-sm">{o.difficulty}</span>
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

function FieldStats({ stats }: { stats: Array<[typeof Clock, string, string]> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="border-b border-border bg-card">
      <div
        ref={ref}
        className="container-x grid grid-cols-2 divide-x divide-y divide-border/60 sm:grid-cols-3 md:grid-cols-5 md:divide-y-0"
      >
        {stats.map(([Icon, k, v], i) => (
          <div
            key={k}
            className={`group relative px-5 py-7 transition-all duration-700 ease-out md:px-6 md:py-8 ${
              shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: shown ? `${i * 90}ms` : "0ms" }}
          >
            <span className="absolute inset-x-0 bottom-0 h-px scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" />
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-bone">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em]">{k}</span>
            </div>
            <p className="mt-3 font-display text-lg font-bold leading-snug md:text-xl">{v || "—"}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionNav({ sections }: { sections: Array<{ id: string; label: string }> }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav className="sticky top-16 md:top-20 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="container-x flex justify-center gap-1 overflow-x-auto">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(s.id)}
            className={`relative whitespace-nowrap px-3 py-4 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors md:px-4 ${
              active === s.id ? "text-brand" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {s.label}
            <span
              className={`absolute inset-x-2 bottom-0 h-0.5 bg-brand transition-opacity ${
                active === s.id ? "opacity-100" : "opacity-0"
              }`}
            />
          </button>
        ))}
      </div>
    </nav>
  );
}

function HeroGallery({
  images,
  region,
  difficulty,
  title,
  tagline,
  price,
  duration,
  onEnlist,
}: {
  images: Array<{ url: string; alt?: string }>;
  region: string;
  difficulty?: string;
  title: string;
  tagline: string;
  price?: string;
  duration?: string;
  onEnlist: () => void;
}) {
  const pageText = usePageText("tour_template");
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const count = images.length;
  const go = (i: number) => setActive((i + count) % count);

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="bg-charcoal text-bone">
      {/* Forced 16:9 gallery frame */}
      <div className="relative isolate aspect-video w-full overflow-hidden">
        {images.map((img, i) => (
          <img
            key={i}
            src={resolveAsset(img.url)}
            alt={img.alt || `${title} — photo ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover cinematic-img transition-all duration-700 ease-out ${
              i === active ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"
            } ${i === 0 && entered ? "hero-img-enter" : ""}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/60 via-charcoal/20 to-charcoal/70" />

        {difficulty && (
          <span className="absolute right-6 top-24 z-10 hidden chip chip-red chip-sm md:inline-flex">{difficulty}</span>
        )}

        {/* Arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label={pageText("tour_gallery_text_1")}
              className="absolute left-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center border border-bone/30 bg-charcoal/40 text-bone backdrop-blur transition-colors hover:bg-brand md:left-6 md:h-12 md:w-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label={pageText("tour_gallery_text_2")}
              className="absolute right-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center border border-bone/30 bg-charcoal/40 text-bone backdrop-blur transition-colors hover:bg-brand md:right-6 md:h-12 md:w-12"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Counter */}
        {count > 1 && (
          <span className="absolute bottom-3 right-4 z-10 font-mono text-xs text-bone/80 md:bottom-5 md:right-6">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        )}
      </div>

      {/* Continuous content bar */}
      <div className="container-x py-8 md:py-12">
        {/* Thumbnails */}
        {count > 1 && (
          <div
            className={`flex gap-2 overflow-x-auto pb-1 ${entered ? "hero-fade-up" : "opacity-0"}`}
            style={{ animationDelay: "0.15s" }}
          >
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`View photo ${i + 1}`}
                className={`relative h-11 w-16 flex-none overflow-hidden border-2 transition-all md:h-14 md:w-24 ${
                  i === active ? "border-brand opacity-100" : "border-bone/25 opacity-60 hover:opacity-100"
                }`}
              >
                <img src={resolveAsset(img.url)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div className={`min-w-0 ${entered ? "hero-fade-up" : "opacity-0"}`} style={{ animationDelay: "0.3s" }}>
            <h1 className="font-display text-[clamp(2.2rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl font-serif text-lg italic text-bone/85 md:mt-5 md:text-2xl">"{tagline}"</p>
          </div>
          <div
            className={`flex flex-col items-start gap-4 md:items-end ${entered ? "hero-fade-up" : "opacity-0"}`}
            style={{ animationDelay: "0.45s" }}
          >
            {(duration || price) && (
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-bone/70 md:text-sm">
                {duration}
                {duration && price ? " · " : ""}
                {price ? `${pageText("price_prefix")} ${price}` : ""}
              </span>
            )}
            <button type="button" onClick={onEnlist} className="btn btn-primary btn-lg">
              {pageText("tour_gallery_text_6")}<ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Timeline({ items }: { items: Array<{ day: string; title: string; body: string }> }) {
  const [open, setOpen] = useState(0);

  return (
    <ol className="mt-8 relative">
      <span className="absolute left-[15px] top-2 bottom-2 w-px bg-border" aria-hidden="true" />
      {items.map((s, i) => {
        const isOpen = open === i;
        return (
          <li key={i} className="relative pl-12 pb-4 last:pb-0">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="group w-full text-left"
              aria-expanded={isOpen}
            >
              <span
                className={`absolute left-0 top-0 z-10 grid h-8 w-8 place-items-center font-mono text-xs font-bold transition-colors ${
                  isOpen ? "bg-brand text-white" : "bg-card text-brand ring-1 ring-border group-hover:ring-brand/50"
                }`}
              >
                {i + 1}
              </span>
              <div
                className={`border bg-card p-5 transition-colors ${
                  isOpen ? "border-brand/50" : "border-border group-hover:border-brand/40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand">
                      {s.day}
                    </span>
                    <h3 className="font-display text-lg font-bold leading-tight md:text-xl">{s.title}</h3>
                  </div>
                  <Plus
                    className={`h-4 w-4 flex-none text-brand transition-transform ${isOpen ? "rotate-45" : ""}`}
                  />
                </div>
                <div
                  className={`grid transition-all duration-300 ${
                    isOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <p className="overflow-hidden text-muted-foreground">{s.body}</p>
                </div>
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
