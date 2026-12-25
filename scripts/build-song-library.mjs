import { parseTitle } from "../src/lib/difficulty.mjs";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { parseCsv, toCsv } from "./csv-utils.mjs";

const scores = JSON.parse(fs.readFileSync(new URL("../src/data/sheet-music.json", import.meta.url), "utf8"));
const overridePath = new URL("../data/song-group-overrides.csv", import.meta.url);
const youtubeSongOverridePath = new URL("../data/youtube-song-overrides.csv", import.meta.url);
const overrides = new Map([
  ...(fs.existsSync(youtubeSongOverridePath) ? parseCsv(fs.readFileSync(youtubeSongOverridePath, "utf8")) : []),
  ...(fs.existsSync(overridePath) ? parseCsv(fs.readFileSync(overridePath, "utf8")) : []),
].map((row) => [row.record_id, row.song_id]));
const arrangementOverridePath = new URL("../data/arrangement-overrides.csv", import.meta.url);
const youtubeArrangementOverridePath = new URL("../data/youtube-arrangement-overrides.csv", import.meta.url);
const youtubeArrangementOverrides = new Map((fs.existsSync(youtubeArrangementOverridePath) ? parseCsv(fs.readFileSync(youtubeArrangementOverridePath, "utf8")) : []).map((row) => [row.record_id, row]));
const curatedArrangementOverrides = new Map((fs.existsSync(arrangementOverridePath) ? parseCsv(fs.readFileSync(arrangementOverridePath, "utf8")) : []).map((row) => [row.record_id, row]));
const releases=JSON.parse(fs.readFileSync(new URL("../data/release-evidence.json", import.meta.url)));
for(const [id,{record}] of Object.entries(releases)){
  const source=scores.find(s=>s.id===record);
  if(source?.youtubeId!==id)throw Error("Check release "+id);
  if(!curatedArrangementOverrides.has(record))youtubeArrangementOverrides.set(record,{record_id:record,arrangement_id:"arr-youtube-"+id,youtube_url:"https://www.youtube.com/watch?v="+id});
  if(!parseCsv(fs.readFileSync(overridePath,"utf8")).some(r=>r.record_id===record))overrides.set(record,"song-youtube-"+id);
}
const arrangementOverrides = new Map([
  ...youtubeArrangementOverrides.values(),
  ...curatedArrangementOverrides.values(),
].map((row) => [row.record_id, row]));
const metadataOverridePath = new URL("../data/song-metadata-overrides.csv", import.meta.url);
const metadataOverrides = new Map((fs.existsSync(metadataOverridePath) ? parseCsv(fs.readFileSync(metadataOverridePath, "utf8")) : []).map((row) => [row.song_id, row]));
const listingSupplementPath = new URL("../data/youtube-listing-supplements.csv", import.meta.url);
const listingSupplements = fs.existsSync(listingSupplementPath) ? parseCsv(fs.readFileSync(listingSupplementPath, "utf8")) : [];
const youtubeDescriptionsPath = new URL("../data/imports/youtube-descriptions.json", import.meta.url);
const youtubeDescriptions = fs.existsSync(youtubeDescriptionsPath) ? JSON.parse(fs.readFileSync(youtubeDescriptionsPath, "utf8")) : [];
const corrections = new Map(parseCsv(fs.readFileSync(new URL("../data/verified-versions.csv",import.meta.url),"utf8")).map(row=>[row.arrangement_id,row]));
const thumbnailKeys = new Map();
for (const row of parseCsv(fs.readFileSync(new URL("../data/thumbnail-keys.csv", import.meta.url), "utf8"))) {
  if (!row.video_id || !["61", "88"].includes(row.detected) || thumbnailKeys.has(row.arrangement_id)) {
    throw Error("Review thumbnail entry for " + row.arrangement_id);
  }
  thumbnailKeys.set(row.arrangement_id, row);
}
const verifiedLinks = parseCsv(fs.readFileSync(new URL("../data/verified-links.csv",import.meta.url),"utf8"));
const youtubeStars = new Map(youtubeDescriptions.map((video) => {
  // Description text can contain links to other tutorials with unrelated ratings.
  return [video.id, parseTitle(video.title || "")?.stars];
}));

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
    .replaceAll("&#x27;", "'")
    .replace(/[（(][^）)]*[）)]/g, (part) => descriptorTest.test(part) ? "" : part)
    .replace(descriptorPattern, "")
    .trim().replace(/(?:楽譜|score|\s+ver(?:sion)?)[.!。．]*$/gi, "")
    .replace(/\s+\.$/,"")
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
const youtubeId = (value = "") => value.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})/)?.[1] || "";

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

