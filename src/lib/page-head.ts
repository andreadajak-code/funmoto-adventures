import type { WebsiteContent } from "./page-content-model";

type HeadTag = { title?: string; name?: string; property?: string; content?: unknown };

/** Page metadata follows the same saved content as the visible page. */
export function applyPageHead<T extends { meta?: HeadTag[] }>(slug: string, head: T, matches: ReadonlyArray<{ loaderData?: unknown }>): T {
  const website = matches[0]?.loaderData as WebsiteContent | undefined;
  const content = website?.[slug] ?? {};
  const meta = (head.meta ?? []).filter((tag) => !["og:image", "twitter:image"].includes(tag.property ?? tag.name ?? ""));
  const originalTitle = meta.find((tag) => tag.title)?.title ?? "Funmoto ADVentures";
  const originalDescription = meta.find((tag) => tag.name === "description")?.content;
  const title = content['search_title'] ?? originalTitle;
  const description = content['search_description'] ?? (typeof originalDescription === "string" ? originalDescription : "Motorcycle adventures and rentals from Funmoto ADVentures in Split, Croatia.");
  const values: HeadTag[] = meta.filter((tag) => !tag.title && !["description", "og:title", "og:description", "og:type", "twitter:card"].includes(tag.property ?? tag.name ?? ""));
  values.push({ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: slug === "journal_template" ? "article" : "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "twitter:title", content: title }, { name: "twitter:description", content: description });
  const existingImage = head.meta?.find((tag) => tag.property === "og:image")?.content;
  const renderedCover = slug === "journal_template" ? (matches[matches.length - 1]?.loaderData as { post?: { cover?: string } } | undefined)?.post?.cover : undefined;
  const image = content['hero_image_1'] ?? content['garage_image_1'] ?? content['field_directory_image_1'] ?? renderedCover ?? existingImage;
  if (typeof image === "string" && image.startsWith("https://")) values.push({ property: "og:image", content: image }, { name: "twitter:image", content: image });
  return { ...head, meta: values };
}