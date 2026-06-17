import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { getPost, journalPosts, type Block } from "@/data/journal";

export const Route = createFileRoute("/journal/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.post;
    if (!p) return {};
    return {
      meta: [
        { title: `${p.title} — Funmoto ADVentures` },
        { name: "description", content: p.excerpt.slice(0, 155) },
        { property: "og:title", content: p.title },
        { property: "og:description", content: p.excerpt.slice(0, 155) },
        { property: "og:image", content: p.cover },
        { property: "og:url", content: `/journal/${p.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: p.cover },
      ],
      links: [{ rel: "canonical", href: `/journal/${p.slug}` }],
    };
  },
  component: Post,
  notFoundComponent: NotFound,
  errorComponent: () => <NotFound />,
});

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function renderBlock(b: Block, i: number) {
  switch (b.type) {
    case "h2":
      return <h2 key={i} className="mt-12 font-display text-3xl font-bold tracking-tight md:text-4xl">{b.text}</h2>;
    case "h3":
      return <h3 key={i} className="mt-10 font-display text-2xl font-bold tracking-tight">{b.text}</h3>;
    case "h4":
      return <h4 key={i} className="mt-8 font-display text-xl font-semibold">{b.text}</h4>;
    case "p":
      return <p key={i} className="mt-5 text-lg leading-relaxed text-foreground/85">{b.text}</p>;
    case "quote":
      return (
        <blockquote key={i} className="mt-8 border-l-4 border-brand pl-5 text-xl font-medium italic text-foreground/90">
          {b.text}
        </blockquote>
      );
    case "ul":
      return (
        <ul key={i} className="mt-5 space-y-2 pl-1">
          {b.items.map((it, j) => (
            <li key={j} className="flex gap-3 text-lg leading-relaxed text-foreground/85">
              <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-brand" />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );
    case "img":
      return (
        <figure key={i} className="my-10 overflow-hidden rounded-2xl border border-border bg-card">
          <img src={b.src} alt={b.caption ?? ""} loading="lazy" className="w-full object-cover" />
          {b.caption ? (
            <figcaption className="px-4 py-3 text-center text-sm text-muted-foreground">{b.caption}</figcaption>
          ) : null}
        </figure>
      );
    case "gallery":
      return (
        <div
          key={i}
          className="my-10 grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {b.images.map((src, j) => (
            <a
              key={j}
              href={src}
              target="_blank"
              rel="noreferrer"
              className="group block overflow-hidden rounded-xl border border-border bg-card"
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      );
    case "embed":
      return (
        <div key={i} className="my-10 aspect-video overflow-hidden rounded-2xl border border-border">
          <iframe src={b.src} title={`embed-${i}`} className="h-full w-full" allowFullScreen loading="lazy" />
        </div>
      );
    default:
      return null;
  }
}

function Post() {
  const { post } = Route.useLoaderData();
  const more = journalPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[55vh] min-h-[380px] w-full overflow-hidden">
        <img src={post.cover} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-black/30" />
        <div className="container-x relative flex h-full flex-col justify-end pb-12">
          <span className="chip chip-glass w-fit">
            <CalendarDays className="h-3 w-3" />
            {fmtDate(post.date)}
          </span>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.2rem,6vw,4rem)] font-extrabold leading-[0.98] tracking-tight text-balance">
            {post.title}
          </h1>
        </div>
      </section>

      {/* Body */}
      <article className="container-x py-14 md:py-20">
        <div className="mx-auto max-w-3xl">
          <Link
            to="/journal"
            className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-brand"
          >
            <ArrowLeft className="h-4 w-4" />
            All stories
          </Link>
          {post.blocks.map((b: Block, i: number) => renderBlock(b, i))}
        </div>
      </article>

      {/* More */}
      {more.length > 0 && (
        <section className="border-t border-border bg-card py-16">
          <div className="container-x">
            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">More from the road</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {more.map((p) => (
                <Link to="/journal/$slug" params={{ slug: p.slug }} key={p.slug} className="group card-surface">
                  <div className="card-media aspect-[16/10]">
                    <img src={p.cover} alt={p.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-bold leading-tight transition-colors group-hover:text-brand">
                      {p.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 font-display text-4xl font-bold">Story not found</h1>
        <Link to="/journal" className="btn btn-primary mt-8">Back to B/Vlog</Link>
      </section>
      <Footer />
    </div>
  );
}
