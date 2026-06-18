import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getPageContentPublic } from "@/lib/public.functions";
import { PAGE_DEFAULTS } from "@/lib/page-defaults";
import { ArrowRight, ChevronDown, HelpCircle } from "lucide-react";
import { useState } from "react";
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

type FaqItem = { q: string; a: string };

type FaqSection = { title: string; icon: typeof HelpCircle; items: FaqItem[] };

const RENTAL_FAQS: FaqItem[] = [
  {
    q: "What documents do I need to rent a motorcycle?",
    a: "You need a valid motorcycle licence with a matching category for all motorcycles over 125 cc, plus a valid ID document (passport or EU ID card). You also need your own travel insurance.",
  },
  {
    q: "What are the age and experience requirements?",
    a: "You must be at least 21 years old and have a minimum of 3 years of riding experience to rent a motorcycle with Funmoto ADVentures.",
  },
  {
    q: "What is the booking policy?",
    a: "A 30% deposit per booked motorcycle is placed at the time of booking to confirm your reservation. The remaining 70% is due on-site before you take the motorcycle.",
  },
  {
    q: "What payment methods do you accept?",
    a: "The deposit is paid online via credit card or PayPal. On-site, we accept cash (Euros or Dollars), credit/debit card, or wire transfer through a payment link.",
  },
  {
    q: "Do I have to leave a security deposit?",
    a: "Yes. A €500 insurance deposit is required, either as a pre-authorisation hold on your credit card or in cash. It is returned in full after the motorcycle is inspected upon return with no damage.",
  },
  {
    q: "Are the motorcycles fully insured?",
    a: "Yes. The deposit covers liability for damage or theft up to that amount. Any damage exceeding the deposit is covered by our insurance policies. We still expect guests to carry basic traveller's insurance.",
  },
  {
    q: "How is the rental day counted?",
    a: "A day is counted as a full day. If you pick up at 9am, the bike must be returned by 7pm the same day. Returning late means the booking is charged as 48 hours. The same applies to multi-day rentals — return by 7pm on the final day.",
  },
  {
    q: "What is the allowed daily mileage?",
    a: "Up to 300 km per day for Honda models and up to 400 km per day for the Yamaha Ténéré 700. This is enough to explore comfortably while keeping both rider and bike fresh.",
  },
  {
    q: "What equipment comes with the motorcycle?",
    a: "You receive an ADV helmet sized to you, gloves, and a phone mount on the handlebar. Additional gear — body armour, knee protectors, soft bags, sleeping bags, and tents — is available for rent in our office.",
  },
  {
    q: "Where is the pick-up / drop-off location?",
    a: "Our office is at Put Sv. Lovre 3, 21000 Split — right at the entrance to the city, next to Pub & Grill 'Ventil', a popular biker meet-up spot. You can reach it by taxi or local bus; contact us if you would like a transfer arranged.",
  },
];

const TOUR_FAQS: FaqItem[] = [
  {
    q: "Do I need to book in advance?",
    a: "Yes. We prepare every motorcycle individually, so advance booking is required. In high season we recommend booking as soon as your travel plans are confirmed.",
  },
  {
    q: "How far in advance can I book?",
    a: "Bookings can be made up to 12 hours before the rental starts, but availability in high season cannot be guaranteed. The earlier, the better.",
  },
  {
    q: "Does the price change with booking duration?",
    a: "Yes. One or two days have one price tier, three to six days another, and seven days or more have the lowest daily rate. The longer you ride, the less you pay per day.",
  },
  {
    q: "When is the best time to ride in Croatia?",
    a: "April to October is ideal. Coastal winters are mild, but the mountains and hinterland see snow and cold. We ride from March through November.",
  },
  {
    q: "What happens in bad weather?",
    a: "If severe weather (heavy rain or strong wind) makes riding unsafe on your booked date, we will reschedule to the next available day. If rescheduling is impossible, we refund the full deposit paid during booking.",
  },
];

const CANCEL_FAQS: FaqItem[] = [
  {
    q: "What is your cancellation policy?",
    a: "Cancellations received at least 72 hours before the booked date receive a 100% refund of the deposit. Within 72 hours, the deposit is non-refundable.",
  },
  {
    q: "What happens if I don't show up?",
    a: "Guests who do not show up without notice, or cancel less than 24 hours before the tour, will be charged a €40 no-show fee per motorcycle on the billing card.",
  },
  {
    q: "What if the motorcycle is damaged?",
    a: "Damage or theft is covered by the deposit amount. If damage exceeds the deposit, our insurance policies cover the remainder. We expect riders to treat the bike with care and report any issues immediately.",
  },
];

const SECTIONS: FaqSection[] = [
  { title: "Motorcycle Rental", icon: HelpCircle, items: RENTAL_FAQS },
  { title: "Tours & Riding", icon: HelpCircle, items: TOUR_FAQS },
  { title: "Booking & Cancellation", icon: HelpCircle, items: CANCEL_FAQS },
];

function AccordionItem({ q, a }: FaqItem) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-6 text-left transition-colors hover:text-brand"
      >
        <h3 className="font-display text-lg font-bold leading-snug pr-4">
          {q}
        </h3>
        <ChevronDown
          className={`shrink-0 text-muted-foreground transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          size={20}
        />
      </button>
      <div
        className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0">
          <p className="pb-6 leading-relaxed text-muted-foreground">
            {a}
          </p>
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
                    href={`#${s.title.toLowerCase().replace(/\s+/g, "-")}`}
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
                id={section.title.toLowerCase().replace(/\s+/g, "-")}
              >
                <h2 className="font-display text-2xl font-extrabold md:text-3xl">
                  {section.title}
                </h2>
                <div className="mt-8 space-y-0 divide-y divide-border">
                  {section.items.map((item, idx) => (
                    <div key={idx} className="py-6 first:pt-0">
                      <h3 className="font-display text-lg font-bold leading-snug">
                        {item.q}
                      </h3>
                      <p className="mt-3 leading-relaxed text-muted-foreground">
                        {item.a}
                      </p>
                    </div>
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
