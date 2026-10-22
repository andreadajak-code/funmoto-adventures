import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getPageContentPublic } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import { Quote, Youtube } from "lucide-react";
import andrea from "@/assets/andrea.jpg";
import duje from "@/assets/about-duje.jpg";
import sunset from "@/assets/about-sunset.jpg";
import heroImg from "@/assets/hero-rider.jpg";

export const Route = createFileRoute("/about")({
  loader: () => getPageContentPublic({ data: { slug: "about" } }),
  head: () => ({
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
  }),
  component: About,
});

type Guide = { role: string; name: string; tagline?: string; img?: string; alt?: string; bio: string[]; youtube?: string };

const GUIDES: Guide[] = [
  {
    role: "Your guide",
    name: "Andrea Dajak",
    img: andrea,
    alt: "Andrea Dajak, Funmoto guide",
    bio: [
      "The starter of Funmoto ADVentures motorcycle tours and rental. The mother of rovers. The idea and the energy of Funmoto rides.",
      "Adventure seeker and venturess. Long life motorcycle rider and an off-road enthusiast. Life lover and knowledge messenger.",
      "Ideas of taking people around on motorcycles showing the highlights and highgrounds of Croatia came as sparkles while riding around and exploring on her motorcycle. A passion, a hobby, now turned into a mission to share some good time on two wheels.",
      "With a lot of dust behind her rear tyre, her riding portfolio comprises several rallies, motorcycle trips over the Balkans, South America and Western Africa and organizations of Petrolettes rally – women’s ride across Croatia.",
    ],
  },
  {
    role: "Assistant guide",
    name: "Duje Laštre",
    tagline: "Mr. Know-It-All",
    img: duje,
    alt: "Duje Laštre, Funmoto assistant guide",
    bio: [
      "A true sprited local of Split with 400 000 kms and plus in his back and a few broken bones and motorcycles in his portfolio.",
      "There is no issue he won’t an opinion about or a question he won’t have an answer to. Just test him! Packed with so much knowledge and experience on road, finally he fell in love with the offroad and that’s when things were clear – we got an off-road addict!",
      "He is wired up and a true adrenaline junkie so be ready to have some awesome time!",
      "He is also known as ST MOTO and runs his YouTube canal with motorcycle reviews and tips so check his work:",
    ],
    youtube: "https://www.youtube.com/channel/UCwUT9MfaBYB4E4zQdhHK-oQ",
  },
  {
    role: "Renting process guide",
    name: "Nada Dajak",
    bio: [
      "Nada is your renting process guide. For now. In the future we have plans for her being our tour guide but she doesn’t know it yet!",
      "She is the keykeeper, the rider of all on two wheels, the coolest mom ever!",
      "She knows her ways… As all of us here!",
    ],
  },
];

function About() {
  const { content } = Route.useLoaderData() as { content: Record<string, string> };
  const D = PAGE_DEFAULTS.about;
  const c = (k: string) => content[k] || D[k] || "";
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="relative isolate overflow-hidden border-b border-border bg-foreground pt-32 pb-16 md:pt-40 md:pb-20">
        <img
          src={heroImg}
          alt="rider on a dualsport motorcycle on a Croatian gravel road"
          loading="eager"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/90 via-foreground/65 to-foreground/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">{c("hero_eyebrow")}</p>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance text-background">
              Who is your <span className="text-brand">Funmoto guide?</span>
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-background/80 lg:col-span-5 lg:mt-auto">
            {c("hero_intro")}
          </p>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Quote className="h-10 w-10 text-brand" />
          <div className="mt-6 space-y-6 font-serif text-xl italic leading-relaxed text-foreground/90 md:text-2xl">
            {c("founder_story").split(/\n{2,}/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">— Andrea Dajak</p>
        </div>
      </section>

      <section className="border-t border-border bg-card py-16 md:py-24">
        <div className="container-x">
          <p className="eyebrow">The crew</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-6xl">
            Your <span className="text-brand">guides</span>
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
                      <Youtube /> Youtube
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative">
        <img src={sunset} alt="woman on a dualsport motorcycle at sunset" loading="lazy" className="h-[50vh] min-h-[320px] w-full object-cover cinematic-img" />
      </section>

      <Footer />
    </div>
  );
}
