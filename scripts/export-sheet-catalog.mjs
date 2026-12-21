import fs from "node:fs";
import { toCsv } from "./csv-utils.mjs";

const scores = JSON.parse(fs.readFileSync(new URL("../src/data/sheet-music.json", import.meta.url), "utf8"));
const services = ["Piascore", "mymusic5", "kokomu", "Mapianist", "mucome", "Music Bells"];
const headers = ["id", "slug", "title_ja", "title_en", "artist_ja", "artist_en", "composer_ja", "composer_en", "difficulty", "keys", "arrangement", "length", "genre", "occasions", "features_ja", "features_en", "youtube_id", "piascore_url", "mymusic5_url", "kokomu_url", "mapianist_url", "mucome_url", "music_bells_url", "verification_status", "review_fields", "source"];
const serviceColumn = { Piascore: "piascore_url", mymusic5: "mymusic5_url", kokomu: "kokomu_url", Mapianist: "mapianist_url", mucome: "mucome_url", "Music Bells": "music_bells_url" };
const rows = scores.map((score) => {
  const row = {
    id: score.id || score.slug,
    slug: score.slug,
    title_ja: score.title.ja,
    title_en: score.title.en,
    artist_ja: score.artist.ja,
    artist_en: score.artist.en,
    composer_ja: score.composer?.ja || "",
    composer_en: score.composer?.en || "",
    difficulty: score.difficulty || "",
    keys: score.keys || "",
    arrangement: score.arrangement || "",
    length: score.length || "",
    genre: score.genre || "",
    occasions: (score.occasions || []).join("|"),
    features_ja: score.features.ja,
    features_en: score.features.en,
    youtube_id: score.youtubeId || "",
    verification_status: score.verification?.status || "needs-review",
    review_fields: (score.verification?.fields || []).join("|"),
    source: score.verification?.source || "",
  };
  for (const service of services) row[serviceColumn[service]] = score.purchaseLinks.find((link) => link.service === service)?.url || "";
  return row;
});
fs.mkdirSync(new URL("../data/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../data/sheet-music-master.csv", import.meta.url), toCsv(rows, headers));
console.log(`Exported ${rows.length} records to data/sheet-music-master.csv`);
