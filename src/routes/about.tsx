import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getPageContentPublic } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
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

function About() {
  const { content } = Route.useLoaderData() as { content: Record<string, string> };
  const D = PAGE_DEFAULTS.about;
  const c = (k: string, fallback?: string) => content[k] || D[k] || fallback || "";
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-40 pb-16 mx-auto max-w-[1400px] px-6 md:px-10 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <p className="label-eyebrow">{c("hero_eyebrow", "The crew")}</p>
          <h1 className="font-serif text-[clamp(3rem,8vw,8rem)] leading-[0.9] mt-3">
            {content.hero_title ? (
              content.hero_title
            ) : (
              <>Founded in a <em className="not-italic text-rust">Split garage,</em> 2017.</>
            )}
          </h1>
        </div>
        <p className="lg:col-span-5 lg:mt-auto text-lg text-muted-foreground max-w-md">
          {c("hero_intro", "Funmoto is small on purpose. A founder, a couple of trusted guides, a workshop full of well-loved dual-sport bikes, and a stack of paper maps marked in pencil.")}
        </p>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 py-16 grid lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7">
          <img src={andrea} alt="Andrea, founder of Funmoto ADVentures, in her Split workshop" loading="lazy" className="w-full aspect-[4/5] object-cover cinematic-img" />
        </div>
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <p className="label-eyebrow">{c("founder_name", "Andrea")} · {c("founder_role", "founder & lead guide")}</p>
          <h2 className="font-serif text-5xl mt-3 leading-tight">{c("founder_headline", "She rode the country before she mapped it.")}</h2>
          <div className="mt-8 space-y-5 text-foreground/85 leading-relaxed">
            {content.founder_bio ? (
              content.founder_bio.split(/\n{2,}/).map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))
            ) : (
              <>
                <p>Andrea grew up looking at the Adriatic from the wrong side of the cliff. She got her motorcycle license the year she got her university degree. Funmoto came later — the inevitable result of a decade of friends asking <em>"can you take us where you took us last time?"</em></p>
                <p>She is, depending on the day: a guide, a mechanic, a translator, a historian of half-forgotten Yugoslav-era roads, and the woman who decides when it's time to stop and have lunch.</p>
              </>
            )}
            <p className="font-serif italic text-xl text-foreground whitespace-pre-line">
              {c("founder_quote", '"I don\'t want to be the biggest tour company in Croatia. I want to be the one you tell your friends about, quietly."')}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-charcoal text-bone py-24 md:py-32 mt-16">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 grid md:grid-cols-3 gap-10">
          {[
            { k: "8", v: "years on the road" },
            { k: "1 200+", v: "riders guided" },
            { k: "47", v: "routes — and counting" },
          ].map((s) => (
            <div key={s.k}>
              <p className="font-serif text-7xl text-rust">{s.k}</p>
              <p className="label-eyebrow text-bone/60 mt-3">{s.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 md:px-10 py-24 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <img src={still} alt="Helmet, map, espresso" loading="lazy" className="w-full aspect-square object-cover cinematic-img" />
        </div>
        <div className="lg:col-span-7">
          <p className="label-eyebrow">What you'll find on the trip</p>
          <h2 className="font-serif text-5xl md:text-6xl mt-3 leading-[0.95]">No clipboards. <em className="not-italic text-rust">No microphones.</em></h2>
          <ul className="mt-10 space-y-6 border-t border-border">
            {[
              ["Small groups", "Two to six riders. Always."],
              ["Real bikes", "Honda CRF 250/300, Yamaha Ténéré 700. Maintained in-house."],
              ["Real food", "We don't book restaurants. We know families."],
              ["Real flexibility", "If the weather turns, the route turns with it."],
            ].map(([k, v]) => (
              <li key={k} className="grid grid-cols-12 gap-4 border-b border-border pb-6 pt-4">
                <span className="col-span-4 md:col-span-3 font-mono text-xs uppercase tracking-widest text-rust pt-1">{k}</span>
                <p className="col-span-8 md:col-span-9 text-lg">{v}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <img src={mountain} alt="" className="absolute inset-0 w-full h-full object-cover cinematic-img" />
        <div className="absolute inset-0 bg-charcoal/65" />
        <div className="relative h-full flex items-center justify-center text-center text-bone px-6">
          <div>
            <p className="label-eyebrow text-bone/60">Come ride</p>
            <h2 className="font-serif text-5xl md:text-7xl mt-3 max-w-3xl mx-auto leading-tight">
              The crew is <em className="not-italic text-rust">small.</em><br/>The country is enormous.
            </h2>
            <Link to="/tours" className="inline-flex mt-8 items-center gap-2 bg-bone text-charcoal px-7 py-4 text-xs uppercase tracking-[0.22em] hover:bg-rust hover:text-bone transition-colors">
              See the expeditions →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
