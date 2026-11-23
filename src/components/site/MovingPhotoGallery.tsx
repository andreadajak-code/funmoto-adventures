import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { usePageText } from "@/lib/use-page-content";
import { parsePagePhotos } from "@/lib/page-content-model";

export function MovingPhotoGallery() {
  const pageText = usePageText("home");
  const photos = parsePagePhotos(pageText("gallery_photos"));
  const rows = [0, 1, 2].map((row) => photos.map((photo, index) => ({ ...photo, index })).filter((_, index) => index % 3 === row));
  const [active, setActive] = useState<number | null>(null);
  const photo = active === null ? undefined : photos[active];
  const move = (direction: number) => {
    setActive((index) => index === null || photos.length === 0 ? null : (index + direction + photos.length) % photos.length);
  };

  return (
    <div className="moving-photo-gallery relative overflow-hidden" data-paused={active !== null}>
      <div className="photo-gallery-tilt flex flex-col gap-3 sm:gap-5">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className={`photo-gallery-track flex w-max gap-3 sm:gap-5 ${rowIndex === 1 ? "photo-gallery-track-reverse" : ""}`}>
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 gap-3 sm:gap-5" aria-hidden={copy === 1 ? true : undefined}>
                {row.map((item) => (
                  <Button
                    key={item.index}
                    variant="ghost"
                    className="h-auto w-40 shrink-0 overflow-hidden border-0 bg-muted p-0 shadow-none sm:w-56 lg:w-64 aspect-[4/3] hover:bg-muted focus-visible:ring-inset [&_img]:transition-transform motion-reduce:[&_img]:transition-none"
                    aria-label={`Open gallery photo ${item.index + 1}`}
                    tabIndex={copy === 1 ? -1 : 0}
                    onClick={() => setActive(item.index)}
                  >
                    <img src={item.url} alt={item.alt} loading="lazy" className="h-full w-full object-cover hover:scale-105" />
                  </Button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <Dialog open={photo !== undefined} onOpenChange={(open) => { if (!open) setActive(null); }}>
        <DialogContent
          className="w-[calc(100%-1rem)] max-w-6xl gap-0 border-border bg-charcoal p-0 pt-12 text-bone sm:w-[calc(100%-3rem)] [&>button]:text-bone"
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
            if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
          }}
        >
          <DialogTitle className="sr-only">{pageText("feeling_title_l1")} {pageText("feeling_title_l2")}</DialogTitle>
          {photo && (
            <>
              <div className="relative flex h-[min(65svh,750px)] items-center justify-center">
                <img src={photo.url} alt={photo.alt} className="h-full w-full object-contain" />
              </div>
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4">
                <Button variant="ghost" size="icon" className="h-11 w-11 text-bone hover:bg-bone/15 hover:text-bone" aria-label="Previous photo" title="Previous photo" onClick={() => move(-1)}><ChevronLeft /></Button>
                <p className="min-w-0 text-center font-mono text-sm text-bone/80" aria-live="polite">{(active ?? 0) + 1} / {photos.length}</p>
                <Button variant="ghost" size="icon" className="h-11 w-11 text-bone hover:bg-bone/15 hover:text-bone" aria-label="Next photo" title="Next photo" onClick={() => move(1)}><ChevronRight /></Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}