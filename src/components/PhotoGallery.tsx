import { useCallback, useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import { usePageText } from "@/lib/use-page-content";

export type GalleryImage = { url: string; alt?: string };

export function PhotoGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const pageText = usePageText("bike_template");
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const prev = useCallback(
    () => setOpen((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length],
  );
  const next = useCallback(
    () => setOpen((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, prev, next]);

  if (!images || images.length === 0) return null;

  return (
    <section className="border-t border-border bg-background py-20 md:py-28">
      <div className="container-x">
        <div className="flex items-center gap-2 text-brand">
          <Camera className="h-4 w-4" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {images.length} {pageText("gallery_count_label")}
          </span>
        </div>
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">
          {pageText("gallery_title_start")} <span className="text-brand">{pageText("gallery_title_accent")}</span>.
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setOpen(i)}
              className="card-media group aspect-square overflow-hidden rounded-2xl border border-border"
              aria-label={`Open photo ${i + 1}`}
            >
              <img
                src={img.url}
                alt={img.alt || `${title} — photo ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover cinematic-img transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>

      {open !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/95 p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={close}
            className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-bone/30 text-bone transition-colors hover:bg-bone/10"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 grid h-11 w-11 place-items-center rounded-full border border-bone/30 text-bone transition-colors hover:bg-bone/10 md:left-8"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <img
            src={images[open].url}
            alt={images[open].alt || `${title} — photo ${open + 1}`}
            className="max-h-[85svh] max-w-[90vw] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 grid h-11 w-11 place-items-center rounded-full border border-bone/30 text-bone transition-colors hover:bg-bone/10 md:right-8"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs text-bone/70">
            {open + 1} / {images.length}
          </span>
        </div>
      )}
    </section>
  );
}