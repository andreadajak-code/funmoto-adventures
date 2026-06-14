import { useState } from "react";
import { Compass, MapPin } from "lucide-react";

type Pin = {
  id: string;
  label: string;
  sub: string;
  x: number; // %
  y: number; // %
  blurb: string;
};

const pins: Pin[] = [
  { id: "split", label: "Split", sub: "Base camp", x: 38, y: 58, blurb: "Where every expedition begins. Coffee at sunrise, dust by noon." },
  { id: "brac", label: "Brač", sub: "1 day · island gravel", x: 47, y: 66, blurb: "White stone roads through abandoned villages. Vidova Gora summit." },
  { id: "vis",  label: "Vis",   sub: "2 days · military ruins", x: 38, y: 78, blurb: "Forgotten Yugoslav tunnels, secret coves, fishermen's wine." },
  { id: "dalmatia", label: "Dalmatia Hinterland", sub: "2 days", x: 58, y: 48, blurb: "Karst plateaus, lavender, Austro-Hungarian dirt roads." },
  { id: "velebit", label: "Velebit", sub: "7 days · highlands", x: 30, y: 22, blurb: "Croatia's mountain spine. Switchbacks above the clouds." },
  { id: "biokovo", label: "Biokovo", sub: "Day ride", x: 60, y: 64, blurb: "Sea-to-summit climb. The wind decides if you make it." },
];

export function ExpeditionMap() {
  const [active, setActive] = useState<Pin>(pins[2]);

  return (
    <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-16">
      <div className="flex flex-col justify-between lg:col-span-4">
        <div>
          <p className="eyebrow">Field map</p>
          <h2 className="mt-5 font-display text-5xl font-extrabold leading-[0.98] md:text-6xl">
            Routes <span className="text-brand">drawn</span> by tire, not by algorithm.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Every line on this map was found the slow way — by getting lost, talking to shepherds,
            and following the rumour of an old smugglers' track.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
            <MapPin className="h-3.5 w-3.5" />
            {active.sub}
          </p>
          <h3 className="mt-2 font-display text-3xl font-extrabold">{active.label}</h3>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{active.blurb}</p>
        </div>
      </div>

      <div className="relative lg:col-span-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-card">
          {/* corner registration marks */}
          {[
            { t: "12px", l: "12px" }, { t: "12px", r: "12px" },
            { b: "12px", l: "12px" }, { b: "12px", r: "12px" },
          ].map((pos, i) => (
            <div
              key={i}
              className="absolute h-3 w-3 border border-foreground/30"
              style={{ top: pos.t as string, left: pos.l as string, right: pos.r as string, bottom: pos.b as string }}
            />
          ))}

          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            {/* Stylised Croatian coastline */}
            <path
              d="M 22,8 Q 28,16 26,22 Q 22,28 28,34 Q 34,38 32,46 Q 30,52 38,58 Q 46,62 50,68 Q 54,74 60,72 Q 66,70 70,76 Q 74,82 80,84 Q 88,86 92,92"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.4"
              className="text-foreground/30"
              strokeDasharray="0.6 0.4"
            />
            {/* Hand-drawn routes */}
            <path d="M 38,58 C 42,60 46,64 47,66 S 44,72 38,78" fill="none" stroke="var(--brand)" strokeWidth="0.6" strokeLinecap="round" strokeDasharray="1.2 0.8" className="draw-path" style={{ ["--len" as string]: "60" }} />
            <path d="M 38,58 C 46,54 54,50 58,48 S 54,38 50,30 S 36,24 30,22" fill="none" stroke="var(--brand)" strokeWidth="0.6" strokeLinecap="round" strokeDasharray="1.2 0.8" className="draw-path" style={{ ["--len" as string]: "80", animationDelay: "0.3s" }} />
            <path d="M 38,58 C 48,60 56,62 60,64" fill="none" stroke="var(--brand)" strokeWidth="0.6" strokeLinecap="round" strokeDasharray="1.2 0.8" className="draw-path" style={{ ["--len" as string]: "30", animationDelay: "0.6s" }} />
          </svg>

          {pins.map((p) => (
            <button
              key={p.id}
              onMouseEnter={() => setActive(p)}
              onClick={() => setActive(p)}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <span
                className={`block h-3 w-3 rotate-45 border-2 transition-all ${
                  active.id === p.id
                    ? "scale-125 border-brand bg-brand"
                    : "border-foreground bg-background group-hover:border-brand"
                }`}
              />
              <span
                className={`absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active.id === p.id ? "text-brand" : "text-foreground/80"
                }`}
              >
                {p.label}
              </span>
            </button>
          ))}

          <div className="absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-widest text-foreground/50">
            sheet 04 / Dalmatia · 1 : 250 000
          </div>
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-foreground/50">
            <Compass className="h-3.5 w-3.5" />
            N
          </div>
        </div>
      </div>
    </div>
  );
}
