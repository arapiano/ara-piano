import fs from "node:fs";
import { toCsv } from "./csv-utils.mjs";

const songs = JSON.parse(fs.readFileSync(new URL("../src/data/song-library.json", import.meta.url), "utf8"));
const rows = [];
const knownEqual = (a, b, field) => a[field] != null && b[field] != null && a[field] === b[field];

for (const song of songs) {
  for (let leftIndex = 0; leftIndex < song.arrangements.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < song.arrangements.length; rightIndex += 1) {
      const left = song.arrangements[leftIndex];
      const right = song.arrangements[rightIndex];
      const evidence = [];
      if (left.youtubeId && left.youtubeId === right.youtubeId) evidence.push("same_youtube");
      for (const field of ["difficulty", "transposition", "keys", "arrangement", "length", "genre"]) if (knownEqual(left, right, field)) evidence.push(`same_${field}`);
      const leftServices = new Set(left.listings.map((item) => item.service));
      const differentServices = right.listings.some((item) => !leftServices.has(item.service));
      if (differentServices && (evidence.includes("same_youtube") || evidence.length >= 2)) rows.push({
        song_id: song.id,
        title: song.title.ja,
        artist: song.artist.ja,
        left_arrangement_id: left.id,
        right_arrangement_id: right.id,
        evidence: evidence.join("|"),
        left_services: left.listings.map((item) => item.service).join("|"),
        right_services: right.listings.map((item) => item.service).join("|"),
        action: "review_only",
      });
    }
  }
}

const headers = ["song_id", "title", "artist", "left_arrangement_id", "right_arrangement_id", "evidence", "left_services", "right_services", "action"];
fs.writeFileSync(new URL("../reports/arrangement-merge-candidates.csv", import.meta.url), toCsv(rows, headers));
console.log(`Wrote ${rows.length} review candidates. No arrangements were merged automatically.`);
