import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { getJournalPostPublic, listJournalPublic } from "@/lib/public.functions";
import { ChapterContent } from "@/components/site/ChapterContent";

const postQuery = (slug: string) =>
  queryOptions({
    queryKey: ["journal-post", slug],
    queryFn: () => getJournalPostPublic({ data: { slug } }),
  });
const listQuery = queryOptions({ queryKey: ["journal-list"], queryFn: () => listJournalPublic() });

export const Route = createFileRoute("/journal/$slug")({
  loader: async ({ params, context }) => {
    const post = await context.queryClient.ensureQueryData(postQuery(params.slug));
    if (!post) throw notFound();
    context.queryClient.ensureQueryData(listQuery);
    return { post };
  },
  head: ({ loaderData , matches }) => {
    const p = loaderData?.post;
    if (!p) return {};
    const desc = (p.seoDescription ?? p.excerpt ?? "").slice(0, 155);
    return applyPageHead("journal_template", {
      meta: [
        { title: p.seoTitle ?? `${p.title} — Funmoto ADVentures` },
        { name: "description", content: desc },
        { property: "og:title", content: p.title },
        { property: "og:description", content: desc },
        { property: "og:image", content: p.ogImage ?? p.cover },
        { property: "og:url", content: `/journal/${p.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: p.ogImage ?? p.cover },
      ],
      links: [{ rel: "canonical", href: `/journal/${p.slug}` }],
    }, matches);
  },
  component: Post,
  notFoundComponent: NotFound,
  errorComponent: () => <NotFound />,
});

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function Post() {
  const pageText = usePageText("journal_template");
  const { slug } = Route.useParams();
  const { data: post } = useSuspenseQuery(postQuery(slug));
  const { data: list } = useSuspenseQuery(listQuery);
  if (!post) return <NotFound />;
  const more = (list?.posts ?? []).filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[55vh] min-h-[380px] w-full overflow-hidden">
        <img src={post.cover} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-black/30" />
        <div className="container-x relative flex h-full flex-col justify-end pb-12">
          <div className="flex items-center gap-2">
            <span className="chip chip-glass w-fit">
              <CalendarDays className="h-3 w-3" />
              {fmtDate(post.date)}
            </span>
            <span className="chip chip-glass w-fit uppercase tracking-wide">{post.categoryLabel}</span>
          </div>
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
            {pageText("article_navigation_text_1")}</Link>
          {post.chapters.map((c, i) => (
            <ChapterContent key={i} chapter={c} />
          ))}
        </div>
      </article>

      {/* More */}
      {more.length > 0 && (
        <section className="border-t border-border bg-card py-16">
          <div className="container-x">
            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{pageText("article_navigation_text_2")}</h2>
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
  const pageText = usePageText("journal_template");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="eyebrow">{pageText("404_text_1")}</p>
        <h1 className="mt-4 font-display text-4xl font-bold">{pageText("404_text_2")}</h1>
        <Link to="/journal" className="btn btn-primary mt-8">{pageText("404_text_3")}</Link>
      </section>
      <Footer />
    </div>
  );
}
