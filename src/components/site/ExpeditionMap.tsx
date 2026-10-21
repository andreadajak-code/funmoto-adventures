import { useEffect, useRef, useState } from "react";
import { Compass, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import "leaflet/dist/leaflet.css";

type Pin = {
  id: string;
  label: string;
  sub: string;
  lat: number;
  lng: number;
  blurb: string;
};

// Split is base camp — every route radiates from here.
const BASE: [number, number] = [43.5081, 16.4402];

const pins: Pin[] = [
  { id: "split", label: "Split", sub: "Base camp", lat: 43.5081, lng: 16.4402, blurb: "Where every expedition begins. Coffee at sunrise, dust by noon." },
  { id: "brac", label: "Brač", sub: "1 day · island gravel", lat: 43.31, lng: 16.62, blurb: "Olive groves, drywalls, secluded coves. Vidova Gora summit." },
  { id: "vis", label: "Vis", sub: "2 days · military ruins", lat: 43.06, lng: 16.18, blurb: "Forgotten Yugoslav tunnels, secret coves, fishermen's wine." },
  { id: "dalmatia", label: "Dalmatia Hinterland", sub: "2 days", lat: 43.78, lng: 16.72, blurb: "Karst plateaus, rocks for lunch, Austro-Hungarian dirt roads." },
  { id: "velebit", label: "Velebit", sub: "7 days · highlands", lat: 44.46, lng: 15.36, blurb: "Croatia's mountain spine. Switchbacks above the clouds." },
  { id: "biokovo", label: "Biokovo", sub: "Day ride", lat: 43.33, lng: 17.05, blurb: "Sea-to-summit climb. The wind decides if you make it." },
];

// Build a gently curved arc (quadratic bézier) between two points so routes
// feel hand-traced rather than ruler-straight.
function curvedPath(
  a: [number, number],
  b: [number, number],
  bend = 0.18,
): [number, number][] {
  const [ax, ay] = a;
  const [bx, by] = b;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  // Perpendicular offset for the control point.
  const dx = bx - ax;
  const dy = by - ay;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  const pts: [number, number][] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * ax + 2 * u * t * cx + t * t * bx;
    const y = u * u * ay + 2 * u * t * cy + t * t * by;
    pts.push([x, y]);
  }
  return pts;
}

