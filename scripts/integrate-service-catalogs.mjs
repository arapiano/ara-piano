import fs from "node:fs";
import { createHash } from "node:crypto";
import { parseCsv, toCsv } from "./csv-utils.mjs";

const masterPath = new URL("../data/sheet-music-master.csv", import.meta.url);
const reportPath = new URL("../reports/service-link-suggestions.csv", import.meta.url);
const original = parseCsv(fs.readFileSync(masterPath, "utf8"));
const headers = Object.keys(original[0]);
const base = original.filter((row) => !row.source.startsWith("generated-service:"));
const suggestions = parseCsv(fs.readFileSync(reportPath, "utf8"));
const serviceColumn = { kokomu: "kokomu_url", Mapianist: "mapianist_url", mymusic5: "mymusic5_url" };

for (const row of base) {
  row.kokomu_url = "";
  row.mapianist_url = "";
  row.mymusic5_url = "";
}

let merged = 0;
let standalone = 0;
for (const item of suggestions) {
  const column = serviceColumn[item.service];
  if (!column) continue;
  if (item.match_status === "high-confidence") {
    const target = base.find((row) => row.id === item.candidate_id);
    if (target && !target[column]) { target[column] = item.product_url; merged++; }
    continue;
  }

  const productKey = item.product_url.split("/").filter(Boolean).at(-1) || String(standalone + 1);
  const safeKey = productKey.match(/(\d+)$/)?.[1] || createHash("sha1").update(item.product_url).digest("hex").slice(0, 12);
  const id = `${item.service.toLowerCase()}-${safeKey}`;
  const row = Object.fromEntries(headers.map((header) => [header, ""]));
  Object.assign(row, {
    id,
    slug: id,
    title_ja: item.source_title || `未確認（商品ID ${productKey}）`,
    title_en: item.source_title || `Unconfirmed (product ${productKey})`,
    artist_ja: item.source_artist || "未確認",
    artist_en: item.source_artist || "Unconfirmed",
    verification_status: "needs-review",
    review_fields: "title_en|artist_en|difficulty|keys|arrangement|length|genre|features_ja|features_en|cross_service_match",
    source: `generated-service:${item.service} public listing${item.candidate_id ? `; candidate:${item.candidate_id}` : ""}`,
    [column]: item.product_url,
  });
  base.push(row);
  standalone++;
}

fs.writeFileSync(masterPath, toCsv(base, headers));
console.log(JSON.stringify({ total: base.length, merged, standalone }, null, 2));