const blocked = new Set();
for (const name of ["store-exceptions","mymusic-availability"]) {
  const path=new URL("../reports/"+name+".csv",import.meta.url);
  if(fs.existsSync(path)) for(const row of parseCsv(fs.readFileSync(path,"utf8"))) {
    if(["missing","unavailable"].includes(row.status)) blocked.add(productKey(row.url));
  }
}
function productKey(url) {
  const u=new URL(url);
  return u.hostname.replace(/^www\./,"")+":"+(u.searchParams.get("sheet_id")||u.searchParams.get("id")||u.pathname.match(/\d+$/)?.[0]||u.pathname);
}
const songs = [...groups.entries()].map(([id, arrangements]) => {
  const representative = arrangements.find((item) => hasService(item, "Piascore")) || arrangements[0];
  const metadata = metadataOverrides.get(id);
  const titleAliasesList = [...new Set(arrangements.flatMap((item) => [item.title.ja, item.title.en]).filter(Boolean))];
  const artistAliases = [...new Set(arrangements.flatMap((item) => [item.artist.ja, item.artist.en, item.composer?.ja, item.composer?.en]).filter(Boolean))];
  const arrangementGroups = new Map();
  for (const item of arrangements) {
    const recordId = item.id || item.slug;
    const arrangementId = arrangementOverrides.get(recordId)?.arrangement_id || recordId;
    if (!arrangementGroups.has(arrangementId)) arrangementGroups.set(arrangementId, []);
    arrangementGroups.get(arrangementId).push(item);
  }
  return {
    id,
    slug: representative.slug,
    legacySlugs: [...new Set(arrangements.map((item) => item.slug))],
    title: { ja: metadata?.title_ja || (releases[representative.youtubeId] && representative.title.ja) || displayTitle(representative.title.ja || representative.title.en), en: metadata?.title_en || (releases[representative.youtubeId] && representative.title.en) || displayTitle(representative.title.en || representative.title.ja) },
    artist: { ja: metadata?.artist_ja || representative.artist.ja || representative.artist.en, en: metadata?.artist_en || representative.artist.en || representative.artist.ja },
    composer: { ja: metadata?.composer_ja || representative.composer?.ja || "", en: metadata?.composer_en || representative.composer?.en || "" },
    titleAliases: [...new Set([...titleAliasesList, ...(metadata?.title_aliases || "").split("|").filter(Boolean)])],
    artistAliases,
    arrangements: [...arrangementGroups.entries()].map(([arrangementId, records]) => {
      const item = records.find((record) => hasService(record, "Piascore")) || records[0];
      const overrideRows = records.map((record) => arrangementOverrides.get(record.id || record.slug)).filter(Boolean);
      const override = overrideRows.find((row) => row.label_ja || row.label_en || row.youtube_url);
      const supplemental = listingSupplements.filter((row) => row.arrangement_id === arrangementId).map((row) => ({ service: row.service, url: row.url }));
      const video = youtubeId(override?.youtube_url) || records.find(record=>record.youtubeId)?.youtubeId;
      const keyboard = thumbnailKeys.get(arrangementId);
      if (keyboard && (keyboard.video_id !== video || records.some(record => record.keys && record.keys !== Number(keyboard.detected)))) {
        throw Error("Review keyboard or video conflict for " + arrangementId);
      }
      const correction = corrections.get(arrangementId);
      if (correction?.stars && (!/^(10|[1-9])$/.test(correction.stars) ||
          (youtubeStars.has(video) && youtubeStars.get(video) != null && youtubeStars.get(video) !== Number(correction.stars)))) {
        throw Error("Review verified star rating for " + arrangementId);
      }
      if (correction && correction.video_id !== video) throw Error("Review metadata for "+arrangementId);
      const all = [...records.flatMap(record=>record.purchaseLinks), ...supplemental];
      for (const row of verifiedLinks.filter(row=>row.arrangement_id===arrangementId)) {
        if (row.video_id!==video || all.some(l=>l.service===row.service && productKey(l.url)!==productKey(row.url))) throw Error("Review listing conflict: "+arrangementId);
        if (!all.some(l=>l.service===row.service)) all.push({service:row.service,url:row.url});
      }
      const excludedListings = all.filter(l=>blocked.has(productKey(l.url)) || /(^|\.)musicnotes\.com$/i.test(new URL(l.url).hostname) || l.url.includes("mucome.net/creater/"));
      const listings = [...new Map(all.filter(l=>!excludedListings.includes(l)).map(l=>[productKey(l.url),l])).values()];
      const recordIds = records.map((record) => record.id || record.slug);
      const ownerConfirmed = recordIds.some((recordId) => curatedArrangementOverrides.has(recordId));
      const youtubeConfirmed = recordIds.some((recordId) => youtubeArrangementOverrides.has(recordId));
      return {
        id: arrangementId,
        sourceRecordIds: recordIds,
        legacySlug: item.slug,
        legacySlugs: records.map((record) => record.slug),
        label: { ja: override?.label_ja || "", en: override?.label_en || "" },
        difficulty: correction?.difficulty || item.difficulty,
        transposition: records.some((record) => transpositionPattern.test(`${record.title.ja} ${record.title.en}`)) ? "down-semitone" : null,
        keys: item.keys ?? (keyboard ? Number(keyboard.detected) : null),
        arrangement: correction?.arrangement || item.arrangement,
        length: correction?.length || item.length,
        genre: correction?.genre || item.genre,
        occasions: [...new Set([...records.flatMap(record=>record.occasions),...(correction?.occasions.split("|").filter(Boolean)||[])])],
        features: item.features,
        youtubeId: youtubeId(override?.youtube_url) || records.find((record) => record.youtubeId)?.youtubeId,
        stars: Number(correction?.stars) || releases[video]?.stars || youtubeStars.get(video) || null,
        verification: keyboard && item.verification?.fields
          ? { ...item.verification, fields: item.verification.fields.filter(field => field !== "keys") }
          : item.verification,
        publicationStatus: listings.length && (ownerConfirmed || youtubeConfirmed) ? "published" : "review",
        ...(excludedListings.length ? {excludedListings} : {}),
        publicationEvidence: ownerConfirmed ? "owner-confirmed" : youtubeConfirmed ? "youtube-description-exact-url" : "unverified-source-record",
        listings,
      };
    }),
  };
}).sort((a, b) => a.title.ja.localeCompare(b.title.ja, "ja"));

