// Maps legacy `/src/assets/...` paths stored in the DB to bundled asset URLs.
// Keep this small — the seed will eventually point at Supabase Storage URLs.
import hero from "@/assets/hero-rider.jpg";
import brac from "@/assets/brac.jpg";
import tunnel from "@/assets/tunnel.jpg";
import ferry from "@/assets/ferry.jpg";
import mountain from "@/assets/mountain.jpg";
import konoba from "@/assets/konoba.jpg";
import crf250l from "@/assets/bike-crf250l.jpg";
import crf300l from "@/assets/bike-crf300l.jpg";
import crf300rally from "@/assets/bike-crf300rally.jpg";
import t7 from "@/assets/bike-t7.jpg";

const map: Record<string, string> = {
  "/src/assets/hero-rider.jpg": hero,
  "/src/assets/brac.jpg": brac,
  "/src/assets/tunnel.jpg": tunnel,
  "/src/assets/ferry.jpg": ferry,
  "/src/assets/mountain.jpg": mountain,
  "/src/assets/konoba.jpg": konoba,
  "/src/assets/bike-crf250l.jpg": crf250l,
  "/src/assets/bike-crf300l.jpg": crf300l,
  "/src/assets/bike-crf300rally.jpg": crf300rally,
  "/src/assets/bike-t7.jpg": t7,
};

export function resolveAsset(url: string | null | undefined): string {
  if (!url) return "";
  return map[url] ?? url;
}