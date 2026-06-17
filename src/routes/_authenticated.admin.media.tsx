import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMediaAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/media")({
  component: MediaAdmin,
});

function MediaAdmin() {
  const fetchMedia = useServerFn(listMediaAdmin);
  const { data, isLoading } = useQuery({ queryKey: ["admin-media"], queryFn: () => fetchMedia() });

  return (
    <div className="max-w-6xl">
      <h1 className="font-display text-3xl">Media library</h1>
      <p className="text-muted-foreground text-sm mt-1">
        Uploads land in the <span className="font-mono">media</span> bucket. The full uploader UI ships next pass.
      </p>

      {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
      {!isLoading && (data?.length ?? 0) === 0 && (
        <div className="mt-8 border border-dashed border-border p-12 text-center text-muted-foreground">
          No media uploaded yet.
        </div>
      )}
      {(data?.length ?? 0) > 0 && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {data!.map((m: any) => (
            <div key={m.id} className="border border-border bg-background overflow-hidden">
              <div className="aspect-square bg-muted">
                {m.url && <img src={m.url} alt={m.alt ?? ""} className="w-full h-full object-cover" loading="lazy" />}
              </div>
              <div className="p-2">
                <p className="text-xs truncate">{m.alt || m.storage_path}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}