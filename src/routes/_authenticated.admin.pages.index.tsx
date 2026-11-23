import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPagesAdmin } from "@/lib/admin.functions";
import { adminHead } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";
import { Button } from "@/components/ui/button";
import { Pencil, FileText } from "lucide-react";
import { PAGE_CATALOG } from "@/lib/page-catalog";
export const Route = createFileRoute("/_authenticated/admin/pages/")({ component: PagesAdmin, head: () => adminHead("Pages") });
function PagesAdmin() {
 const get = useServerFn(listPagesAdmin), query = useQuery({ queryKey: ["admin-pages"], queryFn: () => get() });
 return <div><PageHeader title="Pages" /><QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} /><div className="space-y-3">{Object.entries(PAGE_CATALOG).map(([slug, page]) => <div key={slug} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border bg-background p-4"><div className="min-w-0"><h2 className="break-words text-lg">{page.title}</h2><p className="mt-2 text-xs text-muted-foreground">{[...new Set(page.fields.map(f => f.section))].length} sections</p></div><Button asChild variant="outline"><Link to="/admin/pages/$slug" params={{ slug }}><Pencil className="size-4" />Edit</Link></Button></div>)}</div><div className="mt-8 flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/admin/tours">Individual tours</Link></Button><Button asChild variant="outline"><Link to="/admin/bikes">Individual motorcycles</Link></Button><Button asChild variant="outline"><Link to="/admin/journal">Individual articles</Link></Button><Button asChild variant="outline"><Link to="/admin/settings">Contact & social settings</Link></Button></div></div>;
}
