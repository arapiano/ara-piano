import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const flat = JSON.parse(fs.readFileSync(path.join(root, "data/imports/youtube-channel-flat.json"), "utf8"));
const outputPath = path.join(root, "data/imports/youtube-descriptions.json");
const existing = fs.existsSync(outputPath) ? JSON.parse(fs.readFileSync(outputPath, "utf8")) : [];
const byId = new Map(existing.map((item) => [item.id, item]));
const retryFailed = process.argv.includes("--retry-failed");
const delay = Number(process.argv.find((item) => item.startsWith("--delay="))?.split("=")[1] || 350);
const limit = Number(process.argv.find((item) => item.startsWith("--limit="))?.split("=")[1] || Infinity);
const targets = flat.entries.filter((entry) => !byId.has(entry.id) || (retryFailed && byId.get(entry.id)?.status === "failed")).slice(0, limit);
const servicePatterns = {
  Piascore: /store\.piascore\.com\/scores\/\d+/gi,
  mymusic5: /(?:www\.)?mymusic5\.com\/(?:applink\?sheet_id=\d+|[^\s<]+)/gi,
  kokomu: /(?:www\.)?kokomu\.jp\/sheet-music\/[^\s<]+/gi,
  mucome: /mucome\.net\/(?:work\?id=\d+|[^\s<]+)/gi,
  Mapianist: /(?:www\.)?mapianist\.com\/sheet\/\d+/gi,
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cleanUrl = (value) => value.replace(/[),.;。、）】]+$/g, "");

async function collect(entry) {
  const url = `https://www.youtube.com/watch?v=${entry.id}`;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const match = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
      if (!match) throw new Error("shortDescription missing");
      const description = JSON.parse(`"${match[1]}"`);
      const links = {};
      for (const [service, pattern] of Object.entries(servicePatterns)) links[service] = [...new Set((description.match(pattern) || []).map((value) => cleanUrl(value.startsWith("http") ? value : `https://${value}`)))];
      return { id: entry.id, url, title: entry.title || "", description, links, status: "collected" };
    } catch (error) {
      if (attempt === 3) return { id: entry.id, url, title: entry.title || "", description: "", links: {}, status: "failed", error: String(error.message || error) };
      await sleep(attempt * 800);
    }
  }
}

let completed = 0;
for (let index = 0; index < targets.length; index += 2) {
  const batch = targets.slice(index, index + 2);
  const results = await Promise.all(batch.map(collect));
  for (const result of results) byId.set(result.id, result);
  completed += results.length;
  if (completed % 20 === 0 || completed === targets.length) {
    fs.writeFileSync(outputPath, `${JSON.stringify([...byId.values()], null, 2)}\n`);
    console.log(`Collected ${byId.size}/${flat.entries.length}`);
  }
  await sleep(delay);
}

const final = [...byId.values()];
fs.writeFileSync(outputPath, `${JSON.stringify(final, null, 2)}\n`);
console.log(JSON.stringify({ videos: final.length, collected: final.filter((item) => item.status === "collected").length, failed: final.filter((item) => item.status === "failed").length }, null, 2));
