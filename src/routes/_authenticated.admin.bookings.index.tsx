import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listBookingsAdmin } from "@/lib/booking.functions";
import { adminHead, money, shortDate } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CalendarRange, Users, ChevronRight, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/bookings/")({ component: BookingsAdmin, head: () => adminHead("Bookings") });
function BookingsAdmin() {
  const get = useServerFn(listBookingsAdmin);
  const query = useQuery({ queryKey: ["admin-bookings"], queryFn: () => get() });
  const [search, setSearch] = useState(""), [filter, setFilter] = useState("all");
  const bookings = (query.data ?? []).filter(b => (filter === "all" || b.status === filter) && `${b.code} ${b.type} ${b.start_date}`.toLowerCase().includes(search.toLowerCase()));
  return <div><PageHeader title="Bookings" subtitle={`${query.data?.length ?? 0} reservations`} /><div className="relative mb-4"><Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><Input aria-label="Search bookings" className="pl-10" placeholder="Search reference or date" value={search} onChange={e => setSearch(e.target.value)} /></div><div className="mb-5 flex gap-2 overflow-x-auto pb-1">{["all", "pending", "confirmed", "completed", "cancelled", "refunded"].map(status => <Button key={status} variant={filter === status ? "default" : "outline"} className="shrink-0 capitalize" onClick={() => setFilter(status)}>{status}</Button>)}</div><QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} /><div className="grid gap-3 lg:grid-cols-2">{bookings.map(b => <Link key={b.id} to="/admin/bookings/$id" params={{ id: b.id }} className="min-w-0 border bg-background p-4 transition-colors hover:border-primary"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><p className="font-mono text-sm font-bold">{b.code}</p><span className={`px-2 py-1 text-xs capitalize ${b.status === "pending" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{b.status}</span></div><p className="mt-2 text-sm capitalize text-muted-foreground">{b.type.replaceAll("_", " ")}</p><div className="mt-4 flex items-start gap-2 text-sm"><CalendarRange className="size-4 shrink-0 text-primary" /><span>{shortDate(b.start_date)} → {shortDate(b.end_date)}</span></div><div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t pt-3"><span className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="size-4" />{b.party_size} riders</span><span className="flex items-center gap-2 font-semibold">{money(b.total_cents, b.currency)}<ChevronRight className="size-4" /></span></div></Link>)}</div>{!query.isLoading && !query.error && !bookings.length && <p className="py-10 text-center text-sm text-muted-foreground">No bookings match.</p>}</div>;
}
