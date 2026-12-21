import fs from "node:fs";
import { toCsv } from "./csv-utils.mjs";

const songs = JSON.parse(fs.readFileSync(new URL("../src/data/song-library.json", import.meta.url), "utf8"));
const services = ["Piascore", "mymusic5", "kokomu", "mucome", "Mapianist", "Music Bells"];
const rows = [];
for (const song of songs) for (const arrangement of song.arrangements) {
  const urls = Object.fromEntries(services.map((service) => [service, arrangement.listings.filter((item) => item.service === service).map((item) => item.url).join("|")]));
  rows.push({
    song_id: song.id,
    arrangement_id: arrangement.id,
    title_ja: song.title.ja,
    title_en: song.title.en,
    title_aliases: song.titleAliases.join("|"),
    artist_ja: song.artist.ja,
    artist_en: song.artist.en,
    composer_ja: song.composer?.ja || "",
    composer_en: song.composer?.en || "",
    difficulty: arrangement.difficulty || "",
    transposition: arrangement.transposition || "",
    keys: arrangement.keys || "",
    length: arrangement.length || "",
    version_ja: arrangement.label.ja,
    version_en: arrangement.label.en,
    youtube_url: arrangement.youtubeId ? `https://www.youtube.com/watch?v=${arrangement.youtubeId}` : "",
    stars: arrangement.stars || "",
    piascore_url: urls.Piascore,
    mymusic5_url: urls.mymusic5,
    kokomu_url: urls.kokomu,
    mucome_url: urls.mucome,
    mapianist_url: urls.Mapianist,
    other_links: urls["Music Bells"],
    verification: arrangement.verification?.status || "",
    publication_status: arrangement.publicationStatus,
    publication_evidence: arrangement.publicationEvidence,
    source_record_ids: arrangement.sourceRecordIds.join("|"),
    legacy_slugs: arrangement.legacySlugs.join("|"),
  });
}
const columns = ["song_id", "arrangement_id", "title_ja", "title_en", "title_aliases", "artist_ja", "artist_en", "composer_ja", "composer_en", "difficulty", "stars", "transposition", "keys", "length", "version_ja", "version_en", "youtube_url", "piascore_url", "mymusic5_url", "kokomu_url", "mucome_url", "mapianist_url", "other_links", "verification", "publication_status", "publication_evidence", "source_record_ids", "legacy_slugs"];
fs.writeFileSync(new URL("../data/arrangement-master.csv", import.meta.url), toCsv(rows, columns));
console.log(`Exported ${rows.length} arrangements to data/arrangement-master.csv`);
