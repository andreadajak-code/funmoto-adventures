import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowRight, CalendarDays } from "lucide-react";
import brac from "@/assets/brac.jpg";
import tunnel from "@/assets/tunnel.jpg";
import mountain from "@/assets/mountain.jpg";
import ferry from "@/assets/ferry.jpg";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Journal — Funmoto ADVentures" },
      { name: "description", content: "Field notes, route reports and stories from the road." },
      { property: "og:title", content: "Journal — Funmoto ADVentures" },
      { property: "og:description", content: "Dispatches and route reports from Funmoto's Croatian motorcycle expeditions." },
      { property: "og:url", content: "/journal" },
    ],
    links: [{ rel: "canonical", href: "/journal" }],
  }),
  component: Journal,
});

const posts = [
  { date: "April · 2025", title: "Central America Motorcycle Trip", img: mountain, blurb: "Three months, two bikes, one continent. A logbook from far from home." },
  { date: "Nov · 2023", title: "Petrolettes — the women's rally", img: ferry, blurb: "We hosted Croatia's first women-only rally. Here's how it went." },
  { date: "Nov · 2023", title: "A ride through old town Vis", img: tunnel, blurb: "When the streets are wider than the buildings let on." },
  { date: "Nov · 2023", title: "Brač from the inside", img: brac, blurb: "The island most people only see from the ferry deck." },
];

function Journal() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="border-b border-border bg-card pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="container-x">
          <p className="eyebrow">Field journal</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            Notes <span className="text-brand">from the road.</span>
          </h1>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((p) => (
            <Link to="/journal" key={p.title} className="group card-surface">
              <div className="card-media aspect-[16/10]">
                <img src={p.img} alt={p.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                <span className="absolute left-4 top-4 chip chip-glass">
                  <CalendarDays className="h-3 w-3" />
                  {p.date}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-display text-2xl font-bold leading-tight transition-colors group-hover:text-brand md:text-3xl">
                  {p.title}
                </h2>
                <p className="mt-3 flex-1 text-muted-foreground">{p.blurb}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                  Read the dispatch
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
