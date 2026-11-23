import { applyPageHead } from "@/lib/page-head";
import { youtubeEmbedUrl } from "@/lib/page-content-validation";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ExpeditionMap } from "@/components/site/ExpeditionMap";
import { MovingPhotoGallery } from "@/components/site/MovingPhotoGallery";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { listToursPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";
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


export const Route = createFileRoute("/")({
  loader: async () => {
    return { tours: await listToursPublic() };
  },
  head: ({ matches }) => applyPageHead("home", ({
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
  }), matches),
  component: Index,
});

type TourCard = {
  slug: string; no: string; title: string; region: string; tagline: string;
  duration: string; difficulty?: string; distance?: string; price: string; image: string;
};

const stripArrow = (s: string) => s.replace(/\s*[→›»]+\s*$/u, "").trim();

function Index() {
  const { tours } = Route.useLoaderData() as {
    tours: TourCard[];
  };
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Header overlay />
      <Hero />
      <Marquee />
      <section className="container-x py-20 md:py-28">
        <ExpeditionMap />
      </section>
      <UpcomingExpeditions />
      <SignatureTours tours={tours} />
      <AboutIntro />
      <Feeling />
      <Reviews />
      <CTA />
      <Footer />
    </div>
  );
}

function Hero() {
  const pageText = usePageText("home");
  const stats = [
    { icon: Compass, label: pageText("Hero_3370"), description: pageText("Hero_3418") },
    { icon: Users, label: pageText("Hero_3561"), description: pageText("Hero_3608") },
    { icon: Mountain, label: pageText("Hero_3719"), description: pageText("Hero_3769") },
    { icon: CalendarDays, label: pageText("Hero_3909"), description: pageText("Hero_3959") },
  ];
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <img
        src={pageText("hero_image_1")}
        alt={pageText("hero_text_1")}
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover cinematic-img"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal/85 via-charcoal/55 to-brand/45" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-transparent to-charcoal/30" />

      <div className="container-x relative z-10 flex flex-1 flex-col pt-28">
        <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] content-center gap-x-5 pb-10 sm:gap-x-8 lg:gap-x-12">
          <div className="contents">
          <p className="eyebrow col-span-2 min-w-0 text-white/80">{pageText("hero_kicker")}</p>
          <h1 className="col-start-1 row-start-2 mt-5 min-w-0 max-w-4xl font-display text-[clamp(2.8rem,8vw,6.5rem)] font-extrabold leading-[0.95] tracking-tight text-white text-balance">
            {pageText("hero_title_top")}{" "}
            <span className="text-brand">{pageText("hero_title_bottom")}</span>
          </h1>
          <p className="col-span-2 mt-7 max-w-xl text-lg leading-relaxed text-white/85 text-pretty lg:col-span-1">
            {pageText("hero_intro")}
          </p>
          <div className="col-span-2 mt-9 flex flex-wrap items-center gap-4 lg:col-span-1 lg:col-start-1">
            <Link to="/tours" className="btn btn-primary btn-lg">
              {stripArrow(pageText("hero_cta_primary"))}
              <ArrowRight />
            </Link>
            <Link to="/about" className="btn btn-ghost-light btn-lg">
              {stripArrow(pageText("hero_cta_secondary"))}
              <ArrowUpRight />
            </Link>
          </div>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                size="icon"
                aria-label={pageText("hero_text_2")}
                title={pageText("hero_text_3")}
                className="hero-play-button relative col-start-2 row-start-2 mt-5 h-16 w-16 shrink-0 self-center justify-self-end border-2 border-bone/80 bg-brand text-primary-foreground shadow-hero-play transition-transform hover:scale-105 hover:bg-brand-dark sm:h-20 sm:w-20 lg:h-28 lg:w-28 [&_svg]:size-8 lg:[&_svg]:size-10 motion-reduce:transform-none"
              >
                <Play className="fill-current" />
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100%-2rem)] max-w-5xl gap-0 overflow-hidden border-border bg-charcoal p-0 pt-12 text-bone [&>button]:text-bone" aria-describedby={undefined}>
              <DialogTitle className="sr-only">{pageText("hero_text_4")}</DialogTitle>
              <iframe
                src={youtubeEmbedUrl(pageText("hero_link_1"))}
                title={pageText("hero_text_5")}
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
        <span className="max-w-full font-mono text-[10px] uppercase tracking-[0.3em]">{stripArrow(pageText("hero_scroll"))}</span>
        <ChevronDown className="h-4 w-4 shrink-0 animate-bounce motion-reduce:animate-none" />
      </div>
    </section>
  );
}

