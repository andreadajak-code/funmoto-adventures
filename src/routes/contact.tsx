import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useState } from "react";
import { getPageContentPublic } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";

export const Route = createFileRoute("/contact")({
  loader: () => getPageContentPublic({ data: { slug: "contact" } }),
  head: () => ({
    meta: [
      { title: "Contact — Funmoto ADVentures" },
      { name: "description", content: "Reach Andrea and the Funmoto crew. Custom expeditions, group bookings, questions." },
      { property: "og:title", content: "Contact — Funmoto ADVentures" },
      { property: "og:description", content: "Email Andrea to plan a custom Croatian motorcycle expedition or ask about group bookings." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Funmoto ADVentures",
          email: "hello@funmoto-adventures.com",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Put Sv. Lovre 3",
            postalCode: "21000",
            addressLocality: "Split",
            addressCountry: "HR",
          },
          areaServed: "Croatia",
          url: "/contact",
        }),
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const { content } = Route.useLoaderData() as { content: Record<string, string> };
  const D = PAGE_DEFAULTS.contact;
  const c = (k: string, fallback?: string) => content[k] || D[k] || fallback || "";
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-40 pb-24 mx-auto max-w-[1400px] px-6 md:px-10 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-6">
          <p className="label-eyebrow">{c("hero_eyebrow", "Get in touch")}</p>
          <h1 className="font-serif text-[clamp(3rem,8vw,7rem)] leading-[0.9] mt-3">
            {content.hero_title_top ? content.hero_title_top : "Tell us when,"}{" "}
            <em className="not-italic text-rust">
              {c("hero_title_bottom", "we'll find the road.")}
            </em>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-md">
            {c("hero_intro", "Email is best. Andrea answers personally — usually within 24 hours, occasionally from a mountain pass with poor signal.")}
          </p>

          <div className="mt-12 space-y-6 text-sm">
            <div>
              <p className="label-eyebrow">Email</p>
              <a href={`mailto:${c("email", "hello@funmoto-adventures.com")}`} className="font-serif text-2xl mt-2 block hover:text-rust">{c("email", "hello@funmoto-adventures.com")}</a>
            </div>
            <div>
              <p className="label-eyebrow">Base</p>
              <p className="font-serif text-2xl mt-2">{c("address", "Put Sv. Lovre 3, 21000 Split, Croatia")}</p>
            </div>
            <div>
              <p className="label-eyebrow">Season</p>
              <p className="font-serif text-2xl mt-2">{c("season", "March → November")}</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          className="lg:col-span-6 bg-card p-8 md:p-10 border border-border"
        >
          {sent ? (
            <div className="py-20 text-center">
              <p className="label-eyebrow text-rust">Sent</p>
              <h3 className="font-serif text-3xl mt-3">We'll get back to you.</h3>
              <p className="mt-4 text-muted-foreground">Usually within a day. Sometimes sooner.</p>
            </div>
          ) : (
            <>
              <p className="label-eyebrow">Field request</p>
              <h2 className="font-serif text-3xl mt-2 mb-8">Plan a ride.</h2>

              {[
                { l: "Name", t: "text", n: "name" },
                { l: "Email", t: "email", n: "email" },
                { l: "Approx. dates", t: "text", n: "dates" },
              ].map((f) => (
                <label key={f.n} className="block mb-6">
                  <span className="label-eyebrow">{f.l}</span>
                  <input required type={f.t} name={f.n} className="mt-2 block w-full bg-transparent border-0 border-b border-foreground/40 focus:border-rust outline-none py-2 font-serif text-lg" />
                </label>
              ))}

              <label className="block mb-8">
                <span className="label-eyebrow">What kind of ride?</span>
                <textarea required rows={4} name="message" className="mt-2 block w-full bg-transparent border-0 border-b border-foreground/40 focus:border-rust outline-none py-2 font-serif text-lg resize-none" />
              </label>

              <button className="w-full bg-charcoal text-bone py-4 text-xs uppercase tracking-[0.25em] hover:bg-rust transition-colors">
                Send →
              </button>
            </>
          )}
        </form>
      </section>
      <Footer />
    </div>
  );
}
