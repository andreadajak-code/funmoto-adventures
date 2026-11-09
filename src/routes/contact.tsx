import { createFileRoute } from "@tanstack/react-router";
import contactHero from "@/assets/contact-hero.png.asset.json";
import { Facebook, Instagram, Youtube, Coffee, Luggage, ShowerHead, Beer } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getPageContentPublic } from "@/lib/public.functions";
import { submitContactForm } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import { useSiteSettings } from "@/lib/use-site-settings";
import { whatsappUrl } from "@/lib/site-settings";
import { ArrowRight, Mail, MapPin, CalendarDays, CheckCircle2, Loader2, Phone } from "lucide-react";

export const Route = createFileRoute("/contact")({
  loader: () => getPageContentPublic({ data: { slug: "contact" } }),
  head: () => ({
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
  }),
  component: Contact,
});

function Contact() {
  const settings = useSiteSettings();
  const address = `${settings.address}, 21000 ${settings.city}, ${settings.country}`;
  const whatsapp = whatsappUrl(settings.contact_whatsapp);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const send = useServerFn(submitContactForm);
  const { content } = Route.useLoaderData() as { content: Record<string, string> };
  const D = PAGE_DEFAULTS.contact;
  const c = (k: string, fallback?: string) => content[k] || D[k] || fallback || "";

  const details: Array<[typeof Mail, string, string, string?]> = [
    [Mail, "Email", settings.contact_email, `mailto:${settings.contact_email}`],
    [Phone, "Phone · WhatsApp", settings.contact_phone, whatsapp],
    [MapPin, "Base", address],
    [CalendarDays, "Season", c("season", "March → November")],
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="relative isolate overflow-hidden bg-foreground pt-32 pb-16 text-background md:pt-44 md:pb-28">
        <img src={contactHero.url} alt="Rider on a Funmoto motorcycle at sunset above Split and the Adriatic" className="absolute inset-0 -z-20 h-full w-full object-cover object-[40%_30%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-foreground/80 via-foreground/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-foreground/60 to-transparent" />
        <div className="container-x">
          <p className="eyebrow">{c("hero_eyebrow", "Get in touch")}</p>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.6rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            {content.hero_title_top ? content.hero_title_top : "Tell us when,"}{" "}
            <span className="text-brand">{c("hero_title_bottom", "we'll find the way.")}</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-background/80">
            {c("hero_intro", "Email is best. Andrea answers personally — usually within 24 hours, occasionally from a mountain pass with poor signal.")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact-form" className="btn btn-primary">Contact me <ArrowRight /></a>
            <a href={whatsapp} className="btn border border-background/40 text-background hover:bg-background/10">WhatsApp</a>
          </div>
        </div>
      </section>
      <section className="border-t border-border bg-card/40">
        <div className="container-x grid gap-10 py-16 md:py-24 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <p className="eyebrow">Office location</p>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">Garage filled with motorcycles.</h2>
            <p className="mt-5 text-lg font-semibold">Doors open to all guests and travellers. Homemade kind of atmosphere.</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">20mins walking distance from the city center and only 6 traffic lights away from the exit of the city.</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {([
                [Coffee, "You are welcomed with a coffee, tea or juice…"],
                [Beer, "…and welcomed back with a cold beer and a local shot!"],
                [Luggage, "Your luggage is safely stored in our garage when you are away."],
                [ShowerHead, "You can take a shower upon returning to our office/apartment."],
              ] as const).map(([I, t]) => (
                <li key={t} className="flex gap-3 rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed">
                  <I className="h-5 w-5 flex-none text-brand" />{t}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-display text-xl font-bold leading-snug">Funmoto ADVentures is a hub for motorcycle travellers passing through Split, who seek advice, information or a just a pint of conversation!</p>
          </div>
          <div className="min-w-0 lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-border">
              <iframe title={`Funmoto ADVentures office — ${address}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`} className="h-full w-full" loading="lazy" />
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-medium hover:text-brand">
              <MapPin className="h-4 w-4" /> Open in Maps
            </a>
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
              <h3 className="mt-4 font-display text-3xl font-extrabold">We'll get back to you.</h3>
              <p className="mt-3 text-muted-foreground">Usually within a day. Sometimes sooner.</p>
            </div>
          ) : (
            <>
              <p className="eyebrow eyebrow-plain">Field request</p>
              <h2 className="mb-8 mt-2 font-display text-3xl font-extrabold">Plan a ride.</h2>

              {[
                { l: "Name", t: "text", n: "name" },
                { l: "Email", t: "email", n: "email" },
                { l: "Approx. dates", t: "text", n: "dates" },
              ].map((f) => (
                <label key={f.n} className="mb-5 block">
                  <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">{f.l}</span>
                  <input required type={f.t} name={f.n} className="form-input" />
                </label>
              ))}

              <label className="mb-8 block">
                <span className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">What kind of ride?</span>
                <textarea required rows={4} name="message" className="form-input resize-none" />
              </label>

              <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                {submitting ? "Sending…" : "Send message"}
                {submitting ? <Loader2 className="animate-spin" /> : <ArrowRight />}
              </button>
            </>
          )}
        </form>
        <div className="min-w-0 rounded-3xl border border-border bg-card p-8 lg:col-span-6 lg:col-start-7">
          <p className="eyebrow eyebrow-plain">Company details</p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">Company</dt><dd className="font-medium">{settings.brand_name}</dd></div>
            <div><dt className="text-muted-foreground">Business</dt><dd className="font-medium">Adventure Motorcycle Tours and Rent-a-Motorcycle Croatia</dd></div>
            <div><dt className="text-muted-foreground">Address</dt><dd className="font-medium">{address}</dd></div>
            <div><dt className="text-muted-foreground">Email</dt><dd className="break-words font-medium">{settings.contact_email}</dd></div>
            <div><dt className="text-muted-foreground">Phone</dt><dd className="font-medium">{settings.contact_phone === "+385 91 545 3696" ? "+385 (0)91 545 3696" : settings.contact_phone}</dd></div>
            <div><dt className="text-muted-foreground">Legal entity</dt><dd className="font-medium">A.N.D. d.o.o.</dd></div>
            <div><dt className="text-muted-foreground">Owner</dt><dd className="font-medium">Nada Dajak</dd></div>
            <div><dt className="text-muted-foreground">MB / OIB</dt><dd className="font-medium">98448196 / 52268650152</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted-foreground">IBAN</dt><dd className="break-words font-medium">HR48 2360 0001 1030 1201 7</dd></div>
          </dl>
          <div className="mt-6 flex gap-3">
            {([
              [Facebook, "Facebook", settings.facebook_url],
              [Instagram, "Instagram", settings.instagram_url],
              [Youtube, "YouTube", settings.youtube_url],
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
