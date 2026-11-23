import { z } from "zod";
import type { FaqEntry } from "@/data/faq";
import { isSafeContentUrl, type ContentField } from "./page-content-model";

export const faqEntriesSchema = z.array(z.object({
  q: z.string().max(1000),
  a: z.array(z.discriminatedUnion("t", [
    z.object({ t: z.literal("p"), x: z.string().max(12000) }),
    z.object({ t: z.literal("ul"), i: z.array(z.string().max(12000)).max(100) }),
  ])).max(100),
})).max(200);

export function parseFaqEntries(value: string): FaqEntry[] {
  try { const result = faqEntriesSchema.safeParse(JSON.parse(value)); return result.success ? result.data : []; }
  catch { return []; }
}

export function validateContentField(field: ContentField, value: string): void {
  if ((field.kind === "image" || field.kind === "link") && !isSafeContentUrl(value)) throw new Error(`${field.label}: use a secure link or an uploaded file`);
  if (field.kind === "faq") faqEntriesSchema.parse(JSON.parse(value));
  if (field.kind === "gallery") z.array(z.object({ url: z.string().refine(isSafeContentUrl), alt: z.string().max(1000) })).max(300).parse(JSON.parse(value));
}

export function youtubeEmbedUrl(value: string): string {
  try {
    const url = new URL(value);
    if (!["youtube.com", "www.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com", "youtu.be"].includes(url.hostname)) return "";
    const id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})/)?.[1];
    if (!id || !/^[\w-]{11}$/.test(id)) return "";
    return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&controls=0&rel=0&playsinline=1`;
  } catch { return ""; }
}