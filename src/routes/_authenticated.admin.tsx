import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { QueryState } from "@/components/admin/QueryState";
import { supabase } from "@/integrations/supabase/client";
import { getMyRoles, getAdminOverview } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { InstallPrompt } from "@/components/admin/InstallPrompt";
import {
  LayoutDashboard, Compass, Bike, CalendarRange, Users, Image as ImageIcon,
  FileText, Settings, LogOut, BookOpen, Mail, MoreHorizontal, ExternalLink,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
  head: () => ({ meta: [{ title: "Admin · Funmoto" }, { name: "robots", content: "noindex" }] }),
});

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean; badge?: number };

/* Primary thumb-zone destinations — the tour guide's daily tasks. */
const PRIMARY: NavItem[] = [
  { to: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
  { to: "/admin/mail", label: "Mail", icon: Mail },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarRange },
  { to: "/admin/journal", label: "Blog / Vlog", icon: BookOpen },
];

/* Everything else lives behind "More". */
const SECONDARY: NavItem[] = [
  { to: "/admin/tours", label: "Tours", icon: Compass },
  { to: "/admin/bikes", label: "Bikes", icon: Bike },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/media", label: "Media", icon: ImageIcon },
  { to: "/admin/pages", label: "Pages", icon: FileText },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const ALL: NavItem[] = [...PRIMARY, ...SECONDARY];

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.to : pathname.startsWith(item.to);
}

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [moreOpen, setMoreOpen] = useState(false);
  const fetchRoles = useServerFn(getMyRoles);
  const fetchOverview = useServerFn(getAdminOverview);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["my-roles"], queryFn: () => fetchRoles() });
  const { data: overview } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => fetchOverview(),
    refetchInterval: 60_000,
    enabled: !!data?.roles.some(r => ["owner", "staff", "guide"].includes(r)),
  });
  const unread = overview?.unreadMail ?? 0;

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  }

  const roles = data?.roles ?? [];
  if (error) return <main className="p-6"><QueryState error={error} retry={() => refetch()} /></main>;
  const allowed = roles.some((r) => ["owner", "staff", "guide"].includes(r));

  if (!allowed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl mb-2">No admin access</h1>
          <p className="text-muted-foreground mb-6">
            Your account doesn't have a crew role yet. Ask the owner to grant you access.
          </p>
          <Button asChild variant="outline"><Link to="/">Back to site</Link></Button>
        </div>
      </main>
    );
  }

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();
    if (error) { toast.error(error.message); return; }
    navigate({ to: "/login" });
  }

  const moreActive = SECONDARY.some((i) => isActive(pathname, i));

  return (
    <div className="admin-shell min-h-[100dvh] bg-muted/30">
      <InstallPrompt />
      {/* ===== Desktop sidebar (md+) ===== */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 border-r bg-background z-30">
        <div className="flex h-16 items-center px-6 border-b">
          <Link to="/admin" className="flex items-center gap-2">
            <img src="/logo.svg" alt="Funmoto" className="h-10 w-10 object-contain" />
            <span className="font-display text-lg">Admin</span>
          </Link>
        </div>
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {ALL.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            const badge = item.to === "/admin/mail" ? unread : 0;
            return (
              <Link
                key={item.to}
                to={item.to as never}
                className={`flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                  active ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span className="flex-1">{item.label}</span>
                {badge > 0 && (
                  <span className="bg-primary text-primary-foreground text-[0.65rem] font-bold px-1.5 py-0.5 leading-none">{badge}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t">
          <Button variant="ghost" onClick={handleSignOut} className="w-full justify-start gap-3">
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </aside>

      {/* ===== Mobile top bar ===== */}
      <header className="lg:hidden sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 h-14 border-b bg-background/95 backdrop-blur">
        <Link to="/admin" className="flex items-center">
          <img src="/logo.svg" alt="Funmoto" className="h-10 w-10 object-contain" />
        </Link>
        <div className="flex items-center gap-1">
          <Button asChild variant="ghost" size="icon" aria-label="View site" title="View site"><Link to="/"><ExternalLink className="size-4" /></Link></Button>
          <Button variant="ghost"
            onClick={handleSignOut}
            className="gap-1.5 text-xs text-destructive"
          >
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </header>

      {/* ===== Content ===== */}
      <main className="lg:pl-60 min-w-0">
        <div className="admin-content p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* ===== Mobile bottom navigation ===== */}
      <nav aria-label="Crew navigation" className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {PRIMARY.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            const badge = item.to === "/admin/mail" ? unread : 0;
            return (
              <Link
                key={item.to}
                to={item.to as never}
                aria-current={active ? "page" : undefined}
                className={`relative min-w-0 flex flex-col items-center justify-center gap-1 h-16 text-[0.65rem] font-medium transition-colors ${
                  active ? "text-brand" : "text-muted-foreground"
                }`}
              >
                <span className="relative">
                  <Icon className="size-[1.35rem]" strokeWidth={active ? 2.4 : 1.9} />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[1.05rem] h-[1.05rem] px-1 grid place-items-center bg-primary text-primary-foreground text-[0.6rem] font-bold leading-none">
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            );
          })}

          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost"
                className={`flex flex-col items-center justify-center gap-1 h-16 text-[0.65rem] font-medium transition-colors ${
                  moreActive ? "text-brand" : "text-muted-foreground"
                }`}
              >
                <MoreHorizontal className="size-[1.35rem]" strokeWidth={moreActive ? 2.4 : 1.9} />
                More
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="admin-dialog pb-[calc(env(safe-area-inset-bottom)+1rem)]">
              <SheetHeader className="text-left">
                <SheetTitle className="font-display text-xl">Manage</SheetTitle>
              </SheetHeader>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {SECONDARY.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item);
                  return (
                    <Link
                      key={item.to}
                      to={item.to as never}
                      onClick={() => setMoreOpen(false)}
                      className={`flex flex-col items-center justify-center gap-2 aspect-square border text-xs font-medium transition-colors ${
                        active ? "bg-foreground text-background border-foreground" : "bg-card hover:bg-muted"
                      }`}
                    >
                      <Icon className="size-6" strokeWidth={1.9} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
              <Button variant="outline"
                onClick={handleSignOut}
                className="mt-4 w-full flex items-center justify-center gap-2 h-12 border text-sm font-medium hover:bg-muted"
              >
                <LogOut className="size-4" /> Sign out
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </div>
  );
}