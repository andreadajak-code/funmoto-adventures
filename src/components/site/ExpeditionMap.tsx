import { useEffect, useRef, useState } from "react";
import { Compass, MapPin } from "lucide-react";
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
  { id: "brac", label: "Brač", sub: "1 day · island gravel", lat: 43.31, lng: 16.62, blurb: "White stone roads through abandoned villages. Vidova Gora summit." },
  { id: "vis", label: "Vis", sub: "2 days · military ruins", lat: 43.06, lng: 16.18, blurb: "Forgotten Yugoslav tunnels, secret coves, fishermen's wine." },
  { id: "dalmatia", label: "Dalmatia Hinterland", sub: "2 days", lat: 43.78, lng: 16.72, blurb: "Karst plateaus, lavender, Austro-Hungarian dirt roads." },
  { id: "velebit", label: "Velebit", sub: "7 days · highlands", lat: 44.46, lng: 15.36, blurb: "Croatia's mountain spine. Switchbacks above the clouds." },
  { id: "biokovo", label: "Biokovo", sub: "Day ride", lat: 43.33, lng: 17.05, blurb: "Sea-to-summit climb. The wind decides if you make it." },
];

export function ExpeditionMap() {
  const [active, setActive] = useState<Pin>(pins[2]);
  const activeRef = useRef(active);
  activeRef.current = active;

  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Record<string, { el: HTMLElement }>>({});

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      map = L.map(containerRef.current, {
        center: [43.7, 16.4],
        zoom: 8,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: false,
        dragging: true,
        doubleClickZoom: false,
        keyboard: false,
      });

      // Stylised dark basemap (no API key required).
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 19, subdomains: "abcd" }
      ).addTo(map);

      L.control
        .attribution({ prefix: false, position: "bottomright" })
        .addAttribution("© OpenStreetMap · CARTO")
        .addTo(map);

      // Animated routes from base camp to every destination.
      pins
        .filter((p) => p.id !== "split")
        .forEach((p, i) => {
          const line = L.polyline([BASE, [p.lat, p.lng]], {
            color: "#e23b2e",
            weight: 2,
            opacity: 0.9,
            lineCap: "round",
            className: "exp-route",
          }).addTo(map!);
          const path = (line as unknown as { _path?: SVGPathElement })._path;
          if (path) path.style.animationDelay = `${0.15 * i}s`;
        });

      // Custom diamond markers.
      pins.forEach((p) => {
        const icon = L.divIcon({
          className: "exp-marker-wrap",
          html: `
            <span class="exp-marker" data-id="${p.id}">
              <span class="exp-marker__dot"></span>
              <span class="exp-marker__label">${p.label}</span>
            </span>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const marker = L.marker([p.lat, p.lng], { icon, keyboard: false }).addTo(map!);
        marker.on("add", () => {
          const el = marker.getElement()?.querySelector(".exp-marker") as HTMLElement | null;
          if (!el) return;
          markersRef.current[p.id] = { el };
          el.classList.toggle("is-active", activeRef.current.id === p.id);
          const select = () => setActive(p);
          el.addEventListener("mouseenter", select);
          el.addEventListener("click", select);
        });
      });
    })();

    return () => {
      cancelled = true;
      map?.remove();
      markersRef.current = {};
    };
  }, []);

  // Reflect active state onto the DOM markers.
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, { el }]) => {
      el.classList.toggle("is-active", id === active.id);
    });
  }, [active]);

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

        <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="h-1 w-full bg-brand" />
          <div className="p-6">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
              <MapPin className="h-3.5 w-3.5" />
              {active.sub}
            </p>
            <h3 className="mt-2 font-display text-3xl font-extrabold">{active.label}</h3>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">{active.blurb}</p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-foreground/40">
              {active.lat.toFixed(4)}° N · {active.lng.toFixed(4)}° E
            </p>
          </div>
        </div>
      </div>

      <div className="relative lg:col-span-8">
        <div className="exp-map-frame relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-card">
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

          <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground/60 backdrop-blur">
            sheet 04 / Dalmatia · 1 : 250 000
          </div>
          <div className="pointer-events-none absolute right-3 top-3 z-[500] inline-flex items-center gap-1 rounded bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground/60 backdrop-blur">
            <Compass className="h-3.5 w-3.5" />
            N
          </div>
        </div>
      </div>
    </div>
  );
}
