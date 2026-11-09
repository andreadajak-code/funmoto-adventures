import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export async function uploadMedia(file: File, folder = "journal/uploads"): Promise<string> {
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) throw new Error("Choose an image or video file");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in before uploading files");
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("media")
    .upload(path, file, { upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  const url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
  const { error: recordError } = await supabase.from("media").insert({ storage_path: path, url, mime: file.type, alt: file.name, uploaded_by: user.id });
  if (recordError) { await supabase.storage.from("media").remove([path]); throw recordError; }
  return url;
}

/** Single-image upload field with preview (used for cover & social images). */
export function ImageUploadField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handle(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadMedia(file));
    } catch (e: any) {
      toast.error(e?.message ?? "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative w-full overflow-hidden rounded-lg border border-border">
          <img src={value} alt={label ?? "preview"} className="h-40 w-full object-cover" />
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="absolute right-2 top-2 size-8"
            onClick={() => onChange("")}
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />
      <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Upload className="size-4 mr-1" />}
        {value ? "Replace image" : "Upload image"}
      </Button>
    </div>
  );
}

export type GalleryItem = { url: string; alt: string };

/** Multi-image gallery editor: upload, caption, reorder and remove images. */
export function GalleryEditor({
  items,
  onChange,
}: {
  items: GalleryItem[];
  onChange: (next: GalleryItem[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setBusy(true);
    try {
      const uploaded: GalleryItem[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadMedia(file, "gallery/uploads");
        uploaded.push({ url, alt: "" });
      }
      onChange([...items, ...uploaded]);
    } catch (e: any) {
      toast.error(e?.message ?? "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function setItem(i: number, next: GalleryItem) {
    const copy = items.slice();
    copy[i] = next;
    onChange(copy);
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const copy = items.slice();
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  }

  return (
    <div className="space-y-4">
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <div key={i} className="border border-border rounded-lg overflow-hidden">
              <div className="relative">
                <img src={it.url} alt={it.alt || "gallery"} className="h-36 w-full object-cover" />
                <span className="absolute top-2 left-2 text-xs font-mono bg-background/80 px-1.5 py-0.5 rounded">#{i + 1}</span>
              </div>
              <div className="p-3 space-y-2">
                <Input
                  placeholder="Alt / caption"
                  value={it.alt}
                  onChange={(e) => setItem(i, { ...it, alt: e.target.value })}
                />
                <div className="flex justify-end gap-1">
                  <Button type="button" size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
                  <Button type="button" size="sm" variant="ghost" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No images yet.</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Plus className="size-4 mr-1" />}
        Add images
      </Button>
    </div>
  );
}