import fs from "node:fs";
import { toCsv } from "./csv-utils.mjs";

const configs = {
  kokomu: { service: "kokomu", base: "https://www.kokomu.jp/artist/ARAPIANO", product: "/sheet-music/", maxPages: 50, delay: 1600, order: "title-artist" },
  mapianist: { service: "Mapianist", base: "https://www.mapianist.com/profile/1058756/sheet/post", product: "/sheet/", maxPages: 50, delay: 1600, order: "artist-title" },
  mymusic5: { service: "mymusic5", base: "https://www.mymusic5.com/ja/ARAPIANO", product: "/ja/arapiano/", maxPages: 5, delay: 1600, order: "title-artist" },
};
const key = process.argv[2];
const config = configs[key];
if (!config) throw new Error(`Usage: node scripts/collect-public-catalog.mjs ${Object.keys(configs).join("|")}`);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const products = new Map();
const fields = (first, second) => config.order === "artist-title"
  ? { source_title: second, source_artist: first }
  : { source_title: first, source_artist: second };

function visit(value, callback) {
  if (Array.isArray(value)) for (const item of value) visit(item, callback);
  else if (value && typeof value === "object") { callback(value); for (const child of Object.values(value)) visit(child, callback); }
}

for (let page = 1; page <= config.maxPages; page++) {
  if (page > 1) await delay(config.delay);
  const url = `${config.base}${page === 1 ? "" : `?page=${page}`}`;
  const response = await fetch(url, { headers: { "User-Agent": "ARA-PIANO-catalog-maintenance/1.0" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const html = await response.text();
  const before = products.size;
  for (const match of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(match[1]);
      visit(data, (node) => {
        if (node["@type"] !== "ListItem" || typeof node.url !== "string" || !node.url.toLowerCase().includes(config.product)) return;
        const withoutMaker = String(node.name || "").replace(/\s+by\s+(ARA\s*PIANO|ARAPIANO|新本和正).*$/i, "").trim();
        const split = withoutMaker.lastIndexOf(" - ");
        const parsed = fields(split > 0 ? withoutMaker.slice(0, split).trim() : withoutMaker, split > 0 ? withoutMaker.slice(split + 3).trim() : "");
        products.set(node.url, { service: config.service, ...parsed, product_url: node.url, source_page: page });
      });
    } catch { /* Ignore unrelated invalid JSON-LD blocks. */ }
  }
  for (const match of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const href = match[1];
    if (!href.toLowerCase().includes(config.product)) continue;
    const titleUnit = match[2].match(/<h3[^>]*class="[^"]*title-unit[^"]*"[^>]*>([\s\S]*?)<\/h3>/)?.[1];
    if (!titleUnit) continue;
    const clean = titleUnit.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    const split = clean.lastIndexOf(" - ");
    const productUrl = href.startsWith("http") ? href : new URL(href, config.base).href;
    const parsed = fields(split > 0 ? clean.slice(0, split).trim() : clean, split > 0 ? clean.slice(split + 3).trim() : "");
    products.set(productUrl, { service: config.service, ...parsed, product_url: productUrl, source_page: page });
  }
  console.log(`${key} page ${page}: ${products.size - before} new products`);
  if (products.size === before) break;
}

fs.mkdirSync(new URL("../data/imports/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`../data/imports/${key}.csv`, import.meta.url), toCsv([...products.values()], ["service", "source_title", "source_artist", "product_url", "source_page"]));
console.log(`Saved ${products.size} ${key} products.`);
