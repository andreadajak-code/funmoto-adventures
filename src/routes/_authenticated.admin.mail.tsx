import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listEmails,
  getEmail,
  syncInbox,
  emailAction,
  sendEmail,
} from "@/lib/email.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Inbox,
  Send,
  Star,
  Trash2,
  RefreshCw,
  PenSquare,
  ArrowLeft,
  Reply,
  MailOpen,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/mail")({
  component: MailClient,
  head: () => ({ meta: [{ title: "Mail · Funmoto" }, { name: "robots", content: "noindex" }] }),
});

type Folder = "inbox" | "sent" | "starred" | "trash";

const FOLDERS: { key: Folder; label: string; icon: typeof Inbox }[] = [
  { key: "inbox", label: "Inbox", icon: Inbox },
  { key: "starred", label: "Starred", icon: Star },
  { key: "sent", label: "Sent", icon: Send },
  { key: "trash", label: "Trash", icon: Trash2 },
];

function fmtDate(s?: string | null) {
  if (!s) return "";
  const d = new Date(s);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function parseEmails(s: string): string[] {
  return s
    .split(/[,;\s]+/)
    .map((x) => x.trim())
    .filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
}

function splitHtmlAtQuotedReply(html: string) {
  const patterns = [
    /<[^>]+class=["'][^"']*(gmail_quote|yahoo_quoted|protonmail_quote|moz-cite-prefix)[^"']*["'][^>]*>/i,
    /<blockquote\b[^>]*>/i,
    /<div[^>]+type=["']cite["'][^>]*>/i,
    /<hr\b[^>]*>/i,
    /<(p|div)[^>]*>\s*On\s.+?wrote:\s*<\/\1>/i,
  ];
  const index = patterns
    .map((pattern) => html.search(pattern))
    .filter((i) => i > 24)
    .sort((a, b) => a - b)[0];

  if (!index) return null;
  const current = html.slice(0, index).trim();
  const quoted = html.slice(index).trim();
  return current && quoted ? { current, quoted } : null;
}

function splitTextAtQuotedReply(text: string) {
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line, i) => {
    if (i < 2) return false;
    return /^>/.test(line.trim()) || /^On .+wrote:\s*$/i.test(line.trim()) || /^-{2,}\s*Original Message/i.test(line.trim());
  });

  if (index < 0) return null;
  const current = lines.slice(0, index).join("\n").trim();
  const quoted = lines.slice(index).join("\n").trim();
  return current && quoted ? { current, quoted } : null;
}

function buildEmailDocument(bodyHtml: string) {
  const split = splitHtmlAtQuotedReply(bodyHtml);
  const bodyClass = split ? "has-trimmed" : "";
  const body = split
    ? `<div class="desktop-body">${bodyHtml}</div><div class="mobile-body">${split.current}<details class="quoted-thread"><summary><span>•••</span></summary><div class="quoted-content">${split.quoted}</div></details></div>`
    : bodyHtml;

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base target="_blank"><style>html,body{max-width:100%;overflow-x:hidden}body{font-family:system-ui,-apple-system,sans-serif;color:#111;background:#fff;margin:0;padding:14px;font-size:15px;line-height:1.5;word-break:break-word;overflow-wrap:anywhere}*{max-width:100%!important;box-sizing:border-box;min-width:0!important}img,video{height:auto!important}a{color:#2563eb;word-break:break-word}table{width:100%!important;table-layout:fixed!important;border-collapse:collapse}td,th{word-break:break-word;overflow-wrap:anywhere}pre,code{white-space:pre-wrap;word-break:break-word}blockquote{margin:10px 0 10px 10px;padding-left:10px;border-left:3px solid #dadce0;color:#5f6368}.desktop-body{display:block}.mobile-body{display:none}.quoted-thread{margin-top:12px}.quoted-thread>summary{display:inline-flex;cursor:pointer;list-style:none}.quoted-thread>summary::-webkit-details-marker{display:none}.quoted-thread>summary span{display:inline-grid;height:24px;width:38px;place-items:center;border-radius:999px;background:#e8eaed;color:#5f6368;font-weight:700;letter-spacing:1px}.quoted-content{margin-top:12px;border-left:3px solid #dadce0;padding-left:10px;color:#5f6368}@media (max-width:640px){body{padding:12px;font-size:15px}.has-trimmed .desktop-body{display:none}.has-trimmed .mobile-body{display:block}body:not(.has-trimmed) .gmail_quote,body:not(.has-trimmed) .yahoo_quoted,body:not(.has-trimmed) .protonmail_quote,body:not(.has-trimmed) blockquote blockquote{display:none!important}.quoted-content blockquote{margin-left:4px;padding-left:8px}}</style></head><body class="${bodyClass}">${body}</body></html>`;
}

function PlainEmailBody({ text }: { text: string }) {
  const split = splitTextAtQuotedReply(text);
  if (!split) {
    return <pre className="whitespace-pre-wrap break-words p-4 font-sans text-[15px] leading-relaxed">{text}</pre>;
  }

  return (
    <>
      <pre className="hidden whitespace-pre-wrap break-words p-4 font-sans text-[15px] leading-relaxed md:block">{text}</pre>
      <div className="p-4 font-sans text-[15px] leading-relaxed md:hidden">
        <pre className="whitespace-pre-wrap break-words font-sans">{split.current}</pre>
        <details className="mt-3">
          <summary className="inline-grid h-6 w-10 cursor-pointer list-none place-items-center rounded-full bg-muted text-sm font-bold text-muted-foreground [&::-webkit-details-marker]:hidden">•••</summary>
          <pre className="mt-3 whitespace-pre-wrap break-words border-l-2 border-border pl-3 font-sans text-muted-foreground">{split.quoted}</pre>
        </details>
      </div>
    </>
  );
}

function MailClient() {
  const qc = useQueryClient();
  const [folder, setFolder] = useState<Folder>("inbox");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [compose, setCompose] = useState({ to: "", cc: "", subject: "", body: "", inReplyTo: "", references: "", threadKey: "" });

  const listFn = useServerFn(listEmails);
  const getFn = useServerFn(getEmail);
  const syncFn = useServerFn(syncInbox);
  const actionFn = useServerFn(emailAction);
  const sendFn = useServerFn(sendEmail);

  const listQ = useQuery({
    queryKey: ["emails", folder, search],
    queryFn: () => listFn({ data: { folder, search: search || undefined } }),
  });

  const detailQ = useQuery({
    queryKey: ["email", selectedId],
    queryFn: () => getFn({ data: { id: selectedId! } }),
    enabled: !!selectedId,
  });

  const syncMut = useMutation({
    mutationFn: () => syncFn(),
    onSuccess: (r: any) => {
      toast.success(r?.inserted ? `${r.inserted} new email(s)` : "Inbox up to date");
      qc.invalidateQueries({ queryKey: ["emails"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Sync failed"),
  });

  const actionMut = useMutation({
    mutationFn: (v: { id: string; action: string }) => actionFn({ data: v as any }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["emails"] });
      qc.invalidateQueries({ queryKey: ["email"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Action failed"),
  });

  const sendMut = useMutation({
    mutationFn: (v: any) => sendFn({ data: v }),
    onSuccess: () => {
      toast.success("Message sent");
      setComposeOpen(false);
      setCompose({ to: "", cc: "", subject: "", body: "", inReplyTo: "", references: "", threadKey: "" });
      qc.invalidateQueries({ queryKey: ["emails"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Send failed"),
  });

  const emails = listQ.data?.emails ?? [];
  const unread = listQ.data?.unread ?? 0;
  const detail = detailQ.data?.email as any;

  function openCompose(prefill?: Partial<typeof compose>) {
    setCompose({ to: "", cc: "", subject: "", body: "", inReplyTo: "", references: "", threadKey: "", ...prefill });
    setComposeOpen(true);
  }

  function startReply() {
    if (!detail) return;
    const subj = detail.subject?.startsWith("Re:") ? detail.subject : `Re: ${detail.subject ?? ""}`;
    const quoted = `\n\n----------\nOn ${fmtDate(detail.message_date)}, ${detail.from_name || detail.from_email} wrote:\n${(detail.body_text || "").split("\n").map((l: string) => "> " + l).join("\n")}`;
    const refs = [detail.references_ids, detail.message_id].filter(Boolean).join(" ");
    openCompose({
      to: detail.from_email,
      subject: subj,
      body: quoted,
      inReplyTo: detail.message_id || "",
      references: refs,
      threadKey: detail.thread_key || detail.message_id || "",
    });
  }

  function doSend() {
    const to = parseEmails(compose.to);
    if (!to.length) return toast.error("Add at least one valid recipient");
    if (!compose.subject.trim()) return toast.error("Subject is required");
    sendMut.mutate({
      to,
      cc: parseEmails(compose.cc),
      subject: compose.subject.trim(),
      text: compose.body,
      inReplyTo: compose.inReplyTo || null,
      references: compose.references || null,
      threadKey: compose.threadKey || null,
    });
  }

  const htmlDoc = useMemo(() => {
    if (!detail?.body_html) return null;
    return buildEmailDocument(detail.body_html);
  }, [detail]);

  return (
    <div className="-m-4 md:-m-8 h-[calc(100vh-3.5rem)] md:h-screen flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-2 border-b bg-background px-3 py-2">
        <h1 className="font-display text-lg mr-auto md:mr-0 md:w-48">Mail</h1>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search mail"
          className="hidden md:block max-w-xs"
        />
        <Button size="sm" variant="outline" onClick={() => syncMut.mutate()} disabled={syncMut.isPending}>
          {syncMut.isPending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          <span className="hidden sm:inline ml-1">Sync</span>
        </Button>
        <Button size="sm" onClick={() => openCompose()}>
          <PenSquare className="size-4" /> <span className="hidden sm:inline ml-1">Compose</span>
        </Button>
      </div>

      {/* Folder chips (mobile) */}
      <div className="flex gap-1 overflow-x-auto border-b bg-background px-2 py-2 md:hidden">
        {FOLDERS.map((f) => (
          <button
            key={f.key}
            onClick={() => { setFolder(f.key); setSelectedId(null); }}
            className={`flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${folder === f.key ? "bg-foreground text-background" : "bg-muted"}`}
          >
            <f.icon className="size-3.5" /> {f.label}
            {f.key === "inbox" && unread > 0 && <Badge variant="secondary" className="ml-1">{unread}</Badge>}
          </button>
        ))}
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar folders (desktop) */}
        <aside className="hidden md:block w-48 shrink-0 border-r bg-background p-2">
          {FOLDERS.map((f) => (
            <button
              key={f.key}
              onClick={() => { setFolder(f.key); setSelectedId(null); }}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm ${folder === f.key ? "bg-foreground text-background" : "hover:bg-muted"}`}
            >
              <f.icon className="size-4" /> {f.label}
              {f.key === "inbox" && unread > 0 && <Badge variant="secondary" className="ml-auto">{unread}</Badge>}
            </button>
          ))}
        </aside>

        {/* List */}
        <div className={`${selectedId ? "hidden md:block" : "block"} w-full md:w-96 shrink-0 overflow-y-auto border-r bg-background`}>
          {listQ.isLoading ? (
            <div className="p-6 text-center text-muted-foreground">Loading…</div>
          ) : emails.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm">
              No messages. {folder === "inbox" && "Hit Sync to pull your inbox."}
            </div>
          ) : (
            emails.map((m: any) => (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`flex w-full flex-col gap-0.5 border-b px-4 py-3 text-left hover:bg-muted/60 ${selectedId === m.id ? "bg-muted" : ""} ${!m.is_read && folder !== "sent" ? "bg-brand/5" : ""}`}
              >
                <div className="flex items-center gap-2">
                  {!m.is_read && folder !== "sent" && <span className="size-2 shrink-0 rounded-full bg-brand" />}
                  <span className={`truncate text-sm ${!m.is_read && folder !== "sent" ? "font-semibold" : ""}`}>
                    {folder === "sent" ? `To: ${(m.to_emails ?? []).join(", ")}` : m.from_name || m.from_email}
                  </span>
                  {m.is_starred && <Star className="size-3.5 shrink-0 fill-yellow-400 text-yellow-400" />}
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">{fmtDate(m.message_date)}</span>
                </div>
                <span className={`truncate text-sm ${!m.is_read && folder !== "sent" ? "font-medium" : ""}`}>{m.subject || "(no subject)"}</span>
                <span className="truncate text-xs text-muted-foreground">{m.snippet}</span>
              </button>
            ))
          )}
        </div>

        {/* Reader */}
        <div className={`${selectedId ? "block" : "hidden md:block"} min-w-0 flex-1 overflow-y-auto bg-muted/20`}>
          {!selectedId ? (
            <div className="hidden md:flex h-full items-center justify-center text-muted-foreground">
              Select a message
            </div>
          ) : detailQ.isLoading || !detail ? (
            <div className="p-6 text-muted-foreground">Loading…</div>
          ) : (
            <div className="mx-auto max-w-3xl p-4 md:p-6">
              <div className="mb-3 flex items-center gap-2">
                <Button size="icon" variant="ghost" className="md:hidden" onClick={() => setSelectedId(null)}>
                  <ArrowLeft className="size-5" />
                </Button>
                <div className="ml-auto flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => actionMut.mutate({ id: detail.id, action: detail.is_starred ? "unstar" : "star" })}>
                    <Star className={`size-4 ${detail.is_starred ? "fill-yellow-400 text-yellow-400" : ""}`} />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => actionMut.mutate({ id: detail.id, action: "unread" })}>
                    <MailOpen className="size-4" />
                  </Button>
                  {detail.is_trashed ? (
                    <Button size="icon" variant="ghost" onClick={() => { actionMut.mutate({ id: detail.id, action: "delete" }); setSelectedId(null); }}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  ) : (
                    <Button size="icon" variant="ghost" onClick={() => { actionMut.mutate({ id: detail.id, action: "trash" }); setSelectedId(null); }}>
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>

              <h2 className="font-display text-2xl mb-2">{detail.subject || "(no subject)"}</h2>
              <div className="mb-4 flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{detail.from_name || detail.from_email}</span>
                <span>&lt;{detail.from_email}&gt;</span>
                <span className="ml-auto">{detail.message_date ? new Date(detail.message_date).toLocaleString() : ""}</span>
              </div>
              <div className="mb-4 text-xs text-muted-foreground">To: {(detail.to_emails ?? []).join(", ")}</div>

              <div className="rounded-lg border bg-background">
                {htmlDoc ? (
                  <iframe title="email" sandbox="" srcDoc={htmlDoc} className="h-[60vh] w-full max-w-full rounded-lg" />
                ) : (
                  <PlainEmailBody text={detail.body_text || detail.snippet || ""} />
                )}
              </div>

              <div className="mt-4">
                <Button onClick={startReply}>
                  <Reply className="size-4 mr-1" /> Reply
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compose sheet */}
      <Sheet open={composeOpen} onOpenChange={setComposeOpen}>
        <SheetContent side="bottom" className="h-[92vh] md:h-[80vh] flex flex-col">
          <SheetHeader>
            <SheetTitle>{compose.inReplyTo ? "Reply" : "New message"}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto py-3">
            <Input placeholder="To (comma separated)" value={compose.to} onChange={(e) => setCompose((c) => ({ ...c, to: e.target.value }))} />
            <Input placeholder="Cc (optional)" value={compose.cc} onChange={(e) => setCompose((c) => ({ ...c, cc: e.target.value }))} />
            <Input placeholder="Subject" value={compose.subject} onChange={(e) => setCompose((c) => ({ ...c, subject: e.target.value }))} />
            <Textarea
              placeholder="Write your message…"
              value={compose.body}
              onChange={(e) => setCompose((c) => ({ ...c, body: e.target.value }))}
              className="min-h-[200px] flex-1 resize-none"
            />
          </div>
          <div className="flex items-center gap-2 border-t pt-3">
            <Button onClick={doSend} disabled={sendMut.isPending}>
              {sendMut.isPending ? <Loader2 className="size-4 animate-spin mr-1" /> : <Send className="size-4 mr-1" />}
              Send
            </Button>
            <span className="text-xs text-muted-foreground ml-auto">from info@funmoto-adventures.com</span>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}