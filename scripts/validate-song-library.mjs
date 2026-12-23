import fs from "node:fs";

const source = JSON.parse(fs.readFileSync(new URL("../src/data/sheet-music.json", import.meta.url), "utf8"));
const songs = JSON.parse(fs.readFileSync(new URL("../src/data/song-library.json", import.meta.url), "utf8"));
const arrangements = songs.flatMap((song) => song.arrangements.map((arrangement) => ({ song, arrangement })));
const sourceUrls = source.flatMap((item) => item.purchaseLinks.map((link) => `${link.service}\t${link.url}`)).sort();
const groupedUrls = arrangements.flatMap(({ arrangement }) => arrangement.listings.map((link) => `${link.service}\t${link.url}`)).sort();
const sourceSlugs = source.map((item) => item.slug).sort();
const groupedSlugs = arrangements.flatMap(({ arrangement }) => arrangement.legacySlugs).sort();
const groupedRecordIds = arrangements.flatMap(({ arrangement }) => arrangement.sourceRecordIds).sort();
const sourceRecordIds = source.map((item) => item.id || item.slug).sort();
const unique = (values) => new Set(values).size === values.length;
const same = (left, right) => left.length === right.length && left.every((value, index) => value === right[index]);
const includesAll = (required, actual) => {
  const pool = new Set(actual);
  return required.every((value) => pool.has(value));
};

const checks = {
  sourceRecords: source.length,
  uniqueSongs: songs.length,
  arrangements: arrangements.length,
  sourceRecords: groupedRecordIds.length,
  sourceListings: sourceUrls.length,
  groupedListings: groupedUrls.length,
  uniqueSongIds: unique(songs.map((song) => song.id)),
  uniqueCanonicalSlugs: unique(songs.map((song) => song.slug)),
  allLegacySlugsPreserved: same(sourceSlugs, groupedSlugs),
  allSourceRecordsPreserved: same(sourceRecordIds, groupedRecordIds),
  allListingLinksPreserved: includesAll(sourceUrls, groupedUrls.concat(arrangements.flatMap(({arrangement:a})=>(a.excludedListings||[]).map(l=>l.service+"\t"+l.url)))),
};

console.log(JSON.stringify(checks, null, 2));
if (!checks.uniqueSongIds || !checks.uniqueCanonicalSlugs || !checks.allLegacySlugsPreserved || !checks.allSourceRecordsPreserved || !checks.allListingLinksPreserved) process.exit(1);
