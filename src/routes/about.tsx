import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getPageContentPublic } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import { ArrowRight, Quote, Users, Bike, Utensils, CloudSun } from "lucide-react";
import andrea from "@/assets/andrea.jpg";
import still from "@/assets/stilllife.jpg";
import mountain from "@/assets/mountain.jpg";

export const Route = createFileRoute("/about")({
  loader: () => getPageContentPublic({ data: { slug: "about" } }),
  head: () => ({
    meta: [
      { title: "The Crew — Funmoto ADVentures" },
      { name: "description", content: "Andrea and the small Funmoto crew. Guides, mechanics, storytellers — based in Split, Croatia." },
      { property: "og:title", content: "The Crew — Funmoto ADVentures" },
      { property: "og:description", content: "Meet Andrea, founder and lead guide, and the small Funmoto crew running motorcycle expeditions out of Split." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

const FEATURES: Array<[typeof Users, string, string]> = [
  [Users, "Small groups", "Two to six riders. Always."],
  [Bike, "Real bikes", "Honda CRF 250/300, Yamaha Ténéré 700. Maintained in-house."],
  [Utensils, "Real food", "We don't book restaurants. We know families."],
  [CloudSun, "Real flexibility", "If the weather turns, the route turns with it."],
];

function About() {
  const { content } = Route.useLoaderData() as { content: Record<string, string> };
  const D = PAGE_DEFAULTS.about;
  const c = (k: string, fallback?: string) => content[k] || D[k] || fallback || "";
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="border-b border-border bg-card pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">{c("hero_eyebrow", "The crew")}</p>
            <h1 className="mt-5 font-display text-[clamp(2.8rem,8vw,6rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
              {content.hero_title ? (
                content.hero_title
              ) : (
                <>Founded in a <span className="text-brand">Split garage,</span> 2023.</>
              )}
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground lg:col-span-5 lg:mt-auto">
            {c("hero_intro", "Funmoto is small on purpose. A founder, a couple of trusted guides, a workshop full of well-loved dual-sport bikes, and a stack of paper maps marked in pencil.")}
          </p>
        </div>
      </section>

      <section className="container-x grid items-start gap-12 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <img src={andrea} alt="Andrea, founder of Funmoto ADVentures, in her Split workshop" loading="lazy" className="w-full rounded-3xl object-contain cinematic-img" />
        </div>
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <p className="eyebrow">{c("founder_name", "Andrea")} · {c("founder_role", "founder & lead guide")}</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">
            {c("founder_headline", "She rode the country and mapped it through every scenery.")}
          </h2>
          <div className="mt-8 space-y-5 leading-relaxed text-foreground/85">
            {content.founder_bio ? (
              content.founder_bio.split(/\n{2,}/).map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))
            ) : (
              <>
                <p>Andrea grew up looking at the Adriatic from the wrong side of the cliff. She got her motorcycle licence as soon as she got into high school… and hasn't stopped ever since. Funmoto came later — the inevitable result of a decade of friends asking <em>"can you take us where you took us last time?"</em></p>
                <p>She is, depending on the day: a guide, a mechanic, a translator, a historian of half-forgotten Yugoslav-era roads, and the woman who decides when it's time to stop and have lunch.</p>
              </>
            )}
            <blockquote className="flex gap-3 border-l-2 border-brand pl-5">
              <Quote className="h-6 w-6 flex-none text-brand" />
              <p className="whitespace-pre-line font-serif text-xl italic text-foreground">
                {c("founder_quote", '"I don\'t want to be the biggest tour company in Croatia. I want to be the one you tell your friends about, quietly."')}
              </p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-charcoal py-20 text-bone md:py-24">
        <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "20+", v: "years on the road" },
            { k: "5", v: "continents on the bike" },
            { k: "500+", v: "riders guided" },
            { k: "1000 km+", v: "of international routes" },
          ].map((s) => (
            <div key={s.k}>
              <p className="font-display text-6xl font-extrabold leading-none text-brand xl:text-7xl">{s.k}</p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bone/60">{s.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What you'll find */}
      <section className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img src={still} alt="Helmet, map, espresso" loading="lazy" className="w-full rounded-3xl object-cover cinematic-img aspect-square" />
        </div>
        <div className="lg:col-span-7">
          <p className="eyebrow">What you'll find on the trip</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] md:text-5xl">
            No clipboards. <span className="text-brand">No microphones.</span>
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {FEATURES.map(([Icon, k, v]) => (
              <div key={k} className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-brand/40">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{k}</h3>
                <p className="mt-1.5 text-muted-foreground">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <img src={mountain} alt="" className="absolute inset-0 h-full w-full object-cover cinematic-img" />
        <div className="absolute inset-0 bg-charcoal/70" />
        <div className="relative flex h-full items-center justify-center px-6 text-center text-bone">
          <div>
            <p className="eyebrow eyebrow-plain justify-center">{c("cta_eyebrow", "Come ride")}</p>
            <h2 className="mx-auto mt-4 max-w-3xl font-display text-5xl font-extrabold leading-tight md:text-7xl">
              The crew is <span className="text-brand">small.</span><br />The routes are endless.
            </h2>
            <Link to="/tours" className="btn btn-light btn-lg mt-9">
              {c("cta_label", "See the expeditions").replace(/\s*[→›»]+\s*$/u, "")}
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
