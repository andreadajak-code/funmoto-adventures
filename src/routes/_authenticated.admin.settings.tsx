import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getSiteSettings, saveSiteSettings } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { NotificationSettings } from "@/components/admin/NotificationSettings";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsAdmin,
});

const FIELDS: { key: string; label: string; type?: "text" | "url" | "email" | "textarea" }[] = [
  { key: "brand_name", label: "Brand name" },
  { key: "contact_email", label: "Contact email", type: "email" },
  { key: "contact_phone", label: "Phone" },
  { key: "contact_whatsapp", label: "WhatsApp" },
  { key: "address", label: "Address" },
  { key: "city", label: "City" },
  { key: "country", label: "Country" },
  { key: "instagram_url", label: "Instagram URL", type: "url" },
  { key: "facebook_url", label: "Facebook URL", type: "url" },
  { key: "youtube_url", label: "YouTube URL", type: "url" },
  { key: "default_seo_title", label: "Default SEO title" },
  { key: "default_seo_description", label: "Default SEO description", type: "textarea" },
  { key: "default_og_image_url", label: "Default OG image URL", type: "url" },
];

function SettingsAdmin() {
  const fetchSettings = useServerFn(getSiteSettings);
  const saveSettings = useServerFn(saveSiteSettings);
  const { data, isLoading, refetch } = useQuery({ queryKey: ["site-settings"], queryFn: () => fetchSettings() });
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      const next: Record<string, string> = {};
      for (const f of FIELDS) next[f.key] = (data as any)[f.key] ?? "";
      setForm(next);
    }
  }, [data]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {};
      for (const f of FIELDS) payload[f.key] = form[f.key]?.trim() || null;
      await saveSettings({ data: payload });
      toast.success("Site settings saved");
      refetch();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">Site settings</h1>
      <p className="text-muted-foreground text-sm mt-1">Brand, contact, social, and default SEO.</p>

      <form onSubmit={handleSave} className="mt-8 space-y-5 bg-background border border-border p-6">
        {FIELDS.map((f) => (
          <div key={f.key} className="grid gap-2">
            <Label htmlFor={f.key}>{f.label}</Label>
            {f.type === "textarea" ? (
              <Textarea id={f.key} value={form[f.key] ?? ""} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} rows={3} />
            ) : (
              <Input id={f.key} type={f.type ?? "text"} value={form[f.key] ?? ""} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} />
            )}
          </div>
        ))}
        <div className="pt-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>
        </div>
      </form>

      <NotificationSettings />
    </div>
  );
}