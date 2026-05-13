import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="relative mt-32 bg-charcoal text-bone">
      <div className="absolute inset-0 topo-bg pointer-events-none" />
      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10 py-20 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label-eyebrow text-bone/60">N 43°30′ · E 16°26′</p>
          <h3 className="font-serif text-4xl md:text-5xl mt-4 leading-[1.05]">
            The road is still <em className="text-rust not-italic">there.</em>
            <br />Come find it with us.
          </h3>
          <a
            href="mailto:hello@funmoto-adventures.com"
            className="inline-flex mt-8 items-center gap-3 text-bone border-b border-bone/40 pb-1 hover:border-rust hover:text-rust transition-colors"
          >
            hello@funmoto-adventures.com
          </a>
        </div>
        <div className="md:col-span-3 text-sm space-y-3">
          <p className="label-eyebrow text-bone/60">Base</p>
          <p>Put Sv. Lovre 3<br/>21000 Split, Croatia</p>
          <p className="text-bone/70">+385 · by request</p>
        </div>
        <div className="md:col-span-2 text-sm space-y-2">
          <p className="label-eyebrow text-bone/60">Explore</p>
          <Link to="/tours" className="block hover:text-rust">Expeditions</Link>
          <Link to="/rent" className="block hover:text-rust">Rent a bike</Link>
          <Link to="/about" className="block hover:text-rust">The Crew</Link>
          <Link to="/journal" className="block hover:text-rust">Journal</Link>
          <Link to="/contact" className="block hover:text-rust">Contact</Link>
        </div>
        <div className="md:col-span-2 text-sm space-y-2">
          <p className="label-eyebrow text-bone/60">Follow</p>
          <a href="#" className="block hover:text-rust">Instagram</a>
          <a href="#" className="block hover:text-rust">YouTube</a>
          <a href="#" className="block hover:text-rust">Facebook</a>
        </div>
      </div>
      <div className="relative border-t border-bone/15 py-6 text-xs text-bone/50">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 flex flex-wrap gap-4 justify-between">
          <span>© {new Date().getFullYear()} Funmoto ADVentures · Made of dust & diesel.</span>
          <span className="font-mono">EST. 2017 · SPLIT — DALMATIA</span>
        </div>
      </div>
    </footer>
  );
}