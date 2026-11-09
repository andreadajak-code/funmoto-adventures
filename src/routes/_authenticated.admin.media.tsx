import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { listMediaAdmin } from "@/lib/admin.functions";
import { updateMediaAdmin } from "@/lib/dashboard.functions";
import { uploadMedia } from "@/components/admin/media-upload";
import { adminHead } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/admin/media")({ component: MediaAdmin, head: () => adminHead("Media library") });
function MediaAdmin() {
 const get = useServerFn(listMediaAdmin), update = useServerFn(updateMediaAdmin);
 const query = useQuery({ queryKey: ["admin-media"], queryFn: () => get() });
 const input = useRef<HTMLInputElement>(null);
 const [search,setSearch] = useState(""), [busy,setBusy] = useState(false), [selected,setSelected] = useState<string | null>(null), [alt,setAlt] = useState("");
 const media = query.data?.find(m => m.id === selected);
 async function upload(files: FileList | null) { if (!files) return; setBusy(true); try { for (const file of Array.from(files)) await uploadMedia(file,"library"); await query.refetch(); toast.success("Files uploaded"); } catch(e) { toast.error(e instanceof Error ? e.message : "Upload failed"); } finally { setBusy(false); if(input.current) input.current.value=""; } }
 return <div><PageHeader title="Media library" subtitle={`${query.data?.length ?? 0} files`} action={<Button disabled={busy} onClick={() => input.current?.click()}>{busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}Upload</Button>} /><input ref={input} type="file" className="hidden" accept="image/*,video/*" multiple onChange={e => upload(e.target.files)} /><Input aria-label="Search media" placeholder="Search files or captions" value={search} onChange={e => setSearch(e.target.value)} className="mb-5" /><QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} /><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{(query.data ?? []).filter(m => `${m.alt} ${m.storage_path}`.toLowerCase().includes(search.toLowerCase())).map(m => <Button key={m.id} variant="outline" className="h-auto min-w-0 flex-col gap-0 overflow-hidden p-0 text-left" onClick={() => { setSelected(m.id); setAlt(m.alt ?? ""); }}><div className="aspect-square w-full bg-muted">{m.mime?.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(m.url) ? <video src={m.url} className="h-full w-full object-cover" preload="metadata" /> : <img src={m.url} alt={m.alt ?? ""} className="h-full w-full object-cover" loading="lazy" />}</div><span className="block w-full truncate p-2 text-xs">{m.alt || m.storage_path.split("/").pop()}</span></Button>)}</div><Dialog open={!!media} onOpenChange={open => { if(!open) setSelected(null); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Media details</DialogTitle></DialogHeader>{media && <>{media.mime?.startsWith("video/") ? <video src={media.url} controls className="max-h-80 w-full" /> : <img src={media.url} alt={media.alt ?? ""} className="max-h-80 w-full object-contain" />}<Input aria-label="Caption or alternative text" value={alt} onChange={e => setAlt(e.target.value)} placeholder="Caption / alternative text" /><Button disabled={busy} onClick={async () => { setBusy(true); try { await update({ data: { id: media.id, alt } }); await query.refetch(); toast.success("Caption saved"); } catch(e) { toast.error(e instanceof Error ? e.message : "Save failed"); } finally { setBusy(false); } }}><Save className="size-4" />Save caption</Button></>}</DialogContent></Dialog></div>;
}
