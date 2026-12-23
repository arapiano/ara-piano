import fs from "node:fs";
import { parseCsv, toCsv } from "./csv-utils.mjs";

const masterUrl = new URL("../data/sheet-music-master.csv", import.meta.url);
const headers = ["id", "slug", "title_ja", "title_en", "artist_ja", "artist_en", "composer_ja", "composer_en", "difficulty", "keys", "arrangement", "length", "genre", "occasions", "features_ja", "features_en", "youtube_id", "piascore_url", "mymusic5_url", "kokomu_url", "mapianist_url", "mucome_url", "music_bells_url", "verification_status", "review_fields", "source"];
const decode = (text) => text.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const difficultyMap = { "初級": "beginner", "初〜中級": "early-intermediate", "中級": "intermediate", "中〜上級": "advanced", "上級": "advanced" };
const arrangementMap = { "ピアノ（ソロ）": "solo", "ピアノ（伴奏）": "choral-accompaniment", "アンサンブル（ピアノ＋歌）": "choral-accompaniment" };
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const existing = !process.argv.includes("--snapshot") && fs.existsSync(masterUrl) ? parseCsv(fs.readFileSync(masterUrl, "utf8")) : [];
const byPiascore = new Map(existing.filter((row) => row.piascore_url).map((row) => [row.piascore_url, row]));
const collected = [];

for (let page = 1; page <= 17; page++) {
  if (page > 1) await delay(3200);
  const url = `https://store.piascore.com/publishers/7845${page === 1 ? "" : `?page=${page}`}`;
  const response = await fetch(url, { headers: { "User-Agent": "ARA-PIANO-catalog-maintenance/1.0" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const html = await response.text();
  const cards = html.match(/<a[^>]+href="\/scores\/\d+"[\s\S]*?<\/a>/g) || [];
  for (const card of cards) {
    const id = card.match(/href="\/scores\/(\d+)"/)?.[1];
    const title = decode(card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] || "");
    const artist = decode(card.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] || "");
    const tags = [...card.matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g)].map((match) => decode(match[1]));
    const instrument = tags.find((tag) => tag.includes("ピアノ") || tag.includes("アンサンブル")) || "";
    const difficultyJa = tags.find((tag) => Object.hasOwn(difficultyMap, tag)) || "";
    if (!id || !title) continue;
    const productUrl = `https://store.piascore.com/scores/${id}`;
    const prior = byPiascore.get(productUrl);
    collected.push(prior || {
      id: `ara-pia-${id}`,
      slug: `score-${id}`,
      title_ja: title,
      title_en: "",
      artist_ja: artist,
      artist_en: "",
      composer_ja: "",
      composer_en: "",
      difficulty: difficultyMap[difficultyJa] || "",
      keys: "",
      arrangement: arrangementMap[instrument] || "",
      length: /フルサイズ|Full/i.test(title) ? "full" : /ショート|Short/i.test(title) ? "short" : "",
      genre: "",
      occasions: "",
      features_ja: "",
      features_en: "",
      youtube_id: "",
      piascore_url: productUrl,
      mymusic5_url: "",
      kokomu_url: "",
      mapianist_url: "",
      mucome_url: "",
      music_bells_url: "",
      verification_status: "needs-review",
      review_fields: "title_en|artist_en|keys|genre|features_ja|features_en",
      source: "Piascore public publisher listing",
    });
  }
  console.log(`Piascore page ${page}: ${cards.length} records`);
}

const collectedUrls = new Set(collected.map((row) => row.piascore_url));
const nonPiascoreOnly = existing.filter((row) => !row.piascore_url || !collectedUrls.has(row.piascore_url));
const merged = [...collected, ...nonPiascoreOnly];
fs.writeFileSync(masterUrl, toCsv(merged, headers));
console.log(`Saved ${merged.length} master records (${collected.length} from Piascore).`);
