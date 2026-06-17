import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPagesAdmin } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/pages/")({
  component: PagesAdmin,
});

function PagesAdmin() {
  const fetchPages = useServerFn(listPagesAdmin);
  const { data, isLoading } = useQuery({ queryKey: ["admin-pages"], queryFn: () => fetchPages() });

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl">Pages</h1>
      <p className="text-muted-foreground text-sm mt-1">
        Editable copy for Home, About, Contact. Each page exposes named text blocks the public site reads from the
        database — anything not overridden falls back to the in-code default.
      </p>
      <div className="mt-6 border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">SEO title</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>}
            {!isLoading && (data?.length ?? 0) === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                No pages stored yet. Public pages currently render from code; CMS rows appear here once seeded.
              </td></tr>
            )}
            {data?.map((p: any) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-3 font-mono">/{p.slug}</td>
                <td className="px-4 py-3">{p.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.seo_title ?? "—"}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(p.updated_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <Button asChild size="sm" variant="outline">
                    <Link to="/admin/pages/$slug" params={{ slug: p.slug }}>
                      <Pencil className="size-3 mr-1" /> Edit
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}