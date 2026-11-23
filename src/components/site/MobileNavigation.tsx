import { usePageText } from "@/lib/use-page-content";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SITE_NAV } from "@/lib/site-navigation";



export function MobileNavigation({ onDark }: { onDark: boolean }) {
  const pageText = usePageText("shared");
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={pageText("mobile_navigation_text_1")} title={pageText("mobile_navigation_text_2")}
          className={`size-11 lg:hidden [&_svg]:size-6 ${onDark ? "text-bone hover:bg-bone/10 hover:text-bone" : "text-foreground hover:bg-muted hover:text-foreground"}`}>
          <Menu />
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}
        className="mobile-navigation fixed inset-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden border-0 bg-bone p-0 text-charcoal shadow-none [&>button]:right-5 [&>button]:top-3 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:text-charcoal [&>button]:opacity-100 [&>button]:hover:bg-brand-soft [&>button>svg]:size-6">
        <DialogTitle className="sr-only">{pageText("mobile_navigation_text_3")}</DialogTitle>
        <div className="flex h-16 shrink-0 items-center border-b border-charcoal/10 px-5 sm:h-20 sm:px-8">
          <Link to="/" onClick={() => setOpen(false)} aria-label={pageText("mobile_navigation_text_4")}>
            <img src={pageText("mobile_navigation_image_1")} alt={pageText("mobile_navigation_text_5")} className="h-9 w-auto" />
          </Link>
        </div>
        <div className="mobile-navigation-body flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 sm:px-8">
          <nav aria-label={pageText("mobile_navigation_text_6")} className="my-auto py-5 sm:py-7">
            {SITE_NAV.map((item, index) => {
              const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link key={item.to} to={item.to} onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`mobile-navigation-link group flex min-h-14 items-center gap-4 border-b border-charcoal/10 py-2.5 transition-colors last:border-b-0 sm:min-h-16 ${active ? "text-brand" : "text-charcoal hover:text-brand"}`}>
                  <span aria-hidden="true" className="w-5 shrink-0 font-mono text-[10px] text-charcoal/45">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1 font-display text-3xl font-extrabold leading-none sm:text-4xl">{pageText(`nav_label_${index}`)}</span>
                  <ArrowUpRight aria-hidden="true" className={`size-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 ${active ? "opacity-100" : "opacity-30 group-hover:opacity-100"}`} />
                </Link>
              );
            })}
          </nav>
          <div className="mobile-navigation-footer shrink-0 pb-6">
            <Button asChild size="lg" className="group h-14 w-full justify-between px-5 text-base font-semibold shadow-none">
              <Link to="/tours" onClick={() => setOpen(false)}>{pageText("mobile_navigation_text_7")}<ArrowRight className="transition-transform group-hover:translate-x-1" /></Link>
            </Button>
            <div className="relative mt-4 h-24 overflow-hidden bg-charcoal sm:h-32">
              <img src={pageText("mobile_navigation_image_2")} alt={pageText("mobile_navigation_text_8")} className="mobile-navigation-photo h-full w-full object-cover object-center" />
              <div className="absolute inset-0 bg-charcoal/40" />
              <p className="absolute inset-x-5 bottom-4 font-display text-lg font-bold leading-tight text-bone">{pageText("mobile_navigation_text_9")}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}