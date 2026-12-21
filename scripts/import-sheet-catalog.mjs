import fs from "node:fs";
import { parseCsv } from "./csv-utils.mjs";

const input = new URL("../data/sheet-music-master.csv", import.meta.url);
const output = new URL("../src/data/sheet-music.json", import.meta.url);
const rows = parseCsv(fs.readFileSync(input, "utf8"));
const serviceColumns = [["Piascore", "piascore_url"], ["mymusic5", "mymusic5_url"], ["kokomu", "kokomu_url"], ["Mapianist", "mapianist_url"], ["mucome", "mucome_url"], ["Music Bells", "music_bells_url"]];
const toLocalized = (row, prefix) => ({ ja: row[`${prefix}_ja`] || "", en: row[`${prefix}_en`] || "" });
const scores = rows.map((row) => ({
  id: row.id,
  slug: row.slug,
  title: toLocalized(row, "title"),
  artist: toLocalized(row, "artist"),
  ...(row.composer_ja || row.composer_en ? { composer: toLocalized(row, "composer") } : {}),
  difficulty: row.difficulty || null,
  keys: row.keys ? Number(row.keys) : null,
  arrangement: row.arrangement || null,
  length: row.length || null,
  genre: row.genre || null,
  occasions: row.occasions ? row.occasions.split("|").filter(Boolean) : [],
  features: toLocalized(row, "features"),
  ...(row.youtube_id ? { youtubeId: row.youtube_id } : {}),
  purchaseLinks: serviceColumns.filter(([, column]) => row[column]).map(([service, column]) => ({ service, url: row[column] })),
  verification: { status: row.verification_status === "verified" ? "verified" : "needs-review", fields: row.review_fields ? row.review_fields.split("|").filter(Boolean) : [], source: row.source || undefined },
}));
fs.writeFileSync(output, JSON.stringify(scores, null, 2) + "\n");
console.log(`Imported ${scores.length} records from data/sheet-music-master.csv`);
