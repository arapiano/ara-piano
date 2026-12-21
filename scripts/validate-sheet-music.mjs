import fs from "node:fs";

const file = new URL("../src/data/sheet-music.json", import.meta.url);
const scores = JSON.parse(fs.readFileSync(file, "utf8"));
const required = ["slug", "title", "artist", "difficulty", "keys", "arrangement", "length", "genre", "features", "purchaseLinks"];
const slugs = new Set();
const errors = [];

for (const [index, score] of scores.entries()) {
  const where = `item ${index + 1}${score.slug ? ` (${score.slug})` : ""}`;
  for (const field of required) if (score[field] === undefined || score[field] === "") errors.push(`${where}: missing ${field}`);
  if (score.slug && slugs.has(score.slug)) errors.push(`${where}: duplicate slug`);
  slugs.add(score.slug);
  for (const field of ["title", "artist", "features"]) {
    if (!score[field]?.ja && field !== "features") errors.push(`${where}: ${field}.ja is required`);
    if (score.verification?.status === "verified" && (!score[field]?.ja || !score[field]?.en)) errors.push(`${where}: verified ${field} requires ja and en`);
  }
  if (score.keys !== null && ![61, 88].includes(score.keys)) errors.push(`${where}: keys must be 61, 88, or null`);
  if (!Array.isArray(score.purchaseLinks) || score.purchaseLinks.length === 0) errors.push(`${where}: at least one purchase link is required`);
  for (const link of score.purchaseLinks ?? []) {
    try { new URL(link.url); } catch { errors.push(`${where}: invalid URL ${link.url}`); }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Validated ${scores.length} sheet music records.`);
