import assert from "node:assert/strict";
import fs from "node:fs";
import { parseTitle, levelFor } from "../src/lib/difficulty.mjs";

for (let stars = 1; stars <= 10; stars++) {
  const expected = stars <= 3 ? "beginner" : stars <= 7 ? "intermediate" : "advanced";
  for (const symbol of ["★", "☆", "⭐︎", "⭐️"]) {
    const digits = String(stars).replace(/\d/g, x => String.fromCharCode(65296 + Number(x)));
    for (const token of [symbol.repeat(stars), symbol + digits, symbol + stars]) {
      const parsed = parseTitle("曲名【レベル" + token + "】");
      assert.equal(parsed.after, "曲名【レベル★" + stars + "】");
      assert.equal(levelFor({stars: parsed.stars, difficulty:"advanced"}), expected);
    }
  }
}
for (const title of ["★0","★11","★3〜★5","★4と☆5","★3.5","★４～７","ReReRe★LiSTEN"]) {
  assert.equal(parseTitle(title), null);
}
const tags = JSON.parse(fs.readFileSync("src/data/category-tags.json"));
const songs = JSON.parse(fs.readFileSync("src/data/song-library.json"));
for (const a of songs.flatMap(s => s.arrangements).filter(a => a.publicationStatus === "published")) {
  const actual = tags[a.id].filter(t => ["beginner","intermediate","advanced"].includes(t));
  assert.deepEqual(actual, [levelFor(a)].filter(Boolean), a.id);
}
