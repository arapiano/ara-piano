import fs from "node:fs";
import { createHash } from "node:crypto";
import { parseCsv, toCsv } from "./csv-utils.mjs";

const scores = JSON.parse(fs.readFileSync(new URL("../src/data/sheet-music.json", import.meta.url), "utf8"));
const overridePath = new URL("../data/song-group-overrides.csv", import.meta.url);
const overrides = new Map((fs.existsSync(overridePath) ? parseCsv(fs.readFileSync(overridePath, "utf8")) : []).map((row) => [row.record_id, row.song_id]));

const descriptorPattern = /(初級|初中級|初〜中級|初～中級|中級|中上級|中〜上級|上級|入門|初心者|簡単|半音下げ|原調|移調|transposed|フルサイズ|ショートサイズ|full\s*size|short\s*(size|ver(?:sion)?)|easy|beginner|intermediate|advanced|original\s*ver(?:sion)?|\d+\s*コーラス|ピアノ(?:ソロ)?|piano(?:\s*solo)?)/gi;
const descriptorTest = new RegExp(descriptorPattern.source, "i");
const transpositionPattern = /(半音下げ|半音下げver\.?|transposed)/i;
function normalizeTitle(value = "") {
  return value.normalize("NFKC").toLowerCase()
    .replace(/[（(][^）)]*[）)]/g, (part) => descriptorTest.test(part) ? "" : part)
    .replace(descriptorPattern, "")
    .replace(/(?:楽譜|score|ver(?:sion)?)[.!。．]*$/gi, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}
function displayTitle(value = "") {
  return value.normalize("NFKC")
    .replace(/[（(][^）)]*[）)]/g, (part) => descriptorTest.test(part) ? "" : part)
    .replace(descriptorPattern, "")
    .replace(/(?:楽譜|score|ver(?:sion)?)[.!。．]*$/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[\s・·:：—–-]+$/g, "")
    .trim() || value;
}
function normalizePerson(value = "") {
  return value.normalize("NFKC").toLowerCase()
    .replace(/(?:作曲|composer|music by|歌|唄|feat\.?|ft\.?).*$/gi, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}
const hash = (value) => createHash("sha1").update(value).digest("hex").slice(0, 12);
const hasService = (score, service) => score.purchaseLinks.some((link) => link.service === service);

const titleAliases = new Map();
const personAliases = new Map();
for (const score of scores.filter((item) => hasService(item, "Piascore"))) {
  const titleCanonical = normalizeTitle(score.title.ja || score.title.en);
  for (const value of [score.title.ja, score.title.en]) if (normalizeTitle(value)) titleAliases.set(normalizeTitle(value), titleCanonical);
  const personCanonical = normalizePerson(score.artist.ja || score.composer?.ja || score.artist.en);
  for (const value of [score.artist.ja, score.artist.en, score.composer?.ja, score.composer?.en]) if (normalizePerson(value)) personAliases.set(normalizePerson(value), personCanonical);
}

const autoKey = (score) => {
  const titleRaw = normalizeTitle(score.title.ja) || normalizeTitle(score.title.en);
  const personRaw = normalizePerson(score.artist.ja) || normalizePerson(score.composer?.ja) || normalizePerson(score.artist.en) || normalizePerson(score.composer?.en);
  const title = titleAliases.get(titleRaw) || titleRaw || `unknown-title-${score.id || score.slug}`;
  const person = personAliases.get(personRaw) || personRaw || `unknown-person-${score.id || score.slug}`;
  return `${title}|${person}`;
};
const keyById = new Map();
for (const score of scores) keyById.set(score.id || score.slug, autoKey(score));

const groups = new Map();
for (const score of scores) {
  const id = score.id || score.slug;
  const automaticKey = keyById.get(id);
  const songId = overrides.get(id) || `song-${hash(automaticKey)}`;
  if (!groups.has(songId)) groups.set(songId, []);
  groups.get(songId).push(score);
}

const songs = [...groups.entries()].map(([id, arrangements]) => {
  const representative = arrangements.find((item) => hasService(item, "Piascore")) || arrangements[0];
  const titleAliasesList = [...new Set(arrangements.flatMap((item) => [item.title.ja, item.title.en]).filter(Boolean))];
  const artistAliases = [...new Set(arrangements.flatMap((item) => [item.artist.ja, item.artist.en, item.composer?.ja, item.composer?.en]).filter(Boolean))];
  return {
    id,
    slug: representative.slug,
    legacySlugs: [...new Set(arrangements.map((item) => item.slug))],
    title: { ja: displayTitle(representative.title.ja || representative.title.en), en: displayTitle(representative.title.en || representative.title.ja) },
    artist: { ja: representative.artist.ja || representative.artist.en, en: representative.artist.en || representative.artist.ja },
    titleAliases: titleAliasesList,
    artistAliases,
    arrangements: arrangements.map((item) => ({
      id: item.id || item.slug,
      legacySlug: item.slug,
      difficulty: item.difficulty,
      transposition: transpositionPattern.test(`${item.title.ja} ${item.title.en}`) ? "down-semitone" : null,
      keys: item.keys,
      arrangement: item.arrangement,
      length: item.length,
      genre: item.genre,
      occasions: item.occasions,
      features: item.features,
      youtubeId: item.youtubeId,
      verification: item.verification,
      listings: item.purchaseLinks.map((link) => ({ service: link.service, url: link.url })),
    })),
  };
}).sort((a, b) => a.title.ja.localeCompare(b.title.ja, "ja"));

const beforeLinks = scores.reduce((sum, score) => sum + score.purchaseLinks.length, 0);
const afterLinks = songs.reduce((sum, song) => sum + song.arrangements.reduce((subtotal, item) => subtotal + item.listings.length, 0), 0);
const arrangementCount = songs.reduce((sum, song) => sum + song.arrangements.length, 0);
if (arrangementCount !== scores.length) throw new Error(`Arrangement loss: ${scores.length} -> ${arrangementCount}`);
if (beforeLinks !== afterLinks) throw new Error(`Listing loss: ${beforeLinks} -> ${afterLinks}`);

fs.writeFileSync(new URL("../src/data/song-library.json", import.meta.url), JSON.stringify(songs, null, 2) + "\n");
const reviewRows = songs.filter((song) => song.arrangements.length > 1).map((song) => ({ song_id: song.id, title: song.title.ja, artist: song.artist.ja, arrangements: song.arrangements.length, legacy_slugs: song.legacySlugs.join("|") }));
fs.writeFileSync(new URL("../reports/song-grouping-review.csv", import.meta.url), toCsv(reviewRows, ["song_id", "title", "artist", "arrangements", "legacy_slugs"]));
const serviceCounts = {};
for (const song of songs) for (const arrangement of song.arrangements) for (const listing of arrangement.listings) serviceCounts[listing.service] = (serviceCounts[listing.service] || 0) + 1;
const stats = { songs: songs.length, arrangements: arrangementCount, listings: afterLinks, services: serviceCounts, groupedSongs: reviewRows.length };
fs.writeFileSync(new URL("../reports/song-library-stats.json", import.meta.url), JSON.stringify(stats, null, 2) + "\n");
console.log(JSON.stringify(stats, null, 2));
