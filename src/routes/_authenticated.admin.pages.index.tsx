import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPagesAdmin } from "@/lib/admin.functions";
import { adminHead } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";
import { Button } from "@/components/ui/button";
import { Pencil, FileText } from "lucide-react";
export const Route = createFileRoute("/_authenticated/admin/pages/")({ component: PagesAdmin, head: () => adminHead("Pages") });
function PagesAdmin() {
 const get = useServerFn(listPagesAdmin), query = useQuery({ queryKey: ["admin-pages"], queryFn: () => get() });
 return <div><PageHeader title="Pages" /><QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} /><div className="space-y-3">{query.data?.map(p => <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border bg-background p-4"><div className="min-w-0"><h2 className="text-lg">{p.title}</h2><p className="mt-2 text-xs text-muted-foreground">/{p.slug} · {new Date(p.updated_at).toLocaleDateString()}</p></div><Button asChild variant="outline"><Link to="/admin/pages/$slug" params={{ slug: p.slug }}><Pencil className="size-4" />Edit</Link></Button></div>)}</div></div>;
}
