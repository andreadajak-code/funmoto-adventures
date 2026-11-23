import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { listToursPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";

import { ArrowRight, MapPin, Clock, Gauge, Route as RouteIcon } from "lucide-react";

export const Route = createFileRoute("/tours/")({
  loader: () => listToursPublic(),
  head: ({ matches }) => applyPageHead("tours", ({
    meta: [
      { title: "Expeditions — Funmoto ADVentures" },
      { name: "description", content: "Six signature off-road motorcycle expeditions through Croatia: islands, hinterland, the Velebit highlands." },
      { property: "og:title", content: "Expeditions — Funmoto ADVentures" },
      { property: "og:description", content: "Six guided off-road motorcycle routes — Dalmatian islands, hinterland and the Velebit spine." },
      { property: "og:url", content: "/tours" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/tours" }],
  }), matches),
  component: ToursPage,
});

function ToursPage() {
  const pageText = usePageText("tours");
  const tours = Route.useLoaderData() as Array<{
    slug: string; no: string; title: string; region: string; duration: string;
    distance: string; difficulty: string; surface: string; price: string;
    tagline: string; image: string;
  }>;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="relative isolate overflow-hidden border-b border-border bg-foreground pt-32 pb-16 text-background md:pt-40 md:pb-20">
        <img
          src={pageText("field_directory_image_1")}
          alt={pageText("field_directory_text_1")}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/92 via-foreground/78 to-foreground/45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
        <div className="container-x">
          <p className="eyebrow text-background">{pageText("field_directory_text_2")}</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,6rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            {pageText("field_directory_text_3")}<span className="text-brand">{pageText("field_directory_text_4")}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-background/80 text-pretty">
            {pageText("field_directory_text_5")}</p>
        </div>
      </section>

      <section className="container-x grid gap-6 pt-16 text-base leading-relaxed text-muted-foreground md:grid-cols-3 md:pt-20">
        <p><strong className="text-foreground">{pageText("tours_text_1")}</strong> {pageText("tours_text_2")}</p>
        <p>{pageText("tours_text_3")}</p>
        <p className="font-display text-lg font-semibold text-foreground">{pageText("tours_text_4")}</p>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tours.map((t) => (
            <Link key={t.slug} to="/tours/$tourId" params={{ tourId: t.slug }} className="group card-surface">
              <div className="card-media aspect-[16/9]">
                <img src={resolveAsset(t.image)} alt={t.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                <div className="absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-3">
                  <span className="chip chip-glass">№ {t.no}</span>
                  <span className="chip chip-red">{t.difficulty}</span>
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-brand" />{t.region}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-brand" />{t.duration.split("·")[0].trim()}</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-bold leading-tight transition-colors group-hover:text-brand">
                  {t.title}
                </h2>
                <p className="mt-2 line-clamp-2 flex-1 text-sm italic text-muted-foreground">"{t.tagline}"</p>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
                  {t.distance && (
                    <span className="inline-flex items-center gap-1"><RouteIcon className="h-3.5 w-3.5 text-brand/70" />{t.distance}</span>
                  )}
                  {t.surface && (
                    <span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5 text-brand/70" />{t.surface}</span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-muted-foreground">{pageText("tours_text_5")}</span>
                    <span className="font-display text-xl font-extrabold">{t.price}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                    {pageText("tours_text_6")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="container-x grid gap-6 py-16 md:grid-cols-3 md:py-20">
          {[
            { label: pageText("Tours_6647"), items: [
              pageText("Tours_6672"),
              pageText("Tours_6833"),
            ] },
            { label: pageText("Tours_6972"), items: [
              pageText("Tours_6992"),
              pageText("Tours_7119"),
            ] },
            { label: pageText("Tours_7412"), items: [
              pageText("Tours_7436"),
            ] },
          ].map((b) => (
            <div key={b.label} className="rounded-lg border border-border bg-background p-6">
              <p className="eyebrow">{b.label}</p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {b.items.map((i) => (
                  <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
