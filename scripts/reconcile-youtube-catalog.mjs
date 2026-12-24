import { parseTitle } from "../src/lib/difficulty.mjs";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { parseCsv, toCsv } from "./csv-utils.mjs";

const root = new URL("../", import.meta.url);
const scores = JSON.parse(fs.readFileSync(new URL("src/data/sheet-music.json", root), "utf8"));
const videos = JSON.parse(fs.readFileSync(new URL("data/imports/youtube-descriptions.json", root), "utf8"));
const arrangementPath = new URL("data/arrangement-overrides.csv", root);
const songPath = new URL("data/song-group-overrides.csv", root);
const existingArrangement = parseCsv(fs.readFileSync(arrangementPath, "utf8"));
const existingSong = parseCsv(fs.readFileSync(songPath, "utf8"));

const urlKey = (value = "") => {
  try {
    const url = new URL(value.replaceAll("&amp;", "&"));
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("piascore.com")) return `Piascore:${url.pathname.match(/\/scores\/(\d+)/)?.[1] || url.pathname}`;
    if (host.includes("kokomu.")) return `kokomu:${url.pathname.match(/\/(?:sheet-music|sheet)\/[^/]*?(\d+)(?:\/|$)/)?.[1] || url.pathname}`;
    if (host.includes("mymusic5.com")) return `mymusic5:${url.searchParams.get("sheet_id") || url.pathname.match(/\/(\d+)\/?$/)?.[1] || url.pathname}`;
    if (host.includes("mucome.net")) return `mucome:${url.searchParams.get("id") || url.pathname}`;
    if (host.includes("mapianist.com")) return `Mapianist:${url.pathname.match(/\/sheet\/(\d+)/)?.[1] || url.pathname}`;
    return `${host}:${url.pathname}${url.search}`;
  } catch { return value.trim(); }
};
const hash = (value) => createHash("sha1").update(value).digest("hex").slice(0, 12);
const recordByUrl = new Map();
for (const score of scores) for (const link of score.purchaseLinks) {
  const key = urlKey(link.url);
  if (!recordByUrl.has(key)) recordByUrl.set(key, []);
  recordByUrl.get(key).push(score);
}

const arrangementByRecord = new Map(existingArrangement.map((row) => [row.record_id, row]));
const songByRecord = new Map(existingSong.map((row) => [row.record_id, row]));
const generatedArrangement = [];
const generatedSong = [];
const unmatched = [];
const conflicts = [];
const newListings = [];
const listingSupplements = [];
let videosWithLinks = 0;
let matchedLinks = 0;
let descriptionLinks = 0;

