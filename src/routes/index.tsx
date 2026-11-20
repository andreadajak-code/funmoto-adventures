import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ExpeditionMap } from "@/components/site/ExpeditionMap";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@/components/ui/dialog";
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
  ChevronDown,
  Play,
} from "lucide-react";
import heroImg from "@/assets/hero-rider.jpg";
import tunnelImg from "@/assets/tunnel.jpg";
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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
              email: "info@funmoto-adventures.com",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Dubrovačka 26",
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
      <UpcomingExpeditions content={content} />
      <SignatureTours tours={tours} content={content} />
      <AboutIntro />
      <Feeling content={content} />
      <Reviews />
      <CTA content={content} />
      <Footer />
    </div>
  );
}

function Hero({ content }: { content: Record<string, string> }) {
  const stats = [
    { icon: Compass, label: "Another way to discover Croatia", description: "Guided sightseeing adventure tours. On-road and off-road. Beginner, mid-level and advanced off-road experience." },
    { icon: Users, label: "Adventure motorcycles for rent", description: "The motorcycle base in Croatia to rent dual-sport and adventure motorcycles." },
    { icon: Mountain, label: "Tailor-made and self-guided tours", description: "Want to venture but not sure where to go? Riding your own motorcycle? We'll tailor the route for you!" },
    { icon: CalendarDays, label: "Beginner off-road training course", description: "private and semi-private training course through one day or multi days riding experience" },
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
        <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] content-center gap-x-5 pb-10 sm:gap-x-8 lg:gap-x-12">
          <div className="contents">
          <p className="eyebrow col-span-2 min-w-0 text-white/80">{c(content, "hero_kicker")}</p>
          <h1 className="col-start-1 row-start-2 mt-5 min-w-0 max-w-4xl font-display text-[clamp(2.8rem,8vw,6.5rem)] font-extrabold leading-[0.95] tracking-tight text-white text-balance">
            {c(content, "hero_title_top")}{" "}
            <span className="text-brand">{c(content, "hero_title_bottom")}</span>
          </h1>
          <p className="col-span-2 mt-7 max-w-xl text-lg leading-relaxed text-white/85 text-pretty lg:col-span-1">
            {c(content, "hero_intro")}
          </p>
          <div className="col-span-2 mt-9 flex flex-wrap items-center gap-4 lg:col-span-1 lg:col-start-1">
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
          <Dialog>
            <DialogTrigger asChild>
              <Button
                size="icon"
                aria-label="Play Funmoto video"
                title="Play Funmoto video"
                className="hero-play-button relative col-start-2 row-start-2 mt-5 h-16 w-16 shrink-0 self-center justify-self-end border-2 border-bone/80 bg-brand text-primary-foreground shadow-hero-play transition-transform hover:scale-105 hover:bg-brand-dark sm:h-20 sm:w-20 lg:h-28 lg:w-28 [&_svg]:size-8 lg:[&_svg]:size-10 motion-reduce:transform-none"
              >
                <Play className="fill-current" />
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100%-2rem)] max-w-5xl gap-0 overflow-hidden border-border bg-charcoal p-0 pt-12 text-bone [&>button]:text-bone" aria-describedby={undefined}>
              <DialogTitle className="sr-only">Funmoto ADVentures video</DialogTitle>
              <a href="https://www.youtube.com/watch?v=Jko8DeMH1Ws" target="_blank" rel="noopener noreferrer" className="absolute left-4 top-4 text-xs text-bone/80 underline underline-offset-4">Watch on YouTube</a>
              <iframe
                src="https://www.youtube-nocookie.com/embed/Jko8DeMH1Ws?autoplay=1&rel=0&playsinline=1"
                title="Funmoto ADVentures video"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="aspect-video w-full border-0"
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Glass stat tiles */}
        <div className="grid grid-cols-2 gap-2 pb-8 sm:gap-3 md:grid-cols-4 md:gap-4 md:pb-10">
          {stats.map((s) => (
            <div key={s.label} className="glass-tile min-w-0 p-3 md:p-5">
              <s.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand md:h-5 md:w-5" />
              <h2 className="mt-3 font-display text-sm font-bold leading-snug text-bone md:text-lg">{s.label}</h2>
              <p className="mt-2 text-xs leading-relaxed text-bone/80 md:text-sm">{s.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 hidden shrink-0 flex-col items-center gap-1 px-5 pb-4 text-center text-bone/60 sm:flex">
        <span className="max-w-full font-mono text-[10px] uppercase tracking-[0.3em]">{stripArrow(c(content, "hero_scroll"))}</span>
        <ChevronDown className="h-4 w-4 shrink-0 animate-bounce motion-reduce:animate-none" />
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["dust", "ferry crossings", "limestone", "old bunkers", "olive groves", "switchbacks", "salt", "diesel", "wine", "gravel", "offroad training", "beginner tours", "medium level offroading", "gear rental", "scenic roads", "seaside rides", "camping", "sightseeing rides", "viewpoints", "campfires", "military bunkers", "swimming", "islands", "mountains", "rocky terrains", "local gastronomy"];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-charcoal py-5 text-bone">
      <div className="flex w-max animate-[marquee_65s_linear_infinite] gap-10 whitespace-nowrap font-display text-2xl font-bold uppercase md:text-3xl motion-reduce:animate-none">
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

function UpcomingExpeditions({ content }: { content: Record<string, string> }) {
  return (
    <section className="border-y border-border bg-card py-16 md:py-20">
      <div className="container-x">
        <p className="eyebrow">03 · Coming next</p>
        <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl">{c(content, "upcoming_title")}</h2>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {[c(content, "upcoming_tour_1"), c(content, "upcoming_tour_2")].map((title, i) => (
            <li key={title} className="flex items-start gap-4 py-6 md:gap-6">
              <span className="pt-1 font-mono text-xs text-brand">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-xl font-bold leading-snug md:text-2xl">{title}</h3>
            </li>
          ))}
        </ul>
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
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              <span className="font-semibold">{c(content, "manifesto_title_bottom")}</span>{" "}
              {c(content, "manifesto_body")}
            </p>
          </div>
          <Link to="/tours" className="btn btn-outline">
            {stripArrow(c(content, "signature_cta"))}
            <ArrowRight />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tours.map((t) => (
            <Link key={t.slug} to="/tours/$tourId" params={{ tourId: t.slug }} className="group card-surface">
              <div className="card-media aspect-[16/9]">
                <img src={resolveAsset(t.image)} alt={t.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                <div className="absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-3">
                  <span className="chip chip-glass">№ {t.no}</span>
                  {t.difficulty && <span className="chip chip-red">{t.difficulty}</span>}
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-brand" />
                  {t.region}
                  <span className="text-border">·</span>
                  <Clock className="h-3.5 w-3.5 text-brand" />
                  {t.duration.split("·")[0].trim()}
                </div>
                <h3 className="mt-2 font-display text-xl font-bold leading-tight transition-colors group-hover:text-brand">
                  {t.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm italic text-muted-foreground">"{t.tagline}"</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div>
                    <span className="text-xs text-muted-foreground">from </span>
                    <span className="font-display text-xl font-extrabold text-foreground">{t.price}</span>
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
              <span className="text-brand">{c(content, "feeling_title_l2")}</span>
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

function AboutIntro() {
  return (
    <section className="container-x py-20 md:py-28">
      <div className="max-w-3xl">
        <p className="eyebrow">05 · What we do</p>
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-5xl">
          All in one, and the goal is <span className="text-brand">fun.</span>
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          Funmoto ADVentures is a dualsport and adventure motorcycle rental base in Croatia. On-road and off-road tours starting from Split take you around Croatia, its islands and mountains, as well as the surrounding countries — road twists and dirt trails, heritage sites and natural beauty, local gastronomy and atmosphere.
        </p>
      </div>
    </section>
  );
}

const REVIEWS = [
  ["Elke & Andreas", "Vienna", "Andrea informed us in advance about the course of the tour and responded to our wishes. She also has a great historical knowledge of her country. The motorcycles are in top condition. We took unforgettable impressions from our tour and will definitely be back."],
  ["Margareta", "", "Andrea is a great tour guide — a cheerful personality while always showing the highest level of professionalism. There are no two same tours with her — always taking you to new locations, making it as diverse as possible."],
  ["Karla", "", "My first ride with Andrea was 6 months into my motorcycle licence. She gave me the confidence I was missing and the experience of riding different types of roads. Even if you are not an experienced rider, she will give you amazing memories. 10/10"],
  ["Domina", "", "Amazing tour with a friendly guide. Two days on Vis gave us the opportunity to see places that are usually hard to reach. Bikes are easy to ride even for beginners and fun for experienced riders. 10/10"],
  ["Branka", "", "Andrea is a unique person, real biker and adventure travel lover. Wherever she takes you, it will be fun and unforgettable. Pleasant, kind and amusing!"],
];

function Reviews() {
  return (
    <section className="bg-muted/40 py-20 md:py-28">
      <div className="container-x">
        <p className="eyebrow">07 · Riders say</p>
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-5xl">
          Funmoto ADVentures <span className="text-brand">reviews.</span>
        </h2>
        <div className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none]">
          {REVIEWS.map(([n, w, t]) => (
            <figure key={n} className="w-[85%] shrink-0 snap-start rounded-2xl border border-border bg-card p-7 sm:w-[420px]">
              <div className="text-brand">★★★★★</div>
              <blockquote className="mt-4 leading-relaxed text-foreground/85">“{t}”</blockquote>
              <figcaption className="mt-6 font-display font-bold">{n}{w && <span className="font-normal text-muted-foreground"> · {w}</span>}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
