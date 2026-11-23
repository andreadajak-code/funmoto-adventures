import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMediaAdmin } from "@/lib/admin.functions";
import { ImageUploadField } from "./media-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Images, Check } from "lucide-react";
import { QueryState } from "./QueryState";
import { PAGE_CATALOG } from "@/lib/page-catalog";
import { HOME_GALLERY } from "@/lib/home-gallery";

const sitePhotos = [...new Map([
  ...Object.values(PAGE_CATALOG).flatMap((page) => page.fields.filter((field) => field.kind === "image" && field.defaultValue).map((field) => ({ id: field.defaultValue, url: field.defaultValue, alt: `${page.title} · ${field.label}`, storage_path: "", mime: "image/" }))),
  ...HOME_GALLERY.map((photo) => ({ id: photo.src, url: photo.src, alt: photo.alt, storage_path: "", mime: "image/" })),
].map((photo) => [photo.url, photo])).values()];

export function PageMediaField({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const list = useServerFn(listMediaAdmin);
  const media = useQuery({ queryKey: ["admin-media-picker"], queryFn: () => list(), enabled: open });
  const photos = [...new Map([...sitePhotos, ...(media.data ?? [])].map((photo) => [photo.url, photo])).values()];
  return <div className="min-w-0 space-y-3">
    <ImageUploadField value={value} onChange={onChange} label={label} />
    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}><Images className="size-4" />Choose from library</Button></div>
    <Input aria-label={`${label} image URL`} value={value} onChange={(e) => onChange(e.target.value)} />
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-3xl" aria-describedby={undefined}>
      <DialogTitle>Media library</DialogTitle>
      <Input aria-label="Search media library" placeholder="Search photos" value={search} onChange={(e) => setSearch(e.target.value)} />
      <QueryState loading={media.isLoading} error={media.error} retry={() => media.refetch()} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.filter((item) => (!item.mime || item.mime.startsWith("image/")) && `${item.alt ?? ""} ${item.storage_path}`.toLowerCase().includes(search.toLowerCase())).map((item) => <Button type="button" key={item.id} variant="outline" className="relative h-auto min-w-0 flex-col overflow-hidden p-0" onClick={() => { onChange(item.url); setOpen(false); }} aria-label={`Select ${item.alt || "photo"}`}>
          <img src={item.url} alt={item.alt || ""} className="aspect-[4/3] w-full object-cover" loading="lazy" />
          <span className="w-full truncate px-2 py-2 text-xs">{item.alt || "Photo"}</span>{value === item.url && <Check className="absolute right-2 top-2 size-6 bg-background text-brand" />}
        </Button>)}
      </div>
    </DialogContent></Dialog>
  </div>;
}