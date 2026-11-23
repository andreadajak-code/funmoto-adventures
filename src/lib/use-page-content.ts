import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getWebsiteContentPublic } from "./website-content.functions";
import { PAGE_CATALOG } from "./page-catalog";
import { readContent, type ContentReader } from "./page-content-model";

export const websiteContentQuery = queryOptions({
  queryKey: ["website-content"],
  queryFn: () => getWebsiteContentPublic(),
  staleTime: 30_000,
});

export function usePageText(slug: string): ContentReader {
  const { data } = useSuspenseQuery(websiteContentQuery);
  return useMemo(() => (key: string) => readContent(data[slug] ?? {}, PAGE_CATALOG[slug]?.fields ?? [], key), [data, slug]);
}