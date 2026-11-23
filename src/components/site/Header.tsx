import { usePageText } from "@/lib/use-page-content";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import { SITE_NAV } from "@/lib/site-navigation";
import { MobileNavigation } from "./MobileNavigation";

/**
 * `overlay` = the page beneath starts with a dark, full-bleed hero, so the
 * header floats transparent with light text until the rider scrolls.
 */
export function Header({ overlay = false }: { overlay?: boolean }) {
  const pageText = usePageText("shared");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Light text only while floating over a dark hero and not yet scrolled.
  const onDark = overlay && !scrolled;
  const solid = !onDark;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid
          ? "bg-white/90 backdrop-blur-md border-b border-border shadow-[0_1px_20px_-12px_rgba(15,23,42,0.4)]"
          : "bg-transparent"
      }`}
    >
      <div className="container-x flex h-16 md:h-20 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="group flex items-center">
          <img
            src={pageText("desktop_navigation_image_1")}
            alt={pageText("desktop_navigation_text_1")}
            className={`h-9 md:h-10 w-auto transition-all duration-300 ${
              onDark ? "brightness-0 invert" : ""
            }`}
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {SITE_NAV.map((n, index) => (
            <Link
              key={n.to}
              to={n.to}
              className={`text-sm font-medium transition-colors hover:text-brand ${
                onDark ? "text-white/85" : "text-foreground/80"
              }`}
              activeProps={{ className: "text-brand" }}
            >
              {pageText(`nav_label_${index}`)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/tours" className="btn btn-primary hidden sm:inline-flex !px-5 !py-2.5 text-sm">
            {pageText("desktop_navigation_text_2")}<ArrowRight />
          </Link>
          {/* Mobile toggle */}
          <MobileNavigation onDark={onDark} />
        </div>
      </div>

    </header>
  );
}
