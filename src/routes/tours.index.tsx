import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { listToursPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";
import toursHero from "@/assets/mountain.jpg";
import { ArrowRight, MapPin, Clock, Gauge, Route as RouteIcon } from "lucide-react";

export const Route = createFileRoute("/tours/")({
  loader: () => listToursPublic(),
  head: () => ({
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
  }),
  component: ToursPage,
});

function ToursPage() {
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
          src={toursHero}
          alt="Two adventure motorcycles overlooking the Dalmatian coast from a limestone plateau"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/92 via-foreground/78 to-foreground/45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
        <div className="container-x">
          <p className="eyebrow text-background">Field directory</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,6rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            The <span className="text-brand">expeditions.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-background/80 text-pretty">
            From a single day above Split to a full week along the Velebit spine. Every route is
            hand-built, group-small, and runs on weather, experience, and instinct as much as on a schedule.
          </p>
        </div>
      </section>

      <section className="container-x grid gap-6 pt-16 text-base leading-relaxed text-muted-foreground md:grid-cols-3 md:pt-20">
        <p><strong className="text-foreground">Funmoto ADVentures</strong> tours are designed to show you around Croatia and beyond, relax you in the saddle and keep you going to see more. Tours are sightseeing trips with carefully picked scenic roads and light off-roads, educational, relaxing and adventurous.</p>
        <p>Our adventurous tours will wake up your curiosity, taste buds and all the senses… Combination of off-road and on-road riding with a goal of leaving an imprint of Croatia in a different way than usual.</p>
        <p className="font-display text-lg font-semibold text-foreground">Exploring, riding in the unknown, someone to show you around and tell you about – reasons to choose Funmoto ADVentures!</p>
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
                    <span className="text-xs text-muted-foreground">from </span>
                    <span className="font-display text-xl font-extrabold">{t.price}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                    View expedition
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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
            { label: "Requirements", items: [
              "Only persons older than 21 years of age with a driving licence matching the category of the motorcycle can rent a motorcycle and book the tour!",
              "Mid-level experience of off-road riding is obligatory to have for booking the tour!",
            ] },
            { label: "Pricing", items: [
              "Prices of tours are based on guide service plus food and/or accommodation, depending on the type of the tour.",
              "During the booking process there are options of choosing the motorcycle or marking you will ride your own, choosing the accommodation type and option of renting the riding gear. The final price is shown at the end of the booking process.",
            ] },
            { label: "Flexibility", items: [
              "All tours can be adjusted according to weather conditions, rider’s experience and fitness.",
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
