import fs from "node:fs";

const input = JSON.parse(fs.readFileSync(new URL("../data/imports/youtube-channel-flat.json", import.meta.url), "utf8"));
const urls = input.entries.map((entry) => entry.url || `https://www.youtube.com/watch?v=${entry.id}`).filter(Boolean);
fs.mkdirSync(new URL("../data/imports/youtube-videos/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../data/imports/youtube-video-urls.txt", import.meta.url), `${urls.join("\n")}\n`);
console.log(`Wrote ${urls.length} video URLs.`);
