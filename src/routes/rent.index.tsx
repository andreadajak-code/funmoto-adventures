import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { listBikesPublic } from "@/lib/public.functions";
import { RentalIntro, RentalExtras } from "@/components/site/RentalInfo";
import { resolveAsset } from "@/lib/asset-map";
import { ArrowRight, Bike, ShieldCheck, MapPin } from "lucide-react";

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

      <section className="border-b border-border bg-card pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="container-x">
          <p className="eyebrow">The escadrille</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            Pick a bike. <span className="text-brand">Book the days.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">
            Nine motorcycles in the garage. All serviced between every ride, all set up for Croatian
            dirt. Pick-up and drop-off in Split — or wherever your route ends, by arrangement.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand" />Serviced between every ride</span>
            <span className="inline-flex items-center gap-2"><Bike className="h-4 w-4 text-brand" />Dual-sport &amp; adventure</span>
            <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" />Pick-up &amp; drop-off in Split or delivered</span>
          </div>
        </div>
      </section>

      <RentalIntro />

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bikes.map((b) => (
            <Link key={b.slug} to="/rent/$bikeSlug" params={{ bikeSlug: b.slug }} className="group card-surface">
              <div className="card-media aspect-[4/3]">
                <img src={resolveAsset(b.image)} alt={b.name} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                <span className="absolute left-4 top-4 chip chip-glass">{b.no} · {b.category}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-2xl font-bold leading-tight transition-colors group-hover:text-brand">
                  {b.name}
                </h2>
                <p className="mt-2 flex-1 text-sm italic text-muted-foreground">{b.tagline}</p>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <span className="font-display text-2xl font-extrabold text-brand">€{b.pricePerDay}</span>
                    <span className="text-sm text-muted-foreground"> / day</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    Reserve
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <RentalExtras />

      <Footer />
    </div>
  );
}