const afterLinks = songs.reduce((sum, song) => sum + song.arrangements.reduce((subtotal, item) => subtotal + item.listings.length, 0), 0);
const arrangementCount = songs.reduce((sum, song) => sum + song.arrangements.length, 0);
const sourceRecordCount = songs.reduce((sum, song) => sum + song.arrangements.reduce((subtotal, item) => subtotal + item.sourceRecordIds.length, 0), 0);
if (sourceRecordCount !== scores.length) throw new Error(`Source record loss: ${scores.length} -> ${sourceRecordCount}`);
const outputLinkSet = new Set(songs.flatMap(song=>song.arrangements.flatMap(a=>[...a.listings,...(a.excludedListings||[])].map(l=>l.service+"\t"+l.url))));
const missingSourceLinks = scores.flatMap((score) => score.purchaseLinks).filter((link) => !outputLinkSet.has(`${link.service}\t${link.url}`));
if (missingSourceLinks.length) throw new Error(`Listing loss: ${missingSourceLinks.length} source URLs are absent from generated data`);

fs.writeFileSync(new URL("../src/data/song-library.json", import.meta.url), JSON.stringify(songs, null, 2) + "\n");
const reviewRows = songs.filter((song) => song.arrangements.length > 1).map((song) => ({ song_id: song.id, title: song.title.ja, artist: song.artist.ja, arrangements: song.arrangements.length, legacy_slugs: song.legacySlugs.join("|") }));
fs.writeFileSync(new URL("../reports/song-grouping-review.csv", import.meta.url), toCsv(reviewRows, ["song_id", "title", "artist", "arrangements", "legacy_slugs"]));
const serviceCounts = {};
for (const song of songs) for (const arrangement of song.arrangements) for (const listing of arrangement.listings) serviceCounts[listing.service] = (serviceCounts[listing.service] || 0) + 1;
const publishedArrangements = songs.flatMap((song) => song.arrangements).filter((arrangement) => arrangement.publicationStatus === "published");
const publishedSongs = songs.filter((song) => song.arrangements.some((arrangement) => arrangement.publicationStatus === "published"));
const publishedListings = publishedArrangements.flatMap((arrangement) => arrangement.listings);
const publishedServiceCounts = {};
for (const listing of publishedListings) publishedServiceCounts[listing.service] = (publishedServiceCounts[listing.service] || 0) + 1;
const stats = { songs: songs.length, arrangements: arrangementCount, sourceRecords: sourceRecordCount, listings: afterLinks, services: serviceCounts, groupedSongs: reviewRows.length, publishedSongs: publishedSongs.length, publishedArrangements: publishedArrangements.length, publishedListings: publishedListings.length, publishedServices: publishedServiceCounts, reviewSongs: songs.length - publishedSongs.length, reviewArrangements: arrangementCount - publishedArrangements.length };
fs.writeFileSync(new URL("../reports/song-library-stats.json", import.meta.url), JSON.stringify(stats, null, 2) + "\n");
const marketStats = (services) => {
  const arrangements = songs.flatMap((song) => song.arrangements.map((arrangement) => ({ song, arrangement }))).filter(({ arrangement }) => arrangement.publicationStatus === "published" && arrangement.listings.some((listing) => services.includes(listing.service)));
  const visibleSongs = new Set(arrangements.map(({ song }) => song.id));
  const links = arrangements.flatMap(({ arrangement }) => arrangement.listings.filter((listing) => services.includes(listing.service)));
  const serviceCounts = Object.fromEntries(services.map((service) => [service, links.filter((listing) => listing.service === service).length]));
  return { songs: visibleSongs.size, arrangements: arrangements.length, youtubeLinks: arrangements.filter(({ arrangement }) => arrangement.youtubeId).length, purchaseLinks: links.length, services: serviceCounts };
};
const publicationStats = { overall: { songs: publishedSongs.length, arrangements: publishedArrangements.length, youtubeLinks: publishedArrangements.filter((arrangement) => arrangement.youtubeId).length, purchaseLinks: publishedListings.length, services: publishedServiceCounts }, ja: marketStats(["Piascore", "mymusic5", "kokomu", "mucome"]), en: marketStats(["mymusic5", "Mapianist"]), review: { songs: songs.length - publishedSongs.length, arrangements: arrangementCount - publishedArrangements.length } };
fs.writeFileSync(new URL("../reports/publication-status.json", import.meta.url), JSON.stringify(publicationStats, null, 2) + "\n");
const unpublishedRows = songs.flatMap((song) => song.arrangements.filter((arrangement) => arrangement.publicationStatus !== "published").map((arrangement) => ({ song_id: song.id, arrangement_id: arrangement.id, title: song.title.ja, artist: song.artist.ja, evidence: arrangement.publicationEvidence, services: arrangement.listings.map((listing) => listing.service).join("|"), source_record_ids: arrangement.sourceRecordIds.join("|") })));
fs.writeFileSync(new URL("../reports/unpublished-arrangements.csv", import.meta.url), toCsv(unpublishedRows, ["song_id", "arrangement_id", "title", "artist", "evidence", "services", "source_record_ids"]));
console.log(JSON.stringify(stats, null, 2));
