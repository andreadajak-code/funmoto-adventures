import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import logoAsset from "@/assets/funmoto-logo.gif.asset.json";

const NAV = [
  { to: "/tours", label: "Expeditions" },
  { to: "/rent", label: "Rent a bike" },
  { to: "/about", label: "The Crew" },
  { to: "/journal", label: "Journal" },
  { to: "/contact", label: "Contact" },
] as const;

/**
 * `overlay` = the page beneath starts with a dark, full-bleed hero, so the
 * header floats transparent with light text until the rider scrolls.
 */
export function Header({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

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
        {/* Wordmark */}
        <Link to="/" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white shadow-sm transition-transform group-hover:scale-105">
            <Mountain className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="leading-none">
            <span
              className={`block font-display text-lg font-extrabold tracking-tight ${
                onDark ? "text-white" : "text-foreground"
              }`}
            >
              FUNMOTO
            </span>
            <span
              className={`block font-mono text-[10px] uppercase tracking-[0.25em] ${
                onDark ? "text-white/70" : "text-muted-foreground"
              }`}
            >
              ADVentures · Split
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`text-sm font-medium transition-colors hover:text-brand ${
                onDark ? "text-white/85" : "text-foreground/80"
              }`}
              activeProps={{ className: "text-brand" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/tours" className="btn btn-primary hidden sm:inline-flex !px-5 !py-2.5 text-sm">
            Book a ride
            <ArrowRight />
          </Link>
          {/* Mobile toggle */}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className={`grid h-10 w-10 place-items-center rounded-lg transition-colors lg:hidden ${
              onDark ? "text-white hover:bg-white/10" : "text-foreground hover:bg-muted"
            }`}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {open && (
        <div className="lg:hidden border-t border-border bg-white">
          <nav className="container-x flex flex-col py-4">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="py-3 text-base font-medium text-foreground/85 hover:text-brand border-b border-border last:border-0"
                activeProps={{ className: "text-brand" }}
              >
                {n.label}
              </Link>
            ))}
            <Link to="/tours" onClick={() => setOpen(false)} className="btn btn-primary mt-4 w-full">
              Book a ride
              <ArrowRight />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
