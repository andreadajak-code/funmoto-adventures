import type { FaqEntry, FaqBlock } from "@/data/faq";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowUp, ArrowDown, Trash2, Plus, List, AlignLeft } from "lucide-react";

export function PageFaqEditor({ items, onChange }: { items: FaqEntry[]; onChange: (items: FaqEntry[]) => void }) {
  const set = (index: number, item: FaqEntry) => onChange(items.map((old, i) => i === index ? item : old));
  const move = (index: number, offset: number) => {
    const next = [...items], target = index + offset, a = next[index], b = next[target];
    if (!a || !b) return;
    next[index] = b; next[target] = a; onChange(next);
  };
  return <div className="space-y-3">
    {items.map((item, index) => <details key={index} className="border border-border bg-background p-4">
      <summary className="cursor-pointer break-words pr-2 font-medium">{index + 1}. {item.q || "New question"}</summary>
      <div className="mt-4 min-w-0 space-y-4">
        <Input aria-label={`Question ${index + 1}`} value={item.q} onChange={(e) => set(index, { ...item, q: e.target.value })} />
        {item.a.map((block, b) => <div key={b} className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-muted-foreground">{block.t === "ul" ? "List · one item per line" : "Paragraph"}</span><Button size="icon" variant="ghost" title="Remove answer block" aria-label="Remove answer block" onClick={() => set(index, { ...item, a: item.a.filter((_, j) => j !== b) })}><Trash2 className="size-4" /></Button></div>
          <Textarea aria-label={`Answer ${index + 1}, block ${b + 1}`} rows={5} value={block.t === "p" ? block.x : block.i.join("\n")} onChange={(e) => { const next: FaqBlock = block.t === "p" ? { t: "p", x: e.target.value } : { t: "ul", i: e.target.value.split("\n") }; set(index, { ...item, a: item.a.map((old, j) => j === b ? next : old) }); }} />
        </div>)}
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => set(index, { ...item, a: [...item.a, { t: "p", x: "" }] })}><AlignLeft className="size-4" />Paragraph</Button><Button variant="outline" size="sm" onClick={() => set(index, { ...item, a: [...item.a, { t: "ul", i: [""] }] })}><List className="size-4" />List</Button></div>
        <div className="flex justify-end gap-1 border-t border-border pt-3"><Button size="icon" variant="ghost" aria-label="Move question up" title="Move question up" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button><Button size="icon" variant="ghost" aria-label="Move question down" title="Move question down" disabled={index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button><Button size="icon" variant="ghost" aria-label="Remove question" title="Remove question" onClick={() => onChange(items.filter((_, i) => i !== index))}><Trash2 className="size-4" /></Button></div>
      </div>
    </details>)}
    <Button type="button" variant="outline" onClick={() => onChange([...items, { q: "", a: [{ t: "p", x: "" }] }])}><Plus className="size-4" />Add question</Button>
  </div>;
}