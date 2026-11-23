import { applyPageHead } from "@/lib/page-head";
import { usePageText } from "@/lib/use-page-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowRight, CalendarDays, ChevronRight } from "lucide-react";
import { listJournalPublic } from "@/lib/public.functions";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });



const listQuery = queryOptions({ queryKey: ["journal-list"], queryFn: () => listJournalPublic() });

export const Route = createFileRoute("/journal/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(listQuery);
  },
  head: ({ matches }) => applyPageHead("journal", ({
    meta: [
      { title: "B/Vlog — Funmoto ADVentures" },
      { name: "description", content: "Travelogues, route reports and stories from Croatia's roads, islands and mountains." },
      { property: "og:title", content: "B/Vlog — Funmoto ADVentures" },
      { property: "og:description", content: "Travelogues and route reports from Funmoto's Croatian motorcycle expeditions." },
      { property: "og:url", content: "/journal" },
    ],
    links: [{ rel: "canonical", href: "/journal" }],
  }), matches),
  component: Journal,
});

function Journal() {
  const pageText = usePageText("journal");
  const CATEGORIES = [
  { key: "all", label: pageText("Journal_categories_563") },
  { key: "ad-ventures-rtw-trips", label: pageText("Journal_categories_613") },
  { key: "blog", label: pageText("Journal_categories_664") },
  { key: "vlog", label: pageText("Journal_categories_698") },
];

  const { data } = useSuspenseQuery(listQuery);
  const [active, setActive] = useState("all");
  const counts = data.counts ?? {};
  const filtered = active === "all" ? data.posts : data.posts.filter((p) => p.category === active);
  const [featured, ...rest] = filtered;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="border-b border-border bg-card pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="container-x">
          <p className="eyebrow">{pageText("blog_vlog_text_1")}</p>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-balance">
            {pageText("blog_vlog_text_2")}<span className="text-brand">{pageText("blog_vlog_text_3")}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            {pageText("blog_vlog_text_4")}</p>
        </div>
      </section>

      <section className="container-x py-12 md:py-20">
        {/* Mobile category chips */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setActive(c.key)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                active === c.key ? "border-brand bg-brand text-white" : "border-border bg-card text-foreground"
              }`}
            >
              {c.label}
              <span className="ml-2 opacity-70">{counts[c.key] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 overflow-hidden rounded-2xl border border-border bg-card">
              <div className="bg-foreground px-5 py-4 font-display text-lg font-bold text-background">{pageText("latest_text_1")}</div>
              <ul>
                {CATEGORIES.map((c) => {
                  const isActive = active === c.key;
                  return (
                    <li key={c.key} className="border-t border-border first:border-t-0">
                      <button
                        onClick={() => setActive(c.key)}
                        className={`flex w-full items-center gap-3 px-5 py-4 text-left transition-colors ${
                          isActive ? "text-brand" : "hover:bg-muted/50"
                        }`}
                      >
                        <span className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-bold ${
                          isActive ? "bg-brand text-white" : "bg-muted text-muted-foreground"
                        }`}>
                          {counts[c.key] ?? 0}
                        </span>
                        <span className="flex-1 font-semibold">{c.label}</span>
                        <ChevronRight className={`h-4 w-4 ${isActive ? "text-brand" : "text-muted-foreground"}`} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Posts */}
          <div>
            {filtered.length === 0 ? (
              <p className="text-muted-foreground">{pageText("latest_text_2")}</p>
            ) : (
              <>
                {featured && (
                  <Link
                    to="/journal/$slug"
                    params={{ slug: featured.slug }}
                    className="group card-surface mb-8 grid overflow-hidden md:grid-cols-2"
                  >
                    <div className="card-media aspect-[16/10] md:aspect-auto md:h-full">
                      <img src={featured.cover} alt={featured.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                      <span className="absolute left-4 top-4 chip chip-glass">
                        <CalendarDays className="h-3 w-3" />
                        {fmtDate(featured.date)}
                      </span>
                      <span className="absolute right-4 top-4 chip chip-glass uppercase tracking-wide">{featured.categoryLabel}</span>
                    </div>
                    <div className="flex flex-1 flex-col justify-center p-7 md:p-10">
                      <span className="eyebrow text-brand">{pageText("latest_text_3")}</span>
                      <h2 className="mt-3 font-display text-2xl font-bold leading-tight transition-colors group-hover:text-brand md:text-4xl">
                        {featured.title}
                      </h2>
                      <p className="mt-4 text-muted-foreground line-clamp-4">{featured.excerpt}</p>
                      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                        {pageText("latest_text_4")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                )}

                <div className="grid gap-6 sm:grid-cols-2">
                  {rest.map((p) => (
                    <Link to="/journal/$slug" params={{ slug: p.slug }} key={p.slug} className="group card-surface">
                      <div className="card-media aspect-[16/10]">
                        <img src={p.cover} alt={p.title} loading="lazy" className="h-full w-full object-cover cinematic-img" />
                        <span className="absolute left-4 top-4 chip chip-glass">
                          <CalendarDays className="h-3 w-3" />
                          {fmtDate(p.date)}
                        </span>
                        <span className="absolute right-4 top-4 chip chip-glass uppercase tracking-wide">{p.categoryLabel}</span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <h2 className="font-display text-xl font-bold leading-tight transition-colors group-hover:text-brand md:text-2xl">
                          {p.title}
                        </h2>
                        <p className="mt-3 flex-1 text-muted-foreground line-clamp-3">{p.excerpt}</p>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                          {pageText("latest_text_5")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
