import fs from "node:fs";
import { parseCsv, toCsv } from "./csv-utils.mjs";

const rows = parseCsv(fs.readFileSync(new URL("../data/sheet-music-master.csv", import.meta.url), "utf8"));
const services = ["piascore_url", "mymusic5_url", "kokomu_url", "mapianist_url", "mucome_url", "music_bells_url"];
const review = rows.filter((row) => row.verification_status !== "verified" || row.review_fields);
const normalized = new Map();
const duplicates = [];
for (const row of rows) {
  const key = `${row.title_ja.normalize("NFKC").toLowerCase().replace(/[\s()（）・･\-〜～]/g, "")}|${row.difficulty}|${row.arrangement}|${row.length}`;
  if (normalized.has(key)) duplicates.push({ key, first_id: normalized.get(key), duplicate_id: row.id, title: row.title_ja });
  else normalized.set(key, row.id);
}
fs.mkdirSync(new URL("../reports/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../reports/sheet-music-needs-review.csv", import.meta.url), toCsv(review, ["id", "title_ja", "artist_ja", "verification_status", "review_fields", ...services]));
fs.writeFileSync(new URL("../reports/sheet-music-possible-duplicates.csv", import.meta.url), toCsv(duplicates, ["key", "first_id", "duplicate_id", "title"]));
const counts = Object.fromEntries(services.map((column) => [column.replace("_url", ""), rows.filter((row) => row[column]).length]));
console.log(JSON.stringify({ total: rows.length, services: counts, needsReview: review.length, possibleDuplicates: duplicates.length }, null, 2));
