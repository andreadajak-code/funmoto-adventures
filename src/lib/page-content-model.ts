export type ContentKind = "text" | "image" | "link" | "gallery" | "faq";
export type ContentField = { key: string; label: string; section: string; kind: ContentKind; defaultValue: string; multiline?: boolean };
export type PageDefinition = { title: string; path: string; fields: ContentField[] };
export type ContentReader = (key: string) => string;
export type WebsiteContent = Record<string, Record<string, string>>;

/** Empty overrides are intentional: deleting copy must not resurrect a fallback. */
export function readContent(stored: Record<string, string>, fields: ContentField[], key: string): string {
  return stored[key] ?? fields.find((field) => field.key === key)?.defaultValue ?? "";
}

export function isSafeContentUrl(value: string): boolean {
  if (!value) return true;
  if (/[\\\u0000-\u001f]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

/** Keep dormant data, but never expose it as editable fields on a current page. */
export function mergePageContent(stored: Record<string, string>, edited: Record<string, string>, fields: ContentField[]): Record<string, string> {
  const result = { ...stored };
  for (const field of fields) {
    const value = edited[field.key];
    if (value === undefined) continue;
    if (value === field.defaultValue) delete result[field.key];
    else result[field.key] = value;
  }
  return result;
}

export type PagePhoto = { url: string; alt: string };
export function parsePagePhotos(value: string): PagePhoto[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PagePhoto => typeof item === "object" && item !== null && typeof item.url === "string" && !!item.url && isSafeContentUrl(item.url) && typeof item.alt === "string");
  } catch { return []; }
}