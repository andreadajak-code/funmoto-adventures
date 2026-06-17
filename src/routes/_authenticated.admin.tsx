import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getMyRoles } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Menu, X, LayoutDashboard, Compass, Bike, CalendarRange, Users, Image as ImageIcon, FileText, Settings, LogOut, BookOpen, Mail } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
  head: () => ({ meta: [{ title: "Admin · Funmoto" }, { name: "robots", content: "noindex" }] }),
});

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const NAV: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/mail", label: "Mail", icon: Mail },
  { to: "/admin/tours", label: "Tours", icon: Compass },
  { to: "/admin/bikes", label: "Bikes", icon: Bike },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarRange },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/journal", label: "B/Vlog", icon: BookOpen },
  { to: "/admin/media", label: "Media", icon: ImageIcon },
  { to: "/admin/pages", label: "Pages", icon: FileText },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const fetchRoles = useServerFn(getMyRoles);
  const { data, isLoading } = useQuery({
    queryKey: ["my-roles"],
    queryFn: () => fetchRoles(),
  });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  }

  const roles = data?.roles ?? [];
  const allowed = roles.some((r) => ["owner", "staff", "guide"].includes(r));

  if (!allowed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-3xl mb-2">No admin access</h1>
          <p className="text-muted-foreground mb-6">
            Your account doesn't have a crew role yet. Ask the owner to grant you access.
          </p>
          <Button asChild variant="outline"><Link to="/">Back to site</Link></Button>
        </div>
      </main>
    );
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile topbar */}
      <div className="md:hidden flex items-center justify-between px-4 h-14 border-b bg-background">
        <Link to="/admin" className="font-serif text-lg">Funmoto · Admin</Link>
        <button onClick={() => setOpen((o) => !o)} className="p-2" aria-label="Menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div className="flex">
        <aside
          className={`${open ? "block" : "hidden"} md:block w-full md:w-60 md:min-h-screen md:sticky md:top-0 border-r bg-background`}
        >
          <div className="hidden md:flex h-16 items-center px-6 border-b">
            <Link to="/admin" className="font-serif text-lg">Funmoto · Admin</Link>
          </div>
          <nav className="p-3 space-y-1">
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to as never}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors ${
                    active ? "bg-foreground text-background" : "hover:bg-muted text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="p-3 border-t mt-auto">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md hover:bg-muted"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}