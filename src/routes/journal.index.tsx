import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowRight, CalendarDays } from "lucide-react";
import { journalPosts } from "@/data/journal";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

export const Route = createFileRoute("/journal/")({
  head: () => ({
    meta: [
      { title: "B/Vlog — Funmoto ADVentures" },
      { name: "description", content: "Travelogues, route reports and stories from Croatia's roads, islands and mountains." },
      { property: "og:title", content: "B/Vlog — Funmoto ADVentures" },
      { property: "og:description", content: "Travelogues and route reports from Funmoto's Croatian motorcycle expeditions." },
      { property: "og:url", content: "/journal" },
    ],
    links: [{ rel: "canonical", href: "/journal" }],
  }),
  component: Journal,
});

function Journal() {
  const [featured, ...rest] = journalPosts;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="border-b border-border bg-card pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="container-x">
          <p className="eyebrow">Blog &amp; Vlog</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            Notes <span className="text-brand">from the road.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Travelogues, route reports and stories from Croatia's coast, islands and mountains — straight from the saddle.
          </p>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        {/* Featured post */}
        <Link
          to="/journal/$slug"
          params={{ slug: featured.slug }}
          className="group card-surface mb-10 grid overflow-hidden md:grid-cols-2"
        >
          <div className="card-media aspect-[16/10] md:aspect-auto md:h-full">
            <img src={featured.cover} alt={featured.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
            <span className="absolute left-4 top-4 chip chip-glass">
              <CalendarDays className="h-3 w-3" />
              {fmtDate(featured.date)}
            </span>
          </div>
          <div className="flex flex-1 flex-col justify-center p-7 md:p-10">
            <span className="eyebrow text-brand">Latest</span>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight transition-colors group-hover:text-brand md:text-4xl">
              {featured.title}
            </h2>
            <p className="mt-4 text-muted-foreground line-clamp-4">{featured.excerpt}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
              Read the story
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <Link to="/journal/$slug" params={{ slug: p.slug }} key={p.slug} className="group card-surface">
              <div className="card-media aspect-[16/10]">
                <img src={p.cover} alt={p.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                <span className="absolute left-4 top-4 chip chip-glass">
                  <CalendarDays className="h-3 w-3" />
                  {fmtDate(p.date)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-display text-xl font-bold leading-tight transition-colors group-hover:text-brand md:text-2xl">
                  {p.title}
                </h2>
                <p className="mt-3 flex-1 text-muted-foreground line-clamp-3">{p.excerpt}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                  Read the story
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
