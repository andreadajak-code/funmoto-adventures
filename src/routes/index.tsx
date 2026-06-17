import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ExpeditionMap } from "@/components/site/ExpeditionMap";
import { listToursPublic, getPageContentPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import {
  ArrowRight,
  ArrowUpRight,
  Mountain,
  Users,
  CalendarDays,
  Compass,
  MapPin,
  Clock,
  Quote,
  ChevronDown,
} from "lucide-react";
import heroImg from "@/assets/hero-rider.jpg";
import tunnelImg from "@/assets/tunnel.jpg";
import hoodieDesignAsset from "@/assets/hoodie-design.png.asset.json";
const hoodieDesignImg = hoodieDesignAsset.url;
import ferryImg from "@/assets/ferry.jpg";
import konobaImg from "@/assets/konoba.jpg";
import stillImg from "@/assets/stilllife.jpg";
import mountainImg from "@/assets/mountain.jpg";
import bracImg from "@/assets/brac.jpg";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [tours, page] = await Promise.all([
      listToursPublic(),
      getPageContentPublic({ data: { slug: "home" } }),
    ]);
    return { tours, content: page.content };
  },
  head: () => ({
    meta: [
      { title: "Funmoto ADVentures — Croatia beyond the asphalt" },
      { name: "description", content: "Off-road motorcycle expeditions through Croatia's islands, mountains and forgotten roads. Guided from Split." },
      { property: "og:title", content: "Funmoto ADVentures — Croatia beyond the asphalt" },
      { property: "og:description", content: "Off-road motorcycle expeditions through Croatia's islands, mountains and forgotten roads. Guided from Split." },
      { property: "og:url", content: "/" },
      { property: "og:image", content: heroImg },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "Funmoto ADVentures",
              url: "/",
              email: "hello@funmoto-adventures.com",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Put Sv. Lovre 3",
                postalCode: "21000",
                addressLocality: "Split",
                addressCountry: "HR",
              },
            },
            { "@type": "WebSite", name: "Funmoto ADVentures", url: "/" },
          ],
        }),
      },
    ],
  }),
  component: Index,
});

type TourCard = {
  slug: string; no: string; title: string; region: string; tagline: string;
  duration: string; difficulty?: string; distance?: string; price: string; image: string;
};

const D = PAGE_DEFAULTS.home;
const c = (content: Record<string, string>, k: string) => content[k] || D[k] || "";
const stripArrow = (s: string) => s.replace(/\s*[→›»]+\s*$/u, "").trim();

function Index() {
  const { tours, content } = Route.useLoaderData() as {
    tours: TourCard[];
    content: Record<string, string>;
  };
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Header overlay />
      <Hero content={content} />
      <Marquee />
      <section className="container-x py-20 md:py-28">
        <ExpeditionMap />
      </section>
      <NotTourism content={content} />
      <SignatureTours tours={tours} content={content} />
      <Founder content={content} />
      <Feeling content={content} />
      <CTA content={content} />
      <Footer />
    </div>
  );
}

