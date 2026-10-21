import { Link } from "@tanstack/react-router";
import { Mountain, Mail, MapPin, Phone, Instagram, Youtube, Facebook, ArrowUpRight } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-charcoal text-bone">
      <div className="absolute inset-0 topo-bg pointer-events-none" />

      <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:py-20">
        {/* Brand + closing line */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white">
              <Mountain className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">FUNMOTO</span>
          </div>
          <h3 className="mt-6 max-w-sm font-display text-3xl font-extrabold leading-tight md:text-4xl">
            The road is <span className="text-brand">there.</span> We know the offroads. Come find them with us.
          </h3>
          <a
            href="mailto:info@funmoto-adventures.com"
            className="mt-7 inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
          >
            <Mail className="h-4 w-4" />
            info@funmoto-adventures.com
          </a>
        </div>

        {/* Base */}
        <div className="md:col-span-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">Base camp</p>
          <ul className="mt-4 space-y-3 text-sm text-bone/75">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 flex-none text-bone/50" />
              <span>Dubrovačka 26<br />21000 Split, Croatia</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 flex-none text-bone/50" />
              <span><a href="tel:+385915453696" className="hover:text-brand">+385 91 545 3696</a> · <a href="https://wa.me/385915453696" className="hover:text-brand">WhatsApp</a></span>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 flex-none text-bone/50" />
              <span className="font-mono text-xs">N 43°30′ · E 16°26′</span>
            </li>
          </ul>
        </div>

        {/* Explore */}
        <div className="md:col-span-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["/tours", "Expeditions"],
              ["/rent", "Rent a bike"],
              ["/about", "The Crew"],
              ["/journal", "Journal"],
              ["/faq", "FAQ"],
              ["/contact", "Contact"],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="text-bone/75 transition-colors hover:text-brand">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Follow */}
        <div className="md:col-span-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">Follow</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              [Instagram, "Instagram"],
              [Youtube, "YouTube"],
              [Facebook, "Facebook"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof Instagram;
              return (
                <li key={label as string}>
                  <a
                    href="#"
                    className="group inline-flex items-center gap-2 text-bone/75 transition-colors hover:text-brand"
                  >
                    <I className="h-4 w-4" />
                    {label as string}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10 py-6 text-xs text-bone/50">
        <div className="container-x flex flex-wrap justify-between gap-4">
          <span>© {year} Funmoto ADVentures · Made of dust &amp; gas.</span>
          <span className="font-mono">EST. 2017 · SPLIT — DALMATIA</span>
        </div>
      </div>
    </footer>
  );
}
