import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { listToursPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";

export const Route = createFileRoute("/tours/")({
  loader: () => listToursPublic(),
  head: () => ({
    meta: [
      { title: "Expeditions — Funmoto ADVentures" },
      { name: "description", content: "Six signature off-road motorcycle expeditions through Croatia: islands, hinterland, the Velebit highlands." },
      { property: "og:title", content: "Expeditions — Funmoto ADVentures" },
      { property: "og:description", content: "Six guided off-road motorcycle routes — Dalmatian islands, hinterland and the Velebit spine." },
      { property: "og:url", content: "/tours" },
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
      <section className="relative pt-40 pb-20 md:pt-48 md:pb-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <p className="label-eyebrow">Field directory</p>
          <h1 className="font-serif text-[clamp(3rem,9vw,8rem)] leading-[0.9] mt-3 max-w-5xl">
            The <em className="not-italic text-rust">expeditions.</em>
          </h1>
          <p className="mt-8 max-w-2xl text-lg text-muted-foreground">
            From a single day above Split to a full week along the Velebit spine.
            Every route is hand-built, group-small, and runs on weather, wine, and instinct as much as on a schedule.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 pb-32">
        <div className="grid md:grid-cols-2 gap-x-10 gap-y-20">
          {tours.map((t, i) => (
            <Link
              key={t.slug}
              to="/tours/$tourId"
              params={{ tourId: t.slug }}
              className={`group block ${i % 2 === 1 ? "md:mt-24" : ""}`}
            >
              <div className="relative overflow-hidden aspect-[4/5] bg-card">
                <img src={resolveAsset(t.image)} alt={t.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover cinematic-img transition-transform duration-[1200ms] group-hover:scale-[1.05]" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 right-4 flex justify-between font-mono text-[11px] uppercase tracking-widest text-bone/80">
                  <span>№ {t.no}</span>
                  <span>{t.difficulty}</span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-6 text-bone">
                  <p className="label-eyebrow text-bone/60">{t.region} · {t.duration}</p>
                  <h2 className="font-serif text-3xl md:text-4xl mt-2 leading-tight">{t.title}</h2>
                </div>
              </div>
              <div className="mt-5 flex items-start justify-between gap-6">
                <p className="font-serif italic text-foreground/80 max-w-md">"{t.tagline}"</p>
                <div className="text-right shrink-0">
                  <p className="font-serif text-2xl">{t.price}</p>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground mt-1">
                    {t.distance}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
