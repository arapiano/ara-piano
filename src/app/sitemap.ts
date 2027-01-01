import {categories,total,pathFor} from "@/lib/categories";
import type { MetadataRoute } from "next";
import { songLibrary, visibleArrangements } from "@/lib/sheet-music";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.ara-piano.com";
  const now = new Date();
  const details = songLibrary.flatMap((song) => [...(visibleArrangements("ja", song).length ? [`/sheet-music/${song.slug}`] : []), ...(visibleArrangements("en", song).length ? [`/en/sheet-music/${song.slug}`] : [])]);
  const paths=(["ja","en"] as const).flatMap(l=>[pathFor(l),...categories.filter(id=>total(id,l)).map(id=>pathFor(l,id))]);
  return [...paths,"", "/en", "/about", "/en/about", "/learning-path", "/en/learning-path", "/guide", "/en/guide", "/privacy", "/en/privacy", "/sheet-music", "/en/sheet-music", "/repertoire-finder", "/en/repertoire-finder", ...details]
    .map((path) => ({ url: `${base}${path}`, lastModified: now, changeFrequency: path.includes("sheet-music") ? "monthly" as const : "yearly" as const, priority: path.includes("sheet-music/") ? 0.7 : path.includes("sheet-music") ? 0.9 : 1 }));
}
