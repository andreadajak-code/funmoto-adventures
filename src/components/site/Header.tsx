import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-500 ${
        scrolled
          ? "bg-background/85 backdrop-blur-md border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 h-16 md:h-20 flex items-center justify-between">
        <Link to="/" className="flex items-baseline gap-2 group">
          <span className="font-serif text-xl md:text-2xl tracking-tight text-foreground">Funmoto</span>
          <span className="label-eyebrow hidden sm:inline">ADVentures · Split, HR</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm">
          <Link to="/tours" className="hover:text-accent transition-colors" activeProps={{ className: "text-accent" }}>
            Expeditions
          </Link>
          <Link to="/rent" className="hover:text-accent transition-colors" activeProps={{ className: "text-accent" }}>
            Rent a bike
          </Link>
          <Link to="/about" className="hover:text-accent transition-colors" activeProps={{ className: "text-accent" }}>
            The Crew
          </Link>
          <Link to="/journal" className="hover:text-accent transition-colors" activeProps={{ className: "text-accent" }}>
            Journal
          </Link>
          <Link to="/contact" className="hover:text-accent transition-colors" activeProps={{ className: "text-accent" }}>
            Contact
          </Link>
        </nav>
        <Link
          to="/tours"
          className="hidden sm:inline-flex items-center gap-2 border border-foreground px-4 py-2 text-xs uppercase tracking-[0.2em] font-medium hover:bg-foreground hover:text-background transition-colors"
        >
          Book a ride
          <span aria-hidden>→</span>
        </Link>
      </div>
    </header>
  );
}