function Marquee() {
  const pageText = usePageText("home");
  const words = [pageText("Moving_text_8404"), pageText("Moving_text_8411"), pageText("Moving_text_8430"), pageText("Moving_text_8443"), pageText("Moving_text_8458"), pageText("Moving_text_8474"), pageText("Moving_text_8489"), pageText("Moving_text_8497"), pageText("Moving_text_8507"), pageText("Moving_text_8515"), pageText("Moving_text_8525"), pageText("Moving_text_8545"), pageText("Moving_text_8563"), pageText("Moving_text_8590"), pageText("Moving_text_8605"), pageText("Moving_text_8621"), pageText("Moving_text_8638"), pageText("Moving_text_8649"), pageText("Moving_text_8670"), pageText("Moving_text_8684"), pageText("Moving_text_8697"), pageText("Moving_text_8717"), pageText("Moving_text_8729"), pageText("Moving_text_8740"), pageText("Moving_text_8753"), pageText("Moving_text_8771")];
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

function UpcomingExpeditions() {
  const pageText = usePageText("home");
  return (
    <section className="border-y border-border bg-card py-16 md:py-20">
      <div className="container-x">
        <p className="eyebrow">{pageText("03_coming_next_text_1")}</p>
        <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl">{pageText("upcoming_title")}</h2>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {[pageText("upcoming_tour_1"), pageText("upcoming_tour_2")].map((title, i) => (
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

function SignatureTours({ tours }: { tours: TourCard[] }) {
  const pageText = usePageText("home");
  return (
    <section className="bg-background py-24 md:py-32">
      <div className="container-x">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{pageText("signature_eyebrow")}</p>
            <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
              {pageText("signature_title_top")}{" "}
              <span className="text-brand">{pageText("signature_title_mid")}</span>{" "}
              {pageText("signature_title_end")}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              <span className="font-semibold">{pageText("manifesto_title_bottom")}</span>{" "}
              {pageText("manifesto_body")}
            </p>
          </div>
          <Link to="/tours" className="btn btn-outline">
            {stripArrow(pageText("signature_cta"))}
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
                    <span className="text-xs text-muted-foreground">{pageText("expeditions_text_1")}</span>
                    <span className="font-display text-xl font-extrabold text-foreground">{t.price}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                    {pageText("expeditions_text_2")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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

function Feeling() {
  const pageText = usePageText("home");
  return (
    <section className="bg-card py-24 md:py-32">
      <div className="container-x">
        <div className="mb-14 grid items-end gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow">{pageText("feeling_eyebrow")}</p>
            <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
              {pageText("feeling_title_l1")}{" "}
              <span className="text-brand">{pageText("feeling_title_l2")}</span>
            </h2>
          </div>
          <p className="text-lg text-muted-foreground md:col-span-5">{pageText("feeling_body")}</p>
        </div>

      </div>
      <MovingPhotoGallery />
    </section>
  );
}

function CTA() {
  const pageText = usePageText("home");
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand to-brand-dark py-24 text-white md:py-32">
      <div className="absolute inset-0 topo-bg opacity-[0.08]" />
      <div className="container-x relative text-center">
        <p className="eyebrow eyebrow-plain justify-center !text-white/80">{pageText("cta_eyebrow")}</p>
        <h2 className="mx-auto mt-5 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] text-balance">
          {pageText("cta_title_top")}{" "}
          <span className="text-charcoal">{pageText("cta_title_bottom")}</span>
        </h2>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to="/tours" className="btn btn-light btn-lg">
            {stripArrow(pageText("cta_primary_label"))}
            <ArrowRight />
          </Link>
          <Link to="/contact" className="btn btn-ghost-light btn-lg">
            {stripArrow(pageText("cta_secondary_label"))}
            <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

function AboutIntro() {
  const pageText = usePageText("home");
  return (
    <section className="container-x py-20 md:py-28">
      <div className="max-w-3xl">
        <p className="eyebrow">{pageText("05_what_we_do_text_1")}</p>
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-5xl">
          {pageText("05_what_we_do_text_2")}<span className="text-brand">{pageText("05_what_we_do_text_3")}</span>
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {pageText("05_what_we_do_text_4")}</p>
      </div>
    </section>
  );
}



function Reviews() {
  const pageText = usePageText("home");
  const REVIEWS = [
  [pageText("Rider_reviews_16522"), pageText("Rider_reviews_16539"), pageText("Rider_reviews_16549")],
  [pageText("Rider_reviews_16818"), "", pageText("Rider_reviews_16834")],
  [pageText("Rider_reviews_17064"), "", pageText("Rider_reviews_17076")],
  [pageText("Rider_reviews_17331"), "", pageText("Rider_reviews_17344")],
  [pageText("Rider_reviews_17554"), "", pageText("Rider_reviews_17567")],
];

  return (
    <section className="bg-muted/40 py-20 md:py-28">
      <div className="container-x">
        <p className="eyebrow">{pageText("07_riders_say_text_1")}</p>
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-5xl">
          {pageText("07_riders_say_text_2")}<span className="text-brand">{pageText("07_riders_say_text_3")}</span>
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