function Hero({ content }: { content: Record<string, string> }) {
  const stats = [
    { icon: Mountain, value: "47", label: "Routes mapped" },
    { icon: Users, value: "2–6", label: "Riders per group" },
    { icon: CalendarDays, value: "8 yrs", label: "On the road" },
    { icon: Compass, value: "100%", label: "Off the asphalt" },
  ];
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <img
        src={heroImg}
        alt="Adventure motorcycle on a Croatian mountain dirt road"
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover cinematic-img"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal/85 via-charcoal/55 to-brand/45" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-transparent to-charcoal/30" />

      <div className="container-x relative z-10 flex flex-1 flex-col pt-28">
        <div className="flex flex-1 flex-col justify-center pb-10">
          <p className="eyebrow text-white/80">{c(content, "hero_kicker")}</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,6.5rem)] font-extrabold leading-[0.95] tracking-tight text-white text-balance">
            {c(content, "hero_title_top")}{" "}
            <span className="text-brand">{c(content, "hero_title_bottom")}</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/85 text-pretty">
            {c(content, "hero_intro")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/tours" className="btn btn-primary btn-lg">
              {stripArrow(c(content, "hero_cta_primary"))}
              <ArrowRight />
            </Link>
            <Link to="/about" className="btn btn-ghost-light btn-lg">
              {stripArrow(c(content, "hero_cta_secondary"))}
              <ArrowUpRight />
            </Link>
          </div>
        </div>

        {/* Glass stat tiles */}
        <div className="grid grid-cols-2 gap-3 pb-10 md:grid-cols-4 md:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="glass-tile p-4 md:p-5">
              <s.icon className="h-5 w-5 text-brand" />
              <div className="mt-3 font-display text-3xl font-extrabold text-white md:text-4xl">{s.value}</div>
              <div className="mt-1 text-sm font-medium text-white/75">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-white/60">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">{stripArrow(c(content, "hero_scroll"))}</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["dust", "ferry crossings", "limestone", "old bunkers", "olive groves", "switchbacks", "salt", "diesel", "wine", "gravel"];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-charcoal py-5 text-bone">
      <div className="flex animate-[marquee_38s_linear_infinite] gap-10 whitespace-nowrap font-display text-2xl font-bold uppercase tracking-tight md:text-3xl">
        {[...words, ...words, ...words].map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            {w}
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee { from {transform:translateX(0)} to {transform:translateX(-33.333%)} }`}</style>
    </div>
  );
}

function NotTourism({ content }: { content: Record<string, string> }) {
  const notes = [
    { img: tunnelImg, tag: "Field note 01", caption: "Tunnels Tito left behind." },
    { img: konobaImg, tag: "Field note 02", caption: "Lunch in a konoba with no menu." },
    { img: mountainImg, tag: "Field note 03", caption: "Roads with no number on the map." },
    { img: ferryImg, tag: "Field note 04", caption: "Ferries at first light." },
  ];
  return (
    <section className="bg-card">
      <div className="container-x grid gap-12 py-24 md:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{c(content, "manifesto_eyebrow")}</p>
          <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
            {c(content, "manifesto_title_top")}{" "}
            <span className="text-brand">{c(content, "manifesto_title_bottom")}</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            {c(content, "manifesto_body")}
          </p>
          <Link to="/about" className="btn btn-outline mt-8">
            Meet the crew
            <ArrowRight />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {notes.map((n, i) => (
            <figure
              key={n.tag}
              className={`group relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-warm ${
                i % 2 === 1 ? "sm:mt-12" : ""
              }`}
            >
              <img
                src={n.img}
                alt={n.caption}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/10 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-5 text-bone">
                <span className="chip chip-red">{n.tag}</span>
                <p className="mt-2 font-display text-xl font-bold leading-tight">{n.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function SignatureTours({ tours, content }: { tours: TourCard[]; content: Record<string, string> }) {
  return (
    <section className="bg-background py-24 md:py-32">
      <div className="container-x">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{c(content, "signature_eyebrow")}</p>
            <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
              {c(content, "signature_title_top")}{" "}
              <span className="text-brand">{c(content, "signature_title_mid")}</span>{" "}
              {c(content, "signature_title_end")}
            </h2>
          </div>
          <Link to="/tours" className="btn btn-outline">
            {stripArrow(c(content, "signature_cta"))}
            <ArrowRight />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tours.map((t) => (
            <Link key={t.slug} to="/tours/$tourId" params={{ tourId: t.slug }} className="group card-surface">
              <div className="card-media aspect-[4/3]">
                <img src={resolveAsset(t.image)} alt={t.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                  <span className="chip chip-glass">№ {t.no}</span>
                  {t.difficulty && <span className="chip chip-red">{t.difficulty}</span>}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-brand" />
                  {t.region}
                  <span className="text-border">·</span>
                  <Clock className="h-3.5 w-3.5 text-brand" />
                  {t.duration.split("·")[0].trim()}
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold leading-tight transition-colors group-hover:text-brand">
                  {t.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm italic text-muted-foreground">"{t.tagline}"</p>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <span className="text-xs text-muted-foreground">from </span>
                    <span className="font-display text-xl font-extrabold text-foreground">{t.price}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    View expedition
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Founder({ content }: { content: Record<string, string> }) {
  return (
    <section className="relative overflow-hidden bg-charcoal text-bone">
      <div className="absolute inset-0 topo-bg" />
      <div className="container-x relative grid items-center gap-12 py-24 md:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="relative lg:col-span-6">
          <img
            src={andreaImg}
            alt="Andrea, founder and lead guide of Funmoto ADVentures"
            loading="lazy"
            width={1200}
            height={1500}
            className="aspect-[4/5] w-full rounded-3xl object-cover cinematic-img"
          />
          <div className="absolute -bottom-5 -right-3 max-w-[260px] rounded-2xl bg-brand p-5 text-white shadow-xl md:-right-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80">Lead guide · founder</p>
            <p className="mt-1 font-display text-2xl font-extrabold leading-tight">Andrea</p>
            <p className="mt-2 text-xs text-white/85">15 years in the saddle. Born within sight of the Adriatic.</p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="eyebrow">{c(content, "founder_eyebrow")}</p>
          <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
            {c(content, "founder_title_l1")}{" "}
            <span className="text-brand">{c(content, "founder_title_l2")}</span>{" "}
            {c(content, "founder_title_l3")}
          </h2>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-bone/80">
            {c(content, "founder_body")}
          </p>
          <blockquote className="mt-7 flex gap-3 border-l-2 border-brand pl-5">
            <Quote className="h-6 w-6 flex-none text-brand" />
            <p className="font-serif text-xl italic text-bone/90">{c(content, "founder_quote")}</p>
          </blockquote>
          <Link to="/about" className="btn btn-light mt-9">
            {stripArrow(c(content, "founder_cta"))}
            <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Feeling({ content }: { content: Record<string, string> }) {
  const tiles = [
    { src: stillImg, label: "Helmet, map, espresso", span: "md:col-span-5 md:row-span-2 aspect-[4/5]" },
    { src: bracImg, label: "Brač · stone walls", span: "md:col-span-7 aspect-[16/9]" },
    { src: konobaImg, label: "Konoba — afternoon", span: "md:col-span-3 aspect-square" },
    { src: ferryImg, label: "Channel crossing · 06:14", span: "md:col-span-4 aspect-square" },
    { src: mountainImg, label: "Velebit pass", span: "md:col-span-5 md:row-span-2 aspect-[4/5]" },
    { src: tunnelImg, label: "Tunnel mouth · Vis", span: "md:col-span-3 aspect-square" },
    { src: heroImg, label: "Climb out of Split", span: "md:col-span-4 aspect-square" },
  ];
  return (
    <section className="bg-card py-24 md:py-32">
      <div className="container-x">
        <div className="mb-14 grid items-end gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow">{c(content, "feeling_eyebrow")}</p>
            <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
              {c(content, "feeling_title_l1")}{" "}
              <span className="text-brand">{c(content, "feeling_title_l2")}</span>{" "}
              {c(content, "feeling_title_l3")}
            </h2>
          </div>
          <p className="text-lg text-muted-foreground md:col-span-5">{c(content, "feeling_body")}</p>
        </div>

        <div className="grid auto-rows-auto gap-4 md:grid-cols-12">
          {tiles.map((t, i) => (
            <figure key={i} className={`group relative overflow-hidden rounded-2xl bg-background ${t.span}`}>
              <img
                src={t.src}
                alt={t.label}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-[1200ms] group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <figcaption className="absolute bottom-3 left-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="chip chip-glass">{t.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA({ content }: { content: Record<string, string> }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand to-brand-dark py-24 text-white md:py-32">
      <div className="absolute inset-0 topo-bg opacity-[0.08]" />
      <div className="container-x relative text-center">
        <p className="eyebrow eyebrow-plain justify-center !text-white/80">{c(content, "cta_eyebrow")}</p>
        <h2 className="mx-auto mt-5 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] text-balance">
          {c(content, "cta_title_top")}{" "}
          <span className="text-charcoal">{c(content, "cta_title_bottom")}</span>
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to="/tours" className="btn btn-light btn-lg">
            {stripArrow(c(content, "cta_primary_label"))}
            <ArrowRight />
          </Link>
          <Link to="/contact" className="btn btn-ghost-light btn-lg">
            {stripArrow(c(content, "cta_secondary_label"))}
            <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
