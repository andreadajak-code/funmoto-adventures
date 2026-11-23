import { usePageText } from "@/lib/use-page-content";
import { Link } from "@tanstack/react-router";

import { Mail, MapPin, Phone, Instagram, Youtube, Facebook, ArrowUpRight } from "lucide-react";
import { useSiteSettings } from "@/lib/use-site-settings";
import { phoneUrl, whatsappUrl } from "@/lib/site-settings";

export function Footer() {
  const pageText = usePageText("shared");
  const settings = useSiteSettings();
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-charcoal text-bone">
      <div className="absolute inset-0 topo-bg pointer-events-none" />

      <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:py-20">
        {/* Brand + closing line */}
        <div className="md:col-span-5">
          <Link to="/" aria-label={pageText("footer_text_1")} className="inline-flex">
            <img src={pageText("footer_image_1")} alt={pageText("footer_text_2")} className="h-10 w-auto brightness-0 invert" loading="lazy" />
          </Link>
          <h3 className="mt-6 max-w-sm font-display text-3xl font-extrabold leading-tight md:text-4xl">
            {pageText("footer_text_3")}<span className="text-brand">{pageText("footer_text_4")}</span> {pageText("footer_text_5")}</h3>
          <a
            href={`mailto:${settings.contact_email}`}
            className="mt-7 inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
          >
            <Mail className="h-4 w-4" />
            {settings.contact_email}
          </a>
        </div>

        {/* Base */}
        <div className="md:col-span-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">{pageText("footer_text_6")}</p>
          <ul className="mt-4 space-y-3 text-sm text-bone/75">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 flex-none text-bone/50" />
              <span>{settings.address}<br />{pageText("footer_text_7")}{settings.city}, {settings.country}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 flex-none text-bone/50" />
              <span><a href={phoneUrl(settings.contact_phone)} className="hover:text-brand">{settings.contact_phone}</a> · <a href={whatsappUrl(settings.contact_whatsapp)} className="hover:text-brand">{pageText("footer_text_8")}</a></span>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 flex-none text-bone/50" />
              <span className="font-mono text-xs">{pageText("footer_text_9")}</span>
            </li>
          </ul>
        </div>

        {/* Explore */}
        <div className="md:col-span-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">{pageText("footer_text_10")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["/tours", pageText("Footer_2882")],
              ["/rent", pageText("Footer_2922")],
              ["/about", pageText("Footer_2958")],
              ["/journal", pageText("Footer_2998")],
              ["/faq", pageText("Footer_3033")],
              ["/contact", pageText("Footer_3068")],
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
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">{pageText("footer_text_11")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              [Instagram, pageText("Footer_3606"), settings.instagram_url],
              [Youtube, pageText("Footer_3668"), settings.youtube_url],
              [Facebook, pageText("Footer_3727"), settings.facebook_url],
            ].map(([Icon, label, href]) => {
              const I = Icon as typeof Instagram;
              return (
                <li key={label as string}>
                  <a
                    href={href as string}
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
          <span>© {year} {settings.brand_name} {pageText("footer_text_12")}</span>
          <span className="font-mono">{pageText("footer_text_13")}</span>
        </div>
      </div>
    </footer>
  );
}
