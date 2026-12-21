import type { MetadataRoute } from "next";
import { sheetMusic } from "@/lib/sheet-music";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.ara-piano.com";
  const now = new Date();
  return ["", "/en", "/sheet-music", "/en/sheet-music", ...sheetMusic.flatMap(({ slug }) => [`/sheet-music/${slug}`, `/en/sheet-music/${slug}`])]
    .map((path) => ({ url: `${base}${path}`, lastModified: now, changeFrequency: path.includes("sheet-music") ? "monthly" as const : "yearly" as const, priority: path.includes("sheet-music/") ? 0.7 : path.includes("sheet-music") ? 0.9 : 1 }));
}