// Resolve duplicate lesson/short videos as a unit, never by incidental API order.
const candidates = videos.filter(item => item.status === "collected");
const keys = video => Object.values(video.links).flat().map(urlKey);
const owners = new Map();
for (const video of candidates.filter(v=>Object.values(v.links).every(us=>us.length<=1))) {
  for (const k of keys(video)) {
    if (!owners.has(k)) owners.set(k,[]);
    owners.get(k).push(video);
  }
}
for (const video of candidates) {
  const links = Object.entries(video.links || {}).flatMap(([service, urls]) => urls.map((url) => ({ service, url, key: urlKey(url) })));
  descriptionLinks += links.length;
  if (links.length) videosWithLinks++;
  const mixedServices = Object.entries(video.links || {}).filter(([, urls]) => urls.length > 1);
  if (mixedServices.length) {
    conflicts.push({ video_id: video.id, video_title: video.title, record_ids: "", reason: `Multiple URLs from the same service may represent different versions: ${mixedServices.map(([service, urls]) => `${service}(${urls.length})`).join("|")}` });
    continue;
  }
  const overlapping = [...new Set(keys(video).flatMap(k=>owners.get(k)||[]))];
  const complete = overlapping.filter(v=>overlapping.every(other=>keys(other).every(k=>keys(v).includes(k))));
  if (overlapping.length && !complete.length) {
    conflicts.push({video_id:video.id,video_title:video.title,reason:"Shared product with incompatible link sets"});
    continue;
  }
  const preferred = complete.find(v=>!/＃shorts|#shorts|Part[1-9]|ポイント解説/i.test(v.title) && parseTitle(v.title)) || complete[0];
  if (preferred && preferred!==video) continue;
  const matchedRecords = [];
  for (const link of links) {
    const records = recordByUrl.get(link.key) || [];
    if (!records.length) newListings.push({ video_id: video.id, video_title: video.title, service: link.service, url: link.url, reason: "URL not present in source catalog" });
    else {
      matchedLinks++;
      for (const record of records) matchedRecords.push(record);
    }
  }
  const uniqueRecords = [...new Map(matchedRecords.map((record) => [record.id || record.slug, record])).values()];
  if (!uniqueRecords.length) {
    if (links.length) unmatched.push({ video_id: video.id, video_title: video.title, youtube_url: video.url, sales_links: links.length, reason: "No sales URL matched the source catalog" });
    continue;
  }
  const curatedIds = [...new Set(uniqueRecords.map((record) => arrangementByRecord.get(record.id || record.slug)?.arrangement_id).filter(Boolean))];
  if (curatedIds.length > 1) {
    conflicts.push({ video_id: video.id, video_title: video.title, record_ids: uniqueRecords.map((record) => record.id || record.slug).join("|"), reason: `Matches multiple curated arrangements: ${curatedIds.join("|")}` });
    continue;
  }
  const arrangementId = curatedIds[0] || `arr-youtube-${video.id}`;
  const explicitSongIds = [...new Set(uniqueRecords.map((record) => songByRecord.get(record.id || record.slug)?.song_id).filter(Boolean))];
  if (explicitSongIds.length > 1) {
    conflicts.push({ video_id: video.id, video_title: video.title, record_ids: uniqueRecords.map((record) => record.id || record.slug).join("|"), reason: `Matches multiple curated songs: ${explicitSongIds.join("|")}` });
    continue;
  }
  const songId = explicitSongIds[0] || `song-youtube-${hash(video.title.replace(/\s*[|｜].*$/, "").trim().toLowerCase())}`;
  for (const record of uniqueRecords) {
    const recordId = record.id || record.slug;
    if (!arrangementByRecord.has(recordId)) generatedArrangement.push({ record_id: recordId, arrangement_id: arrangementId, label_ja: "", label_en: "", youtube_url: video.url, note: "Auto-matched by exact sales URL in YouTube description" });
    if (!songByRecord.has(recordId)) generatedSong.push({ record_id: recordId, song_id: songId, note: "Auto-grouped by exact sales URL in YouTube description" });
  }
  for (const link of links.filter((item) => !(recordByUrl.get(item.key) || []).length)) {
    listingSupplements.push({ arrangement_id: arrangementId, service: link.service, url: link.url, youtube_url: video.url, evidence: "Exact URL published in matching YouTube description" });
  }
}

const dedupe = (rows, key) => [...new Map(rows.map((row) => [key(row), row])).values()];
const arrangements = dedupe(generatedArrangement, (row) => row.record_id);
const songs = dedupe(generatedSong, (row) => row.record_id);
fs.writeFileSync(new URL("data/youtube-arrangement-overrides.csv", root), toCsv(arrangements, ["record_id", "arrangement_id", "label_ja", "label_en", "youtube_url", "note"]));
fs.writeFileSync(new URL("data/youtube-song-overrides.csv", root), toCsv(songs, ["record_id", "song_id", "note"]));
fs.writeFileSync(new URL("data/youtube-listing-supplements.csv", root), toCsv(dedupe(listingSupplements, (row) => `${row.arrangement_id}\t${row.service}\t${urlKey(row.url)}`), ["arrangement_id", "service", "url", "youtube_url", "evidence"]));
fs.writeFileSync(new URL("reports/youtube-new-listings.csv", root), toCsv(newListings, ["video_id", "video_title", "service", "url", "reason"]));
fs.writeFileSync(new URL("reports/youtube-unmatched-videos.csv", root), toCsv(unmatched, ["video_id", "video_title", "youtube_url", "sales_links", "reason"]));
fs.writeFileSync(new URL("reports/youtube-reconciliation-conflicts.csv", root), toCsv(conflicts, ["video_id", "video_title", "record_ids", "reason"]));
const manualReview = [
  ...conflicts.map((row) => ({ type: "mixed-version-description", video_id: row.video_id, video_title: row.video_title, detail: row.reason })),
  ...unmatched.map((row) => ({ type: "unmatched-product", video_id: row.video_id, video_title: row.video_title, detail: `${row.reason}; ${row.sales_links} sales link(s)` })),
];
fs.writeFileSync(new URL("reports/manual-review-phase2.6.csv", root), toCsv(manualReview, ["type", "video_id", "video_title", "detail"]));
const stats = { channelVideos: videos.length, descriptionsCollected: videos.filter((item) => item.status === "collected").length, descriptionsFailed: videos.filter((item) => item.status === "failed").length, videosWithSalesLinks: videosWithLinks, descriptionLinks, matchedLinks, newListingUrls: newListings.length, integratedNewListings: listingSupplements.length, generatedArrangementOverrides: arrangements.length, generatedSongOverrides: songs.length, conflicts: conflicts.length, unmatchedVideos: unmatched.length };
fs.writeFileSync(new URL("reports/youtube-reconciliation-stats.json", root), JSON.stringify(stats, null, 2) + "\n");
console.log(JSON.stringify(stats, null, 2));
