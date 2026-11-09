import { useQuery } from "@tanstack/react-query";
import { getPublicSiteSettings } from "./site-settings.functions";
import { SITE_DEFAULTS } from "./site-settings";

export function useSiteSettings() {
  const { data } = useQuery({ queryKey: ["public-site-settings"], queryFn: () => getPublicSiteSettings(), staleTime: 60_000 });
  return data ?? SITE_DEFAULTS;
}