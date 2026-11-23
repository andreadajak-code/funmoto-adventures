import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { FaqEntry } from "@/data/faq";
import { parseFaqEntries } from "@/lib/page-content-validation";


export const Route = createFileRoute("/faq")({
  head: ({ matches }) => applyPageHead("faq", ({
    meta: [
      { title: "FAQ — Funmoto ADVentures" },
      { name: "description", content: "Frequently asked questions about motorcycle rental, tours, and bookings with Funmoto ADVentures in Split, Croatia." },
      { property: "og:title", content: "FAQ — Funmoto ADVentures" },
      { property: "og:description", content: "Answers to common questions about renting motorcycles, joining expeditions, and booking your Croatian adventure." },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
  }), matches),
  component: Faq,
});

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
              <p key={i} className="whitespace-pre-line">{b.x}</p>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

function Faq() {
  const pageText = usePageText("faq");
  const SECTIONS = [0, 1, 2].map((index) => ({ title: pageText(`faq_category_${index}_title`), items: parseFaqEntries(pageText(`faq_category_${index}_items`)) }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[55vh] min-h-[420px] overflow-hidden">
        <img
          src={pageText("hero_image_1")}
          alt=""
          className="absolute inset-0 h-full w-full object-cover cinematic-img hero-img-enter"
        />
        <div className="absolute inset-0 bg-charcoal/65" />
        <div className="relative flex h-full flex-col justify-end pb-12 md:pb-16">
          <div className="container-x">
            <p className="eyebrow text-bone/80">{pageText("hero_eyebrow")}</p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance text-bone">
              {pageText("hero_title")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-bone/80">
              {pageText("hero_intro")}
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
              <p className="eyebrow">{pageText("nav_eyebrow")}</p>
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
                <p className="font-display text-lg font-bold">{pageText("page_copy_text_1")}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {pageText("page_copy_text_2")}</p>
                <Link to="/contact" className="btn btn-primary mt-5 w-full text-sm">
                  {pageText("page_copy_text_3")}<ArrowRight />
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
                <p className="mt-2 text-sm text-muted-foreground">{section.items.length} {pageText("page_copy_text_4")}</p>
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
          <p className="eyebrow justify-center">{pageText("cta_eyebrow")}</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-tight md:text-5xl">
            {pageText("cta_title")}
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/tours" className="btn btn-primary btn-lg">
              {pageText("closing_invitation_text_1")}<ArrowRight />
            </Link>
            <Link to="/rent" className="btn btn-outline btn-lg">
              {pageText("closing_invitation_text_2")}</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
