import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Share, Plus } from "lucide-react";
import { isStandalone } from "@/lib/push-client";

const DISMISS_KEY = "funmoto-install-dismissed";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as any).MSStream;
}

export function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (localStorage.getItem(DISMISS_KEY)) return;

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      setOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    // iOS has no beforeinstallprompt — show manual instructions.
    if (isIOS()) {
      setIos(true);
      const t = setTimeout(() => setOpen(true), 800);
      return () => {
        window.removeEventListener("beforeinstallprompt", onBIP);
        clearTimeout(t);
      };
    }

    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setOpen(false);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    dismiss();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? dismiss() : setOpen(v))}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl flex items-center gap-2">
            <Download className="size-5 text-brand" /> Install Funmoto
          </DialogTitle>
          <DialogDescription>
            Add Funmoto to your home screen for one-tap access and push notifications for
            bookings, emails and more — right on your phone.
          </DialogDescription>
        </DialogHeader>

        {ios ? (
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="flex items-center gap-2">
              1. Tap <Share className="size-4 inline" /> <strong>Share</strong> in Safari.
            </p>
            <p className="flex items-center gap-2">
              2. Choose <Plus className="size-4 inline" /> <strong>Add to Home Screen</strong>.
            </p>
            <p>3. Open Funmoto from your home screen, then enable notifications in Settings.</p>
          </div>
        ) : null}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={dismiss}>Not now</Button>
          {!ios && deferred ? <Button onClick={install}>Install app</Button> : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
