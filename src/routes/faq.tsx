import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getPageContentPublic } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import { ArrowRight, ChevronDown, HelpCircle } from "lucide-react";
import { useState } from "react";
import { FAQ_CATEGORIES, type FaqEntry } from "@/data/faq";
import heroImg from "@/assets/hero-rider.jpg";

export const Route = createFileRoute("/faq")({
  loader: () => getPageContentPublic({ data: { slug: "faq" } }),
  head: () => ({
    meta: [
      { title: "FAQ — Funmoto ADVentures" },
      { name: "description", content: "Frequently asked questions about motorcycle rental, tours, and bookings with Funmoto ADVentures in Split, Croatia." },
      { property: "og:title", content: "FAQ — Funmoto ADVentures" },
      { property: "og:description", content: "Answers to common questions about renting motorcycles, joining expeditions, and booking your Croatian adventure." },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
  }),
  component: Faq,
});

const SECTIONS = FAQ_CATEGORIES;
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function AccordionItem({ q, a }: FaqEntry) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-6 text-left transition-colors hover:text-brand"
      >
        <h3 className="font-display text-lg font-bold leading-snug pr-4">{q}</h3>
        <ChevronDown
          className={`shrink-0 text-muted-foreground transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          size={20}
        />
      </button>
      <div className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 space-y-3 pb-6 leading-relaxed text-muted-foreground">
          {a.map((b, i) =>
            b.t === "ul" ? (
              <ul key={i} className="list-disc space-y-2 pl-5 marker:text-brand">
                {b.i.map((li, j) => <li key={j}>{li}</li>)}
              </ul>
            ) : (
              <p key={i}>{b.x}</p>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

function Faq() {
  const { content } = Route.useLoaderData() as { content: Record<string, string> };
  const D = PAGE_DEFAULTS.faq ?? {};
  const c = (k: string, fallback?: string) => content[k] || D[k] || fallback || "";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[55vh] min-h-[420px] overflow-hidden">
        <img
          src={heroImg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover cinematic-img hero-img-enter"
        />
        <div className="absolute inset-0 bg-charcoal/65" />
        <div className="relative flex h-full flex-col justify-end pb-12 md:pb-16">
          <div className="container-x">
            <p className="eyebrow text-bone/80">{c("hero_eyebrow", "Help centre")}</p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance text-bone">
              {c("hero_title", "Frequently Asked Questions")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-bone/80">
              {c(
                "hero_intro",
                "Everything you need to know before renting a motorcycle or joining an expedition with us in Croatia."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ grid */}
      <section className="container-x py-16 md:py-24">
        <div className="grid gap-16 lg:grid-cols-12">
          {/* Sticky sidebar */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow">{c("nav_eyebrow", "On this page")}</p>
              <nav className="mt-6 space-y-1">
                {SECTIONS.map((s) => (
                  <a
                    key={s.title}
                    href={`#${slug(s.title)}`}
                    className="block py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-brand"
                  >
                    {s.title}
                  </a>
                ))}
              </nav>
              <div className="mt-8 rounded-2xl border border-border bg-card p-6">
                <p className="font-display text-lg font-bold">Still have questions?</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Andrea answers emails personally — usually within 24 hours.
                </p>
                <Link to="/contact" className="btn btn-primary mt-5 w-full text-sm">
                  Contact us
                  <ArrowRight />
                </Link>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-16 lg:col-span-8">
            {SECTIONS.map((section) => (
              <div
                key={section.title}
                id={slug(section.title)}
              >
                <h2 className="font-display text-2xl font-extrabold md:text-3xl">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">{section.items.length} questions</p>
                <div className="mt-6">
                  {section.items.map((item, idx) => (
                    <AccordionItem key={idx} {...item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-border bg-card py-16 md:py-20">
        <div className="container-x text-center">
          <p className="eyebrow justify-center">{c("cta_eyebrow", "Ready to ride")}</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-tight md:text-5xl">
            {c("cta_title", "The road is waiting. So are we.")}
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/tours" className="btn btn-primary btn-lg">
              See expeditions
              <ArrowRight />
            </Link>
            <Link to="/rent" className="btn btn-outline btn-lg">
              Rent a bike
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
