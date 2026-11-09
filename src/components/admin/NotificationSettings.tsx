import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Smartphone } from "lucide-react";
import {
  getNotificationPrefs,
  saveNotificationPrefs,
  savePushSubscription,
  deletePushSubscription,
  getPushConfiguration,
  testPushNotification,
} from "@/lib/push.functions";
import {
  isPushSupported,
  isStandalone,
  subscribeToPush,
  unsubscribeFromPush,
  getExistingSubscription,
} from "@/lib/push-client";

type Prefs = { enabled: boolean; on_booking: boolean; on_email: boolean; on_comment: boolean; on_inquiry: boolean };

const ROWS: { key: keyof Prefs; label: string; desc: string }[] = [
  { key: "on_booking", label: "Bookings", desc: "New requests and payment confirmations" },
  { key: "on_email", label: "New emails", desc: "When new mail arrives in the inbox" },
  { key: "on_inquiry", label: "Contact inquiries", desc: "When someone fills the contact form" },
  { key: "on_comment", label: "Blog comments", desc: "Unavailable — this site does not have comments yet" },
];

export function NotificationSettings() {
  const fetchPrefs = useServerFn(getNotificationPrefs);
  const savePrefs = useServerFn(saveNotificationPrefs);
  const saveSub = useServerFn(savePushSubscription);
  const delSub = useServerFn(deletePushSubscription);
  const configFn = useServerFn(getPushConfiguration);
  const testFn = useServerFn(testPushNotification);
  const config = useQuery({ queryKey: ["push-configuration"], queryFn: () => configFn() });

  const { data, refetch } = useQuery({ queryKey: ["notification-prefs"], queryFn: () => fetchPrefs() });
  const [prefs, setPrefs] = useState<Prefs>({ enabled: true, on_booking: true, on_email: true, on_comment: true, on_inquiry: true });
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const supported = isPushSupported();
  const standalone = isStandalone();

  useEffect(() => {
    if (data?.prefs) setPrefs(data.prefs as Prefs);
  }, [data]);

  useEffect(() => {
    getExistingSubscription().then((s) => setSubscribed(!!s)).catch(() => {});
  }, []);

  async function enable() {
    setBusy(true);
    try {
      const sub = await subscribeToPush(config.data?.publicKey ?? "");
      await saveSub({ data: { ...sub, userAgent: navigator.userAgent } });
      setSubscribed(true);
      toast.success("Notifications enabled on this device");
    } catch (e: any) {
      toast.error(e.message || "Could not enable notifications");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const endpoint = await unsubscribeFromPush();
      if (endpoint) await delSub({ data: { endpoint } });
      setSubscribed(false);
      toast.success("Notifications turned off on this device");
    } catch (e: any) {
      toast.error(e.message || "Could not disable");
    } finally {
      setBusy(false);
    }
  }

  async function update(next: Prefs) {
    const previous = prefs;
    setPrefs(next);
    try {
      await savePrefs({ data: next });
      refetch();
    } catch (e: any) {
      setPrefs(previous);
      toast.error(e.message || "Save failed");
    }
  }

  return (
    <section className="mt-8 border-t border-border pt-6">
      <div className="flex items-center gap-2">
        <Bell className="size-5 text-brand" />
        <h2 className="font-display text-2xl">Push notifications</h2>
      </div>
      {config.error && <p role="alert" className="mt-3 text-sm text-destructive">{config.error.message}</p>}

      {!supported ? (
        <p className="mt-6 text-sm text-muted-foreground">
          This browser doesn't support push notifications. {standalone ? "" : "Install the app to your home screen and open it from there."}
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <Smartphone className="size-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-sm">This device</p>
                <p className="text-xs text-muted-foreground">
                  {subscribed ? "Notifications are active here" : "Enable to receive pushes on this device"}
                  {data?.deviceCount ? ` · ${data.deviceCount} device(s) registered` : ""}
                </p>
              </div>
            </div>
            {subscribed ? (
              <Button variant="outline" size="sm" onClick={disable} disabled={busy}>
                <BellOff className="size-4 mr-1" /> Turn off
              </Button>
            ) : (
              <Button size="sm" onClick={enable} disabled={busy || !config.data?.configured}>
                <Bell className="size-4 mr-1" /> Enable
              </Button>
            )}
          </div>
          {subscribed && <Button variant="outline" className="mt-3" disabled={busy} onClick={async () => {
            setBusy(true);
            try { const result = await testFn(); if (result.delivered) toast.success("Test notification sent"); else toast.error(result.devices ? "The notification could not be delivered" : "Enable booking alerts and register this device first"); }
            catch (error) { toast.error(error instanceof Error ? error.message : "Test failed"); }
            finally { setBusy(false); }
          }}>Send test notification</Button>}

          <div className="mt-5 space-y-1">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 border-b border-border">
              <div>
                <p className="font-medium text-sm">All notifications</p>
                <p className="text-xs text-muted-foreground">Master switch for every alert below</p>
              </div>
              <Switch aria-label="All notifications" checked={prefs.enabled} onCheckedChange={(v) => update({ ...prefs, enabled: v })} />
            </div>
            {ROWS.map((r) => (
              <div key={r.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 border-b border-border last:border-0">
                <div>
                  <p className="font-medium text-sm">{r.label}</p>
                  <p className="text-xs text-muted-foreground">{r.desc}</p>
                </div>
                <Switch
                  checked={prefs[r.key] as boolean}
                  aria-label={r.label}
                  disabled={!prefs.enabled || r.key === "on_comment"}
                  onCheckedChange={(v) => update({ ...prefs, [r.key]: v })}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
