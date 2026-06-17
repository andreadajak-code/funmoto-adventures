import { ExternalLink } from "lucide-react";

export type ChapterMedia = { type: string; url: string; caption?: string | null };
export type ChapterLink = { label: string; url: string };
export type Chapter = {
  title: string | null;
  body: string;
  media: ChapterMedia[];
  links: ChapterLink[];
  layout?: string;
};

function toEmbed(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
}

// An uploaded video file (served from our storage / ends in a video extension)
// should play inline; anything else is treated as an external embed link.
const isUploadedVideoFile = (url: string) => /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url);

function BodyText({ body }: { body: string }) {
  const blocks = body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("> "))) {
          return (
            <blockquote key={i} className="mt-8 border-l-4 border-brand pl-5 text-xl font-medium italic text-foreground/90">
              {lines.map((l) => l.slice(2)).join(" ")}
            </blockquote>
          );
        }
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="mt-5 space-y-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3 text-lg leading-relaxed text-foreground/85">
                  <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-brand" />
                  <span>{l.slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="mt-5 text-lg leading-relaxed text-foreground/85">
            {block}
          </p>
        );
      })}
    </>
  );
}

function MediaBlock({ media }: { media: ChapterMedia[] }) {
  const videos = media.filter((m) => m.type === "video");
  const images = media.filter((m) => m.type === "image");
  return (
    <>
      {videos.map((v, i) => (
        <div key={`v${i}`} className="my-10 aspect-video overflow-hidden rounded-2xl border border-border">
          {isUploadedVideoFile(v.url) ? (
            <video src={v.url} controls className="h-full w-full" preload="metadata" />
          ) : (
            <iframe src={toEmbed(v.url)} title={v.caption ?? `video-${i}`} className="h-full w-full" allowFullScreen loading="lazy" />
          )}
        </div>
      ))}
      {images.length === 1 && (
        <figure className="my-10 overflow-hidden rounded-2xl border border-border bg-card">
          <img src={images[0].url} alt={images[0].caption ?? ""} loading="lazy" className="w-full object-cover" />
          {images[0].caption ? (
            <figcaption className="px-4 py-3 text-center text-sm text-muted-foreground">{images[0].caption}</figcaption>
          ) : null}
        </figure>
      )}
      {images.length > 1 && (
        <div className="my-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img, j) => (
            <a
              key={j}
              href={img.url}
              target="_blank"
              rel="noreferrer"
              className="group block overflow-hidden rounded-xl border border-border bg-card"
            >
              <img
                src={img.url}
                alt={img.caption ?? ""}
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      )}
    </>
  );
}

export function ChapterContent({ chapter }: { chapter: Chapter }) {
  return (
    <section className="mt-12 first:mt-0">
      {chapter.title ? (
        <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{chapter.title}</h2>
      ) : null}
      {chapter.body ? <BodyText body={chapter.body} /> : null}
      {chapter.media.length > 0 ? <MediaBlock media={chapter.media} /> : null}
      {chapter.links.length > 0 ? (
        <div className="mt-8 flex flex-wrap gap-3">
          {chapter.links.map((l, i) => (
            <a
              key={i}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
            >
              {l.label || l.url}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      ) : null}
    </section>
  );
}