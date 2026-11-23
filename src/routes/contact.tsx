import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute } from "@tanstack/react-router";
import contactHero from "@/assets/contact-hero.png.asset.json";
import { Facebook, Instagram, Youtube, Coffee, Luggage, ShowerHead, Beer } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { submitContactForm } from "@/lib/public.functions";
import { useSiteSettings } from "@/lib/use-site-settings";
import { whatsappUrl } from "@/lib/site-settings";
import { ArrowRight, Mail, MapPin, CalendarDays, CheckCircle2, Loader2, Phone } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: ({ matches }) => applyPageHead("contact", ({
    meta: [
      { title: "Contact — Funmoto ADVentures" },
      { name: "description", content: "Reach Andrea and the Funmoto crew. Custom expeditions, group bookings, questions." },
      { property: "og:title", content: "Contact — Funmoto ADVentures" },
      { property: "og:description", content: "Email Andrea to plan a custom Croatian motorcycle expedition or ask about group bookings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: contactHero.url },
      { name: "twitter:image", content: contactHero.url },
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
          email: "info@funmoto-adventures.com",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Dubrovačka 26",
            postalCode: "21000",
            addressLocality: "Split",
            addressCountry: "HR",
          },
          areaServed: "Croatia",
          url: "/contact",
        }),
      },
    ],
  }), matches),
  component: Contact,
});

