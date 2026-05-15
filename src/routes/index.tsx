import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ExpeditionMap } from "@/components/site/ExpeditionMap";
import { listToursPublic, getPageContentPublic } from "@/lib/public.functions";
import { resolveAsset } from "@/lib/asset-map";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import heroImg from "@/assets/hero-rider.jpg";
import tunnelImg from "@/assets/tunnel.jpg";
import andreaImg from "@/assets/andrea.jpg";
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
            {
              "@type": "WebSite",
              name: "Funmoto ADVentures",
              url: "/",
            },
          ],
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { tours, content } = Route.useLoaderData() as {
    tours: Array<{
      slug: string; no: string; title: string; region: string; tagline: string;
      duration: string; price: string; image: string;
    }>;
    content: Record<string, string>;
  };
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Header />
      <Hero content={content} />
      <Marquee />
      <section className="relative mx-auto max-w-[1400px] px-6 md:px-10 py-28 md:py-40">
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

const D = PAGE_DEFAULTS.home;
const c = (content: Record<string, string>, k: string) => content[k] || D[k] || "";

function Hero({ content }: { content: Record<string, string> }) {
  return (
    <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      <img
        src={heroImg}
        alt="Adventure motorcycle on a Croatian mountain dirt road"
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover cinematic-img"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-charcoal/30 via-charcoal/10 to-charcoal/85" />
      <div className="absolute inset-0 grain" />

      <div className="relative z-10 h-full mx-auto max-w-[1400px] px-6 md:px-10 flex flex-col">
        <div className="flex-1" />
        <div className="pb-16 md:pb-24">
          <div className="flex items-center gap-4 text-bone/80 mb-6">
            <span className="block w-10 h-px bg-bone/60" />
            <span className="font-mono text-[11px] uppercase tracking-[0.32em]">
              {c(content, "hero_kicker")}
            </span>
          </div>
          <h1 className="font-serif text-bone text-[clamp(3.2rem,9vw,9.5rem)] leading-[0.86] tracking-[-0.03em] reveal">
            {c(content, "hero_title_top")}
            <br />
            <span className="italic font-light">{c(content, "hero_title_bottom")}</span>
          </h1>
          <div className="mt-10 grid md:grid-cols-12 gap-8 items-end">
            <p className="md:col-span-5 text-bone/85 text-lg max-w-md reveal" style={{ animationDelay: "0.15s" }}>
              {c(content, "hero_intro")}
            </p>
            <div className="md:col-span-4 md:col-start-9 flex flex-col gap-3 reveal" style={{ animationDelay: "0.3s" }}>
              <Link
                to="/tours"
                className="group inline-flex items-center justify-between border border-bone/70 text-bone px-5 py-4 hover:bg-bone hover:text-charcoal transition-colors"
              >
                <span className="text-xs uppercase tracking-[0.25em]">{c(content, "hero_cta_primary")}</span>
                <span className="font-serif text-2xl group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <Link
                to="/about"
                className="text-bone/70 hover:text-rust text-sm underline underline-offset-4 decoration-bone/30 self-start"
              >
                {c(content, "hero_cta_secondary")}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-bone/60 font-mono text-[10px] uppercase tracking-[0.3em]">
        {c(content, "hero_scroll")}
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["dust", "ferry crossings", "limestone", "old bunkers", "olive groves", "switchbacks", "salt", "diesel", "wine", "gravel"];
  return (
    <div className="relative bg-charcoal text-bone overflow-hidden border-y border-bone/10">
      <div className="flex whitespace-nowrap gap-12 py-6 animate-[marquee_40s_linear_infinite] font-serif text-3xl md:text-5xl italic font-light">
        {[...words, ...words, ...words].map((w, i) => (
          <span key={i} className="flex items-center gap-12">
            {w}
            <span className="text-rust">✦</span>
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee { from {transform:translateX(0)} to {transform:translateX(-33.333%)} }`}</style>
    </div>
  );
}

function NotTourism({ content }: { content: Record<string, string> }) {
  return (
    <section className="relative bg-card">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 py-28 md:py-40 grid lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5 lg:sticky lg:top-28 self-start">
          <p className="label-eyebrow">{c(content, "manifesto_eyebrow")}</p>
          <h2 className="font-serif text-5xl md:text-7xl mt-4 leading-[0.95]">
            {c(content, "manifesto_title_top")}<br/>
            <em className="not-italic text-rust">{c(content, "manifesto_title_bottom")}</em>
          </h2>
          <p className="mt-6 text-muted-foreground max-w-md">
            {c(content, "manifesto_body")}
          </p>
        </div>

        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
          <figure className="relative aspect-[3/4] overflow-hidden bg-stone-warm group">
            <img src={tunnelImg} alt="Abandoned military tunnel on Vis island" loading="lazy" width={1080} height={1920}
                 className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105"/>
            <figcaption className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-charcoal/85 to-transparent text-bone">
              <p className="label-eyebrow text-rust">field note 01</p>
              <p className="font-serif text-2xl mt-1 leading-tight">Tunnels Tito left behind.</p>
            </figcaption>
          </figure>
          <figure className="relative aspect-[3/4] overflow-hidden bg-stone-warm sm:mt-16 group">
            <img src={konobaImg} alt="Local konoba lunch table" loading="lazy" width={1024} height={1024}
                 className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105"/>
            <figcaption className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-charcoal/85 to-transparent text-bone">
              <p className="label-eyebrow text-rust">field note 02</p>
              <p className="font-serif text-2xl mt-1 leading-tight">Lunch in a konoba with no menu.</p>
            </figcaption>
          </figure>
          <figure className="relative aspect-[3/4] overflow-hidden bg-stone-warm sm:-mt-8 group">
            <img src={mountainImg} alt="Velebit mountain road" loading="lazy" width={1920} height={1080}
                 className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105"/>
            <figcaption className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-charcoal/85 to-transparent text-bone">
              <p className="label-eyebrow text-rust">field note 03</p>
              <p className="font-serif text-2xl mt-1 leading-tight">Roads with no number on the map.</p>
            </figcaption>
          </figure>
          <figure className="relative aspect-[3/4] overflow-hidden bg-stone-warm sm:mt-8 group">
            <img src={ferryImg} alt="Ferry crossing at dawn" loading="lazy" width={1920} height={1080}
                 className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-1000 group-hover:scale-105"/>
            <figcaption className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-charcoal/85 to-transparent text-bone">
              <p className="label-eyebrow text-rust">field note 04</p>
              <p className="font-serif text-2xl mt-1 leading-tight">Ferries at first light.</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function SignatureTours({ tours, content }: { tours: Array<{
  slug: string; no: string; title: string; region: string; tagline: string;
  duration: string; price: string; image: string;
}>; content: Record<string, string> }) {
  return (
    <section className="relative bg-background py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12 md:mb-20">
          <div>
            <p className="label-eyebrow">{c(content, "signature_eyebrow")}</p>
            <h2 className="font-serif text-5xl md:text-7xl mt-3 leading-[0.95] max-w-2xl">
              {c(content, "signature_title_top")}<br/>
              <em className="not-italic text-rust">{c(content, "signature_title_mid")}</em> {c(content, "signature_title_end")}
            </h2>
          </div>
          <Link to="/tours" className="text-sm uppercase tracking-[0.22em] border-b border-foreground pb-1 hover:text-rust hover:border-rust">
            {c(content, "signature_cta")}
          </Link>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {tours.map((t) => (
            <li key={t.slug} className="group">
              <Link
                to="/tours/$tourId"
                params={{ tourId: t.slug }}
                className="grid grid-cols-12 items-center gap-6 py-8 md:py-10 px-2 md:px-4 hover:bg-card transition-colors"
              >
                <span className="col-span-2 md:col-span-1 font-mono text-xs text-muted-foreground">№ {t.no}</span>
                <div className="col-span-10 md:col-span-4">
                  <h3 className="font-serif text-2xl md:text-4xl leading-tight group-hover:text-rust transition-colors">
                    {t.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">{t.region}</p>
                </div>
                <p className="hidden md:block md:col-span-4 text-sm text-foreground/80 italic font-serif">
                  "{t.tagline}"
                </p>
                <span className="hidden md:block col-span-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {t.duration.split("·")[0]}
                </span>
                <div className="col-span-12 md:col-span-2 flex items-center justify-between md:justify-end gap-4">
                  <span className="font-serif text-2xl">{t.price}</span>
                  <span className="font-serif text-3xl text-foreground/40 group-hover:text-rust group-hover:translate-x-1 transition-all">
                    →
                  </span>
                </div>

                {/* hover image preview */}
                <div className="col-span-12 hidden lg:block overflow-hidden h-0 group-hover:h-72 transition-[height] duration-500">
                  <img src={resolveAsset(t.image)} alt="" className="w-full h-72 object-cover cinematic-img" loading="lazy" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Founder({ content }: { content: Record<string, string> }) {
  return (
    <section className="relative bg-charcoal text-bone overflow-hidden">
      <div className="absolute inset-0 topo-bg" />
      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10 py-28 md:py-40 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-6 relative">
          <img
            src={andreaImg}
            alt="Andrea, founder and lead guide of Funmoto ADVentures"
            loading="lazy"
            width={1200}
            height={1500}
            className="w-full aspect-[4/5] object-cover cinematic-img"
          />
          <div className="absolute -bottom-4 -right-4 bg-rust text-bone p-5 max-w-[260px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em]">Lead guide · founder</p>
            <p className="font-serif text-3xl mt-1 leading-tight">Andrea</p>
            <p className="text-xs mt-2 text-bone/85">15 years in the saddle. Born within sight of the Adriatic.</p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="label-eyebrow text-bone/60">{c(content, "founder_eyebrow")}</p>
          <h2 className="font-serif text-5xl md:text-7xl mt-3 leading-[0.95]">
            {c(content, "founder_title_l1")}<br/>
            <em className="not-italic text-rust">{c(content, "founder_title_l2")}</em><br/>
            {c(content, "founder_title_l3")}
          </h2>
          <p className="mt-8 text-bone/80 max-w-xl text-lg leading-relaxed">
            {c(content, "founder_body")}
          </p>
          <p className="mt-6 text-bone/65 max-w-xl">
            {c(content, "founder_quote")}
          </p>
          <Link to="/about" className="inline-flex items-center gap-3 mt-10 border-b border-bone/40 pb-1 hover:text-rust hover:border-rust">
            {c(content, "founder_cta")}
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
    <section className="relative bg-background py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="grid md:grid-cols-12 gap-6 items-end mb-14">
          <div className="md:col-span-6">
            <p className="label-eyebrow">{c(content, "feeling_eyebrow")}</p>
            <h2 className="font-serif text-5xl md:text-7xl mt-3 leading-[0.95]">
              {c(content, "feeling_title_l1")}<br/>
              <em className="not-italic text-rust">{c(content, "feeling_title_l2")}</em><br/>
              {c(content, "feeling_title_l3")}
            </h2>
          </div>
          <p className="md:col-span-5 md:col-start-8 text-muted-foreground">
            {c(content, "feeling_body")}
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-3 md:gap-4 auto-rows-auto">
          {tiles.map((t, i) => (
            <figure key={i} className={`relative overflow-hidden bg-card group ${t.span}`}>
              <img src={t.src} alt={t.label} loading="lazy" className="absolute inset-0 h-full w-full object-cover cinematic-img transition-transform duration-[1200ms] group-hover:scale-[1.04]" />
              <figcaption className="absolute bottom-3 left-3 px-2 py-1 bg-charcoal/70 text-bone font-mono text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                {t.label}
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
    <section className="relative h-[80vh] min-h-[520px] overflow-hidden">
      <img src={ferryImg} alt="" className="absolute inset-0 w-full h-full object-cover cinematic-img" loading="lazy" />
      <div className="absolute inset-0 bg-charcoal/65" />
      <div className="absolute inset-0 grain" />
      <div className="relative h-full mx-auto max-w-[1400px] px-6 md:px-10 flex flex-col justify-center text-bone">
        <p className="label-eyebrow text-bone/60">{c(content, "cta_eyebrow")}</p>
        <h2 className="font-serif text-[clamp(3rem,8vw,8rem)] leading-[0.9] mt-4 max-w-5xl">
          {c(content, "cta_title_top")}<br/>
          <em className="not-italic text-rust">{c(content, "cta_title_bottom")}</em>
        </h2>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            to="/tours"
            className="inline-flex items-center gap-3 bg-bone text-charcoal px-7 py-4 text-sm uppercase tracking-[0.22em] hover:bg-rust hover:text-bone transition-colors"
          >
            {c(content, "cta_primary_label")}
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-3 border border-bone/60 text-bone px-7 py-4 text-sm uppercase tracking-[0.22em] hover:bg-bone hover:text-charcoal transition-colors"
          >
            {c(content, "cta_secondary_label")}
          </Link>
        </div>
      </div>
    </section>
  );
}
