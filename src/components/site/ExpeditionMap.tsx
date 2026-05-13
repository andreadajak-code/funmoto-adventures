import { useState } from "react";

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
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-stretch">
      <div className="lg:col-span-4 flex flex-col justify-between">
        <div>
          <p className="label-eyebrow">02 · Field Map</p>
          <h2 className="font-serif text-5xl md:text-6xl mt-3 leading-[0.95]">
            Routes <em className="not-italic text-rust">drawn</em><br/>by tire,<br/>not by algorithm.
          </h2>
          <p className="mt-6 text-muted-foreground max-w-md">
            Every line on this map was found the slow way — by getting lost, talking to shepherds,
            and following the rumour of an old smugglers' track.
          </p>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <p className="label-eyebrow text-rust">{active.sub}</p>
          <h3 className="font-serif text-3xl mt-2">{active.label}</h3>
          <p className="text-sm text-muted-foreground mt-3 max-w-sm">{active.blurb}</p>
        </div>
      </div>

      <div className="lg:col-span-8 relative">
        <div className="relative aspect-[4/3] bg-card border border-border overflow-hidden">
          <div className="absolute inset-0 topo-bg" />
          {/* corner registration marks */}
          {[
            { t: "8px", l: "8px" }, { t: "8px", r: "8px" },
            { b: "8px", l: "8px" }, { b: "8px", r: "8px" },
          ].map((pos, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 border border-foreground/40"
              style={{ top: pos.t as string, left: pos.l as string, right: pos.r as string, bottom: pos.b as string }}
            />
          ))}

          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            {/* Stylised Croatian coastline */}
            <path
              d="M 22,8 Q 28,16 26,22 Q 22,28 28,34 Q 34,38 32,46 Q 30,52 38,58 Q 46,62 50,68 Q 54,74 60,72 Q 66,70 70,76 Q 74,82 80,84 Q 88,86 92,92"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.4"
              className="text-foreground/40"
              strokeDasharray="0.6 0.4"
            />
            {/* Hand-drawn route 1 */}
            <path
              d="M 38,58 C 42,60 46,64 47,66 S 44,72 38,78"
              fill="none"
              stroke="var(--rust)"
              strokeWidth="0.55"
              strokeLinecap="round"
              strokeDasharray="1.2 0.8"
              className="draw-path"
              style={{ ["--len" as string]: "60" }}
            />
            <path
              d="M 38,58 C 46,54 54,50 58,48 S 54,38 50,30 S 36,24 30,22"
              fill="none"
              stroke="var(--rust)"
              strokeWidth="0.55"
              strokeLinecap="round"
              strokeDasharray="1.2 0.8"
              className="draw-path"
              style={{ ["--len" as string]: "80", animationDelay: "0.3s" }}
            />
            <path
              d="M 38,58 C 48,60 56,62 60,64"
              fill="none"
              stroke="var(--rust)"
              strokeWidth="0.55"
              strokeLinecap="round"
              strokeDasharray="1.2 0.8"
              className="draw-path"
              style={{ ["--len" as string]: "30", animationDelay: "0.6s" }}
            />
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
                className={`block w-3 h-3 rotate-45 border-2 transition-all ${
                  active.id === p.id
                    ? "bg-rust border-rust scale-125"
                    : "bg-background border-foreground group-hover:border-rust"
                }`}
              />
              <span
                className={`absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-mono uppercase tracking-wider transition-colors ${
                  active.id === p.id ? "text-rust" : "text-foreground/80"
                }`}
              >
                {p.label}
              </span>
            </button>
          ))}

          <div className="absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-widest text-foreground/60">
            sheet 04 / Dalmatia · 1 : 250 000
          </div>
          <div className="absolute top-3 right-3 font-mono text-[10px] uppercase tracking-widest text-foreground/60">
            N ↑
          </div>
        </div>
      </div>
    </div>
  );
}