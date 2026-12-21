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
const suggestionsPath = new URL("../reports/service-link-suggestions.csv", import.meta.url);
const suggestions = fs.existsSync(suggestionsPath) ? parseCsv(fs.readFileSync(suggestionsPath, "utf8")) : [];
const serviceNames = { piascore: "Piascore", mymusic5: "mymusic5", kokomu: "kokomu", mapianist: "Mapianist", mucome: "mucome", music_bells: "Music Bells" };
const reportedTotals = { piascore: "323", mymusic5: "424 displayed (426 paginated links observed)", kokomu: "383", mapianist: "134", mucome: "unknown", music_bells: "unknown" };
const statusRows = Object.entries(serviceNames).map(([key, name]) => {
  const serviceSuggestions = suggestions.filter((item) => item.service === name);
  const merged = serviceSuggestions.filter((item) => item.match_status === "high-confidence").length;
  const confirmation = serviceSuggestions.filter((item) => ["exact-title-review-required", "multiple-candidates", "multiple-source-matches"].includes(item.match_status)).length;
  const registered = counts[key];
  const numericTotal = /^\d+$/.test(reportedTotals[key]) ? Number(reportedTotals[key]) : null;
  return { service: name, reported_total: reportedTotals[key], registered, unregistered: numericTotal === null ? "unknown" : Math.max(0, numericTotal - registered), merged, standalone: Math.max(0, registered - merged), confirmation_candidates: confirmation };
});
fs.writeFileSync(new URL("../reports/service-catalog-status.csv", import.meta.url), toCsv(statusRows, ["service", "reported_total", "registered", "unregistered", "merged", "standalone", "confirmation_candidates"]));
console.log(JSON.stringify({ total: rows.length, services: counts, needsReview: review.length, possibleDuplicates: duplicates.length }, null, 2));
