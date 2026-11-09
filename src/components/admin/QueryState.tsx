import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2 } from "lucide-react";

export function QueryState({ loading, error, retry }: { loading?: boolean; error?: Error | null; retry?: () => void }) {
  if (error) return <div role="alert" className="flex flex-col gap-3 border-l-2 border-destructive bg-destructive/5 p-4"><div className="flex min-w-0 items-start gap-2"><AlertCircle className="size-5 shrink-0 text-destructive" /><p className="break-words text-sm">{error.message}</p></div>{retry && <Button className="self-start" variant="outline" onClick={retry}>Try again</Button>}</div>;
  if (loading) return <div role="status" className="flex items-center gap-3 py-8 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin" />Loading…</div>;
  return null;
}