function Contact() {
  const pageText = usePageText("contact");
  const settings = useSiteSettings();
  const address = `${settings.address}, ${pageText("postal_code")} ${settings.city}, ${settings.country}`;
  const whatsapp = whatsappUrl(settings.contact_whatsapp);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const send = useServerFn(submitContactForm);

  const details: Array<[typeof Mail, string, string, string?]> = [
    [Mail, pageText("Contact_details___form_2551"), settings.contact_email, `mailto:${settings.contact_email}`],
    [Phone, pageText("Contact_details___form_2633"), settings.contact_phone, whatsapp],
    [MapPin, pageText("Contact_details___form_2701"), address],
    [CalendarDays, pageText("Contact_details___form_2738"), pageText("season")],
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="relative isolate overflow-hidden bg-foreground pt-32 pb-16 text-background md:pt-44 md:pb-28">
        <img src={pageText("hero_image_1")} alt={pageText("hero_text_1")} className="absolute inset-0 -z-20 h-full w-full object-cover object-[40%_30%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/80 via-foreground/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-foreground/60 to-transparent" />
        <div className="container-x">
          <p className="eyebrow">{pageText("hero_eyebrow")}</p>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.6rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            {pageText("hero_title_top")}{" "}
            <span className="text-brand">{pageText("hero_title_bottom")}</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-background/80">
            {pageText("hero_intro")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact-form" className="btn btn-primary">{pageText("hero_text_2")}<ArrowRight /></a>
            <a href={whatsapp} className="btn border border-background/40 text-background hover:bg-background/10">{pageText("hero_text_3")}</a>
          </div>
        </div>
      </section>
      <section className="border-t border-border bg-card/40">
        <div className="container-x grid gap-10 py-16 md:py-24 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <p className="eyebrow">{pageText("office_location_text_1")}</p>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">{pageText("office_location_text_2")}</h2>
            <p className="mt-5 text-lg font-semibold">{pageText("office_location_text_3")}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">{pageText("office_location_text_4")}</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {([
                [Coffee, pageText("Office_location_5204")],
                [Beer, pageText("Office_location_5277")],
                [Luggage, pageText("Office_location_5361")],
                [ShowerHead, pageText("Office_location_5457")],
              ] as const).map(([I, t]) => (
                <li key={t} className="flex gap-3 rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed">
                  <I className="h-5 w-5 flex-none text-brand" />{t}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-display text-xl font-bold leading-snug">{pageText("office_location_text_5")}</p>
          </div>
          <div className="min-w-0 lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-border">
              <iframe title={`Funmoto ADVentures office — ${address}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`} className="h-full w-full" loading="lazy" />
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-medium hover:text-brand">
              <MapPin className="h-4 w-4" /> {pageText("office_location_text_6")}</a>
          </div>
        </div>
      </section>
      <section className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">


          <div className="mt-10 space-y-4">
            {details.map(([Icon, label, value, href]) => (
              <div key={label} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
                  {href ? (
                    <a href={href} className="mt-1 block break-words font-display text-lg font-bold transition-colors hover:text-brand sm:text-xl">{value}</a>
                  ) : (
                    <p className="mt-1 font-display text-lg font-bold sm:text-xl">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            setSubmitting(true);
            try {
              await send({
                data: {
                  name: String(fd.get("name") || ""),
                  email: String(fd.get("email") || ""),
                  dates: String(fd.get("dates") || ""),
                  message: String(fd.get("message") || ""),
                },
              });
              setSent(true);
            } catch (err: any) {
              toast.error(err?.message ?? "Could not send. Please email us directly.");
            } finally {
              setSubmitting(false);
            }
          }}
          className="rounded-3xl border border-border bg-white p-8 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.4)] md:p-10 lg:col-span-6"
        >
          {sent ? (
            <div className="py-20 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
              <h3 className="mt-4 font-display text-3xl font-extrabold">{pageText("field_request_text_1")}</h3>
              <p className="mt-3 text-muted-foreground">{pageText("field_request_text_2")}</p>
            </div>
          ) : (
            <>
              <p className="eyebrow eyebrow-plain">{pageText("field_request_text_3")}</p>
              <h2 className="mb-8 mt-2 font-display text-3xl font-extrabold">{pageText("field_request_text_4")}</h2>

              {[
                { l: pageText("Field_request_9347"), t: "text", n: "name" },
                { l: pageText("Field_request_9400"), t: "email", n: "email" },
                { l: pageText("Field_request_9456"), t: "text", n: "dates" },
              ].map((f) => (
                <label key={f.n} className="mb-5 block">
                  <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">{f.l}</span>
                  <input required type={f.t} name={f.n} className="form-input" />
                </label>
              ))}

              <label className="mb-8 block">
                <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">{pageText("field_request_text_5")}</span>
                <textarea required rows={4} name="message" className="form-input resize-none" />
              </label>

              <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                {submitting ? pageText("field_request_text_6") : pageText("field_request_text_7")}
                {submitting ? <Loader2 className="animate-spin" /> : <ArrowRight />}
              </button>
            </>
          )}
        </form>
        <div className="min-w-0 rounded-3xl border border-border bg-card p-8 lg:col-span-6 lg:col-start-7">
          <p className="eyebrow eyebrow-plain">{pageText("field_request_text_8")}</p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">{pageText("field_request_text_9")}</dt><dd className="font-medium">{settings.brand_name}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_10")}</dt><dd className="font-medium">{pageText("field_request_text_11")}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_12")}</dt><dd className="font-medium">{address}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_13")}</dt><dd className="break-words font-medium">{settings.contact_email}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_14")}</dt><dd className="font-medium">{settings.contact_phone === "+385 91 545 3696" ? pageText("field_request_text_15") : settings.contact_phone}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_16")}</dt><dd className="font-medium">{pageText("field_request_text_17")}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_18")}</dt><dd className="font-medium">{pageText("field_request_text_19")}</dd></div>
            <div><dt className="text-muted-foreground">{pageText("field_request_text_20")}</dt><dd className="font-medium">{pageText("field_request_text_21")}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted-foreground">{pageText("field_request_text_22")}</dt><dd className="break-words font-medium">{pageText("field_request_text_23")}</dd></div>
          </dl>
          <div className="mt-6 flex gap-3">
            {([
              [Facebook, pageText("Field_request_12112"), settings.facebook_url],
              [Instagram, pageText("Field_request_12174"), settings.instagram_url],
              [Youtube, pageText("Field_request_12236"), settings.youtube_url],
            ] as const).map(([I, l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} className="grid h-11 w-11 place-items-center rounded-xl border border-border transition-colors hover:border-brand hover:text-brand">
                <I className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
