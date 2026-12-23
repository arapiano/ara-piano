import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

const apiKey = process.env.YOUTUBE_DATA_API_KEY || process.env.YOUTUBE_API_KEY;
if (!apiKey) {
  console.error("YouTube Data API key is not configured. Add YOUTUBE_DATA_API_KEY to .env.local; never commit or paste the key into reports.");
  process.exit(2);
}

const flatPath = path.join(root, "data/imports/youtube-channel-flat.json");
const outputPath = path.join(root, "data/imports/youtube-descriptions.json");
const reportPath = path.join(root, "reports/youtube-api-collection.json");
const flat = JSON.parse(fs.readFileSync(flatPath, "utf8"));
if (process.argv.includes("--discover")) {
  const get = async (resource, query) => {
    const res = await fetch("https://www.googleapis.com/youtube/v3/" + resource + "?" + new URLSearchParams({part:"contentDetails", ...query}), { headers: {"X-Goog-Api-Key":apiKey} });
    if (!res.ok) throw Error(resource + " HTTP " + res.status);
    return res.json();
  };
  const playlistId = (await get("channels",{id:flat.channel_id})).items[0].contentDetails.relatedPlaylists.uploads;
  const ids = new Set(flat.entries.map(entry => entry.id));
  let pageToken;
  do {
    const page = await get("playlistItems",{playlistId,maxResults:"50",...(pageToken ? {pageToken} : {})});
    for (const {contentDetails:{videoId:id}} of page.items) if (id && !ids.has(id)) {
      ids.add(id);
      flat.entries.push({id});
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  if (flat.entries.length !== JSON.parse(fs.readFileSync(flatPath)).entries.length) fs.writeFileSync(flatPath, JSON.stringify(flat,null,2)+"\n");
}
const existing = fs.existsSync(outputPath) ? JSON.parse(fs.readFileSync(outputPath, "utf8")) : [];
const byId = new Map(existing.map((item) => [item.id, item]));
const refreshDaysArg = process.argv.find((item) => item.startsWith("--refresh-stale="));
const refreshDays = refreshDaysArg ? Number(refreshDaysArg.split("=")[1]) : null;
const staleBefore = refreshDays ? Date.now() - refreshDays * 86_400_000 : null;
const needsFetch = (entry) => {
  if (process.argv.includes("--all")) return true;
  const item = byId.get(entry.id);
  if (!item || item.status !== "collected") return true;
  if (!staleBefore) return false;
  return !item.fetchedAt || Date.parse(item.fetchedAt) < staleBefore;
};
const targets = flat.entries.filter(needsFetch);
const servicePatterns = {
  Piascore: /(?:store|publish)\.piascore\.com\/scores\/\d+/gi,
  mymusic5: /(?:www\.)?mymusic5\.com\/(?:applink\?sheet_id=\d+|[^\s<]+)/gi,
  kokomu: /(?:www\.)?kokomu\.jp\/sheet-music\/[^\s<]+/gi,
  mucome: /mucome\.net\/(?:work\?id=\d+|[^\s<]+)/gi,
  Mapianist: /(?:www\.)?mapianist\.com\/sheet\/\d+/gi,
};
const cleanUrl = (value) => value.replace(/[),.;。、）】]+$/g, "").replace("https://publish.piascore.com/", "https://store.piascore.com/");
const extractLinks = (description) => Object.fromEntries(Object.entries(servicePatterns).map(([service, pattern]) => [service, [...new Set((description.match(pattern) || []).map((value) => cleanUrl(value.startsWith("http") ? value : `https://${value}`)))]]));
const batches = [];
for (let index = 0; index < targets.length; index += 50) batches.push(targets.slice(index, index + 50));
const missingFromApi = [];
let requests = 0;

for (const [batchIndex, batch] of batches.entries()) {
  const endpoint = new URL("https://www.googleapis.com/youtube/v3/videos");
  endpoint.searchParams.set("part", "snippet");
  endpoint.searchParams.set("id", batch.map((item) => item.id).join(","));
  const response = await fetch(endpoint,{headers:{"X-Goog-Api-Key":apiKey}});
  requests++;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const reason = body?.error?.errors?.[0]?.reason || body?.error?.status || `HTTP ${response.status}`;
    console.error(`YouTube Data API request ${batchIndex + 1}/${batches.length} failed: ${reason}. The API key was not printed.`);
    fs.writeFileSync(reportPath, `${JSON.stringify({ attemptedVideos: targets.length, completedRequests: requests - 1, failedRequest: batchIndex + 1, reason }, null, 2)}\n`);
    process.exit(1);
  }
  if (!Array.isArray(body.items)) throw Error("Invalid videos response");
  const returned = new Map(body.items.map((item) => [item.id, item]));
  for (const entry of batch) {
    const item = returned.get(entry.id);
    if (!item) {
      byId.set(entry.id, {...byId.get(entry.id), id:entry.id, status:"unavailable"});
      missingFromApi.push({ id: entry.id, title: entry.title || "", reason: "Not returned by videos.list (private, deleted, or unavailable)" });
      continue;
    }
    const snippet = item.snippet || {};
    const description = snippet.description || "";
    byId.set(entry.id, {
      id: entry.id,
      url: `https://www.youtube.com/watch?v=${entry.id}`,
      title: snippet.title || entry.title || "",
      description,
      links: extractLinks(description),
      channelTitle: snippet.channelTitle || "",
      publishedAt: snippet.publishedAt || "",
      tags: snippet.tags || [],
      status: "collected",
      source: "YouTube Data API v3 videos.list",
      fetchedAt: new Date().toISOString(),
    });
  }
  fs.writeFileSync(outputPath+".tmp", JSON.stringify(flat.entries.map(entry=>byId.get(entry.id)||{...entry,status:"failed",links:{},description:""}),null,2)+"\n");
  fs.renameSync(outputPath+".tmp",outputPath);
  console.log(`API batch ${batchIndex + 1}/${batches.length}: ${Math.min((batchIndex + 1) * 50, targets.length)}/${targets.length} target videos processed`);
}

const final = flat.entries.map((entry) => byId.get(entry.id)).filter(Boolean);
const report = {
  channelVideos: flat.entries.length,
  previouslyCollected: existing.filter((item) => item.status === "collected").length,
  requestedVideos: targets.length,
  apiRequests: requests,
  collectedTotal: final.filter((item) => item.status === "collected").length,
  remainingUncollected: flat.entries.length - final.filter((item) => item.status === "collected").length,
  notReturnedByApi: missingFromApi.length,
  missingFromApi,
  completedAt: new Date().toISOString(),
};
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
