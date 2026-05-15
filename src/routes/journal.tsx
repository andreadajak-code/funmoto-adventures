import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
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
      <section className="pt-40 pb-16 mx-auto max-w-[1400px] px-6 md:px-10">
        <p className="label-eyebrow">Field journal</p>
        <h1 className="font-serif text-[clamp(3rem,8vw,7rem)] leading-[0.9] mt-3 max-w-4xl">
          Notes <em className="not-italic text-rust">from the road.</em>
        </h1>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 pb-32 grid md:grid-cols-2 gap-x-10 gap-y-20">
        {posts.map((p, i) => (
          <Link to="/journal" key={p.title} className={`group block ${i % 2 === 1 ? "md:mt-20" : ""}`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-card">
              <img src={p.img} alt={p.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105" />
            </div>
            <p className="label-eyebrow mt-5">{p.date}</p>
            <h2 className="font-serif text-3xl md:text-4xl mt-2 leading-tight group-hover:text-rust transition-colors">{p.title}</h2>
            <p className="mt-3 text-muted-foreground max-w-md">{p.blurb}</p>
          </Link>
        ))}
      </section>

      <Footer />
    </div>
  );
}
