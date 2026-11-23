import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Quote, Youtube } from "lucide-react";





export const Route = createFileRoute("/about")({
  head: ({ matches }) => applyPageHead("about", ({
    meta: [
      { title: "Your Guides — Funmoto ADVentures" },
      { name: "description", content: "Who is your Funmoto guide? Meet Andrea Dajak, Duje Laštre and Nada Dajak — the people behind Funmoto ADVentures in Split, Croatia." },
      { property: "og:title", content: "Your Guides — Funmoto ADVentures" },
      { property: "og:description", content: "Meet Andrea, Duje and Nada — the Funmoto ADVentures motorcycle tour and rental crew from Split." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }), matches),
  component: About,
});

type Guide = { role: string; name: string; tagline?: string; img?: string; alt?: string; bio: string[]; youtube?: string };



function About() {
  const pageText = usePageText("about");
  const GUIDES: Guide[] = [
  {
    role: pageText("Crew_profiles_1334"),
    name: pageText("Crew_profiles_1358"),
    img: pageText("Crew_profiles_image_1374"),
    alt: pageText("Crew_profiles_1400"),
    bio: [
      pageText("Crew_profiles_1442"),
      pageText("Crew_profiles_1578"),
      pageText("Crew_profiles_1710"),
      pageText("Crew_profiles_1969"),
    ],
  },
  {
    role: pageText("Crew_profiles_2231"),
    name: pageText("Crew_profiles_2260"),
    tagline: pageText("Crew_profiles_2288"),
    img: pageText("Crew_profiles_image_2307"),
    alt: pageText("Crew_profiles_2331"),
    bio: [
      pageText("Crew_profiles_2382"),
      pageText("Crew_profiles_2516"),
      pageText("Crew_profiles_2784"),
      pageText("Crew_profiles_2876"),
    ],
    youtube: pageText("Crew_profiles_3012"),
  },
  {
    role: pageText("Crew_profiles_3091"),
    name: pageText("Crew_profiles_3126"),
    bio: [
      pageText("Crew_profiles_3151"),
      pageText("Crew_profiles_3291"),
      pageText("Crew_profiles_3376"),
    ],
  },
];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="relative isolate overflow-hidden border-b border-border bg-foreground pt-32 pb-16 md:pt-40 md:pb-20">
        <img
          src={pageText("hero_image_1")}
          alt={pageText("hero_text_1")}
          loading="eager"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/90 via-foreground/65 to-foreground/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">{pageText("hero_eyebrow")}</p>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance text-background">
              {pageText("hero_text_2")}<span className="text-brand">{pageText("hero_text_3")}</span>
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-background/80 lg:col-span-5 lg:mt-auto">
            {pageText("hero_intro")}
          </p>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Quote className="h-10 w-10 text-brand" />
          <div className="mt-6 space-y-6 font-serif text-xl italic leading-relaxed text-foreground/90 md:text-2xl">
            {pageText("founder_story").split(/\n{2,}/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{pageText("page_copy_text_1")}</p>
        </div>
      </section>

      <section className="border-t border-border bg-card py-16 md:py-24">
        <div className="container-x">
          <p className="eyebrow">{pageText("the_crew_text_1")}</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-6xl">
            {pageText("the_crew_text_2")}<span className="text-brand">{pageText("the_crew_text_3")}</span>
          </h2>
          <div className="mt-12 space-y-16 md:space-y-24">
            {GUIDES.map((g, i) => (
              <article key={g.name} className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
                {g.img && (
                  <div className={`lg:col-span-6 ${i % 2 ? "lg:order-2" : ""}`}>
                    <img src={g.img} alt={g.alt} loading="lazy" className="w-full rounded-3xl object-contain cinematic-img" />
                  </div>
                )}
                <div className={g.img ? "lg:col-span-6" : "lg:col-span-8 lg:col-start-3 rounded-3xl border border-border bg-background p-6 md:p-10"}>
                  <p className="eyebrow">{g.role}</p>
                  <h3 className="mt-3 font-display text-3xl font-extrabold uppercase md:text-5xl">{g.name}</h3>
                  {g.tagline && <p className="mt-2 font-serif text-xl italic text-brand">{g.tagline}</p>}
                  <div className="mt-6 space-y-4 leading-relaxed text-foreground/85">
                    {g.bio.map((p, j) => <p key={j}>{p}</p>)}
                  </div>
                  {g.youtube && (
                    <a href={g.youtube} target="_blank" rel="noreferrer" className="btn btn-primary mt-6">
                      <Youtube /> {pageText("the_crew_text_4")}</a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative">
        <img src={pageText("page_copy_image_1")} alt={pageText("page_copy_text_2")} loading="lazy" className="h-[50vh] min-h-[320px] w-full object-cover cinematic-img" />
      </section>

      <Footer />
    </div>
  );
}
