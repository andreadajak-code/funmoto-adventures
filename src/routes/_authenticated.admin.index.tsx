import { adminHead } from "@/lib/admin-ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { QueryState } from "@/components/admin/QueryState";
import { Button } from "@/components/ui/button";
import { getAdminOverview } from "@/lib/admin.functions";
import {
  Mail, CalendarRange, Compass, Bike, Plus, ChevronRight, Inbox, Clock, MessageSquare,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
  head: () => adminHead("Crew desk"),
});

function fmtMoney(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(0)} ${currency}`;
  }
}

function fmtDate(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const h = Math.floor(diff / 3.6e6);
  if (h < 1) return "just now";
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-primary/10 text-primary",
  confirmed: "bg-success/10 text-success",
  cancelled: "bg-muted text-muted-foreground",
  completed: "bg-muted text-muted-foreground",
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const fetchOverview = useServerFn(getAdminOverview);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["admin-overview"], queryFn: () => fetchOverview() });

  const quickActions = [
    { to: "/admin/mail", label: "Inbox", icon: Mail, count: data?.unreadMail ?? 0, accent: true },
    { to: "/admin/bookings", label: "Bookings", icon: CalendarRange, count: data?.pendingBookings ?? 0 },
    { to: "/admin/tours", label: "Tours", icon: Compass },
    { to: "/admin/bikes", label: "Bikes", icon: Bike },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <header>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{greeting()}</p>
        <h1 className="font-display text-3xl mt-1">Crew desk</h1>
      </header>

      <QueryState loading={isLoading} error={error} retry={() => refetch()} />
      {/* Priority strip: unread mail + pending bookings */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/admin/mail" className="border bg-background p-4 flex flex-col gap-4 justify-between min-h-[132px] active:scale-[0.98] transition-transform">
          <div className="flex items-center justify-between text-muted-foreground">
            <Inbox className="size-5" />
            <ChevronRight className="size-4" />
          </div>
          <div>
            <div className="font-display text-3xl leading-none">{data?.unreadMail ?? "—"}</div>
            <div className="text-xs text-muted-foreground mt-1">Unread emails</div>
          </div>
        </Link>
        <Link to="/admin/bookings" className="border bg-background p-4 flex flex-col gap-4 justify-between min-h-[132px] active:scale-[0.98] transition-transform">
          <div className="flex items-center justify-between text-muted-foreground">
            <Clock className="size-5" />
            <ChevronRight className="size-4" />
          </div>
          <div>
            <div className="font-display text-3xl leading-none">{data?.pendingBookings ?? "—"}</div>
            <div className="text-xs text-muted-foreground mt-1">Pending bookings</div>
          </div>
        </Link>
      </div>

      {/* Quick actions */}
      <section>
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Quick actions</h2>
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.to}
                to={a.to as never}
                className={`relative flex flex-col items-center justify-center gap-2 aspect-square border text-xs font-medium active:scale-95 transition-transform ${
                  a.accent ? "bg-primary text-primary-foreground border-brand" : "bg-card hover:bg-muted"
                }`}
              >
                {a.count ? (
                  <span className={`absolute top-1.5 right-1.5 min-w-[1.05rem] h-[1.05rem] px-1 grid place-items-center text-[0.6rem] font-bold ${a.accent ? "bg-background text-primary" : "bg-primary text-primary-foreground"}`}>
                    {a.count > 9 ? "9+" : a.count}
                  </span>
                ) : null}
                <Icon className="size-6" strokeWidth={1.9} />
                {a.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent bookings */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Recent bookings</h2>
          <Link to="/admin/bookings" className="text-xs text-brand font-medium">All</Link>
        </div>
        <div className="border bg-card divide-y">
          {(data?.recentBookings ?? []).length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">No bookings yet.</p>
          )}
          {(data?.recentBookings ?? []).map((b) => (
            <Link key={b.id} to="/admin/bookings/$id" params={{ id: b.id }} className="flex items-center gap-3 p-3.5 active:bg-muted transition-colors">
              <div className="grid size-10 shrink-0 place-items-center bg-muted">
                <CalendarRange className="size-5 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm truncate">{b.code}</span>
                  <span className={`chip ${STATUS_STYLES[b.status] ?? "bg-muted text-muted-foreground"}`}>{b.status}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate">
                  {b.type} · {fmtDate(b.start_date)}
                </div>
              </div>
              <div className="text-sm font-medium shrink-0">{fmtMoney(b.total_cents, b.currency)}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent inquiries */}
      <section>
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Latest inquiries</h2>
        <div className="border bg-card divide-y">
          {(data?.recentInquiries ?? []).length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">No inquiries yet.</p>
          )}
          {(data?.recentInquiries ?? []).map((s: any) => {
            const p = s.payload ?? {};
            const who = p.name || p.full_name || s.email || p.email || "Anonymous";
            const msg = p.message || p.subject || p.note || s.form_type || "—";
            return (
              <Link to="/admin/customers" key={s.id} className="flex items-start gap-3 p-3.5">
                <div className="grid size-10 shrink-0 place-items-center bg-muted">
                  <MessageSquare className="size-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm truncate">{who}</span>
                    <span className="text-[0.7rem] text-muted-foreground shrink-0">{timeAgo(s.created_at)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{msg}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Add new */}
      <Link
        to="/admin/tours"
        className="flex items-center justify-center gap-2 h-12 border border-dashed text-sm font-medium text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
      >
        <Plus className="size-4" /> Create something new
      </Link>
    </div>
  );
}