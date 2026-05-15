import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { listBikesPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";

export const Route = createFileRoute("/rent/")({
  loader: () => listBikesPublic(),
  head: () => ({
    meta: [
      { title: "Motorcycle rental — Funmoto ADVentures" },
      { name: "description", content: "Rent a Honda CRF or Yamaha Ténéré 700 in Split, Croatia. Dual-sport and adventure bikes built for the Dalmatian dirt." },
      { property: "og:title", content: "Motorcycle rental — Funmoto ADVentures" },
      { property: "og:description", content: "Honda CRF 250L, 300L, 300 Rally and Yamaha Ténéré 700 rentals from our Split garage." },
      { property: "og:url", content: "/rent" },
    ],
    links: [{ rel: "canonical", href: "/rent" }],
  }),
  component: RentPage,
});

function RentPage() {
  const bikes = Route.useLoaderData() as Array<{
    slug: string; no: string; name: string; category: string;
    pricePerDay: number; image: string; tagline: string;
  }>;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-40 pb-12 mx-auto max-w-[1400px] px-6 md:px-10">
        <p className="label-eyebrow">04 · The escadrille</p>
        <h1 className="font-serif text-[clamp(3rem,8vw,7rem)] leading-[0.9] mt-3 max-w-5xl">
          Pick a bike. <em className="not-italic text-rust">Book the days.</em>
        </h1>
        <p className="mt-8 max-w-2xl text-lg text-muted-foreground">
          Four machines in the garage. All serviced between every ride, all set up for Croatian
          dirt. Pick-up and drop-off in Split — or wherever your route ends, by arrangement.
        </p>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 pb-32 grid md:grid-cols-2 gap-x-10 gap-y-20">
        {bikes.map((b, i) => (
          <Link
            key={b.slug}
            to="/rent/$bikeSlug"
            params={{ bikeSlug: b.slug }}
            className={`group block ${i % 2 === 1 ? "md:mt-20" : ""}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-card">
              <img
                src={resolveAsset(b.image)}
                alt={b.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute top-4 left-4 font-mono text-[10px] uppercase tracking-widest text-bone bg-charcoal/70 px-2 py-1 backdrop-blur-sm">
                {b.no} · {b.category}
              </div>
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-3xl md:text-4xl leading-tight group-hover:text-rust transition-colors">
                {b.name}
              </h2>
              <span className="font-mono text-sm text-rust whitespace-nowrap">
                €{b.pricePerDay} <span className="text-muted-foreground">/ day</span>
              </span>
            </div>
            <p className="mt-3 text-muted-foreground max-w-md italic">{b.tagline}</p>
          </Link>
        ))}
      </section>

      <Footer />
    </div>
  );
}