import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listSubmissionsAdmin } from "@/lib/admin.functions";
import { listCustomersAdmin, updateInquiryAdmin } from "@/lib/dashboard.functions";
import { adminHead } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Check, MessageSquare } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/admin/customers")({ component: CustomersAdmin, head: () => adminHead("Customers & inquiries") });
function CustomersAdmin() {
 const getCustomers = useServerFn(listCustomersAdmin), getInquiries = useServerFn(listSubmissionsAdmin), update = useServerFn(updateInquiryAdmin);
 const customers = useQuery({ queryKey: ["admin-customers"], queryFn: () => getCustomers() });
 const inquiries = useQuery({ queryKey: ["admin-submissions"], queryFn: () => getInquiries() });
 const qc = useQueryClient();
 const [tab,setTab] = useState("inquiries"), [search,setSearch] = useState("");
 const mutate = useMutation({ mutationFn: (data: { id: string; status: "new" | "replied" | "closed" }) => update({ data }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-submissions"] }); qc.invalidateQueries({ queryKey: ["admin-overview"] }); toast.success("Inquiry updated"); }, onError: e => toast.error(e.message) });
 const query = tab === "inquiries" ? inquiries : customers;
 return <div><PageHeader title="Customers & inquiries" /><div className="mb-4 grid grid-cols-2 gap-2"><Button variant={tab === "inquiries" ? "default" : "outline"} onClick={() => setTab("inquiries")}>Inquiries · {inquiries.data?.length ?? 0}</Button><Button variant={tab === "customers" ? "default" : "outline"} onClick={() => setTab("customers")}>Customers · {customers.data?.length ?? 0}</Button></div><Input aria-label="Search customers and inquiries" placeholder="Search name or email" className="mb-5" value={search} onChange={e => setSearch(e.target.value)} /><QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} />
 <div className="space-y-3">{tab === "inquiries" ? (inquiries.data ?? []).filter(s => JSON.stringify(s.payload).toLowerCase().includes(search.toLowerCase())).map(s => { const p = s.payload as Record<string,string>; return <article key={s.id} className="border bg-background p-4"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="text-lg">{p.name || s.email || "Inquiry"}</h2><span className="text-xs text-muted-foreground">{s.status}</span></div><p className="mt-1 text-xs text-muted-foreground">{new Date(s.created_at).toLocaleDateString()}</p>{p.dates && <p className="mt-3 text-sm">Dates: {p.dates}</p>}<p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{p.message || p.notes || ""}</p><div className="mt-4 flex flex-wrap gap-2">{s.email && <Button asChild variant="outline"><a href={`mailto:${s.email}`}><Mail className="size-4" />Reply</a></Button>}<Button variant="ghost" disabled={mutate.isPending} onClick={() => mutate.mutate({ id: s.id, status: s.status === "closed" ? "new" : "closed" })}><Check className="size-4" />{s.status === "closed" ? "Reopen" : "Mark handled"}</Button></div></article>; }) : (customers.data ?? []).filter(c => `${c.full_name} ${c.email}`.toLowerCase().includes(search.toLowerCase())).map(c => <article key={c.id} className="border bg-background p-4"><h2 className="text-lg">{c.full_name}</h2><p className="mt-2 break-words text-sm text-muted-foreground">{c.email}</p><p className="mt-2 text-sm">{c.country} {c.license_class && `· Licence ${c.license_class}`}</p><div className="mt-4 flex gap-2"><Button asChild variant="outline"><a href={`mailto:${c.email}`}><Mail className="size-4" />Email</a></Button>{c.phone && <Button asChild variant="outline"><a href={`tel:${c.phone}`}><Phone className="size-4" />Call</a></Button>}</div>{c.notes && <p className="mt-3 whitespace-pre-wrap text-sm">{c.notes}</p>}</article>)}</div>{!query.isLoading && !query.error && !(query.data?.length) && <p className="py-10 text-sm text-muted-foreground">No {tab} yet.</p>}</div>;
}