export function ExpeditionMap() {
  const [active, setActive] = useState<Pin>(pins[3]);
  const activeRef = useRef(active);
  activeRef.current = active;

  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Record<string, { el: HTMLElement }>>({});
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const routesRef = useRef<Record<string, import("leaflet").Polyline>>({});

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      const isMobile = window.innerWidth < 1024;
      const center: [number, number] = isMobile ? [43.9, 16.45] : [43.65, 16.45];
      const zoom = isMobile ? 7 : 8;

      map = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: false,
        dragging: true,
        doubleClickZoom: false,
        keyboard: false,
      });

      // Light, editorial basemap — Esri light-gray canvas, no API key needed.
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 16 }
      ).addTo(map);

      mapRef.current = map;
      // Curved routes from base camp to every destination.
      pins
        .filter((p) => p.id !== "split")
        .forEach((p, i) => {
          const line = L.polyline(curvedPath(BASE, [p.lat, p.lng]), {
            color: "#7c7c7c",
            weight: 1.5,
            opacity: 0.85,
            lineCap: "round",
            lineJoin: "round",
            className: "exp-route",
          }).addTo(map!);
          const path = (line as unknown as { _path?: SVGPathElement })._path;
          if (path) path.style.animationDelay = `${0.12 * i}s`;
          routesRef.current[p.id] = line;
        });

      // Custom diamond markers.
      pins.forEach((p) => {
        const icon = L.divIcon({
          className: "exp-marker-wrap",
          html: `
            <span class="exp-marker" data-id="${p.id}">
              <span class="exp-marker__glow"></span>
              <span class="exp-marker__dot"></span>
              <span class="exp-marker__label">${p.label}</span>
            </span>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        const marker = L.marker([p.lat, p.lng], { icon, keyboard: false, interactive: true });
        marker.on("add", () => {
          const el = marker.getElement()?.querySelector(".exp-marker") as HTMLElement | null;
          if (!el) return;
          markersRef.current[p.id] = { el };
          el.classList.toggle("is-active", activeRef.current.id === p.id);
          const select = () => setActive(p);
          el.addEventListener("mouseenter", select);
          el.addEventListener("click", select);
        });
        marker.addTo(map!);
      });

      applyActive(activeRef.current.id);
    })();

    return () => {
      cancelled = true;
      map?.remove();
      markersRef.current = {};
      routesRef.current = {};
    };
  }, []);

  function applyActive(id: string) {
    Object.entries(markersRef.current).forEach(([pid, { el }]) => {
      el.classList.toggle("is-active", pid === id);
    });
    Object.entries(routesRef.current).forEach(([pid, line]) => {
      const isActive = pid === id;
      line.setStyle({
        color: isActive ? "#e23b2e" : "#7c7c7c",
        weight: isActive ? 2 : 1.5,
        opacity: isActive ? 1 : 0.85,
        dashArray: isActive ? "5 6" : undefined,
      });
      const path = (line as unknown as { _path?: SVGPathElement })._path;
      path?.classList.toggle("is-active", isActive);
      if (isActive) line.bringToFront();
    });
  }

  // Reflect active state onto markers + routes.
  useEffect(() => {
    applyActive(active.id);
    const m = mapRef.current;
    if (m && active.id !== "split") {
      m.panTo([(active.lat + BASE[0]) / 2, (active.lng + BASE[1]) / 2], { animate: true, duration: 0.8 });
    }
  }, [active]);

  const idx = pins.findIndex((p) => p.id === active.id);
  const step = (d: number) => setActive(pins[(idx + d + pins.length) % pins.length]);

  const siteNo = String(pins.findIndex((p) => p.id === active.id) + 1).padStart(2, "0");

  return (
    <div className="grid min-w-0 grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-16">
      <div className="flex min-w-0 flex-col justify-between lg:col-span-4">
        <div>
          <p className="eyebrow">02 · Field map</p>
          <h2 className="mt-5 font-display text-4xl font-extrabold leading-[0.98] text-balance sm:text-5xl md:text-6xl">
            Routes <span className="text-brand">drawn</span> by tire, not by algorithm.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Every line on this map was found the slow way — by getting lost, talking to shepherds,
            and following the rumour of an old smugglers' track.
          </p>
        </div>

        <div className="mt-10 min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
              <MapPin className="h-3.5 w-3.5" />
              {active.sub}
            </p>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/40">
              Site {siteNo}
            </span>
          </div>
          <div className="p-6">
            <h3 className="font-display text-3xl font-extrabold">{active.label}</h3>
            <p key={active.id} className="mt-3 max-w-sm text-sm text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-500">{active.blurb}</p>
            <div className="mt-5 flex items-center gap-2">
              <button type="button" onClick={() => step(-1)} aria-label="Previous site" className="grid h-9 w-9 place-items-center rounded-full border border-border transition-colors hover:border-brand hover:text-brand"><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next site" className="grid h-9 w-9 place-items-center rounded-full border border-border transition-colors hover:border-brand hover:text-brand"><ChevronRight className="h-4 w-4" /></button>
              <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/40">{idx + 1} / {pins.length}</span>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto border-t border-border px-6 py-4 [scrollbar-width:none]">
            {pins.map((p) => (
              <button key={p.id} type="button" onClick={() => setActive(p)}
                className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors ${p.id === active.id ? "border-brand bg-brand text-primary-foreground" : "border-border text-foreground/60 hover:border-brand hover:text-brand"}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative min-w-0 lg:col-span-8">
        <div className="exp-map-frame relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-card max-lg:aspect-[3/4] sm:max-lg:aspect-[4/3]">
          <div ref={containerRef} className="absolute inset-0 h-full w-full" />

          {/* corner registration marks */}
          {[
            { t: "12px", l: "12px" }, { t: "12px", r: "12px" },
            { b: "12px", l: "12px" }, { b: "12px", r: "12px" },
          ].map((pos, i) => (
            <div
              key={i}
              className="pointer-events-none absolute z-[500] h-3 w-3 border border-foreground/40"
              style={{ top: pos.t as string, left: pos.l as string, right: pos.r as string, bottom: pos.b as string }}
            />
          ))}

          {/* live coordinate readout */}
          <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded bg-background/75 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground/60 backdrop-blur">
            {active.lat.toFixed(3)}° N · {active.lng.toFixed(3)}° E
          </div>

          {/* compass */}
          <div className="pointer-events-none absolute right-3 top-3 z-[500] inline-flex items-center gap-1 rounded bg-background/75 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground/60 backdrop-blur">
            <Compass className="h-3.5 w-3.5" />
            N
          </div>

          {/* sheet label */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded bg-background/75 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground/60 backdrop-blur">
            sheet 04 / Dalmatia · 1 : 250 000
          </div>

          {/* scale bar */}
          <div className="pointer-events-none absolute bottom-3 right-3 z-[500] flex flex-col items-end gap-1 rounded bg-background/75 px-2 py-1.5 backdrop-blur">
            <div className="flex h-1.5">
              <span className="w-8 border border-foreground/50 bg-foreground/50" />
              <span className="w-8 border border-foreground/50" />
            </div>
            <span className="font-mono text-[9px] uppercase tracking-widest text-foreground/60">
              0 — 50 km
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
