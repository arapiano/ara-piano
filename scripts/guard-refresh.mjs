import fs from "node:fs";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {parseCsv} from "./csv-utils.mjs";
const ref=process.argv[2]||"HEAD";
const old=p=>execFileSync("git",["show",ref+":"+p],{encoding:"utf8",cwd:process.env.CATALOG_ROOT||process.cwd(),maxBuffer:50000000});
const read=p=>fs.readFileSync(p,"utf8");
const library="src/data/song-library.json";
const list=songs=>songs.flatMap(s=>s.arrangements);
const before=list(JSON.parse(old(library))), after=list(JSON.parse(read(library)));
const pub=rows=>rows.filter(a=>a.publicationStatus==="published");
const held=rows=>rows.filter(a=>a.publicationStatus!=="published").map(a=>[a.id,...a.sourceRecordIds].join("|")).sort();
assert.deepEqual(held(after),held(before),"Review-only arrangements changed");
const report=JSON.parse(read("reports/catalog-diff.json"));
for(const locale of ["overall","ja","en"]){
  const from=report.before[locale],to=report.after[locale];
  for(const field of ["songs","arrangements","purchaseLinks"])assert(to[field]>=from[field]*0.98,"Large decrease: "+locale+" "+field);
  for(const [service,n] of Object.entries(from.services))assert(to.services[service]>=n*0.95,"Service decrease: "+service);
}
for(const p of ["sheet-music-master","imports/kokomu","imports/mapianist","imports/mymusic5"]){
  const file="reports/snapshot/data/"+p+".csv";
  assert(parseCsv(read(file)).length>=parseCsv(old(file)).length*.95,"Incomplete store: "+p);
}
const yt="data/imports/youtube-descriptions.json";
const videos=new Map(JSON.parse(read(yt)).map(x=>[x.id,x]));
for(const x of JSON.parse(old(yt))){
  const v=videos.get(x.id);
  assert(v?.status==="collected"&&(!x.description||v.description),"Incomplete API data: "+x.id);
}
for(const a of pub(before)){
  const b=pub(after).find(x=>x.id===a.id);
  assert(b&&b.youtubeId===a.youtubeId,"Review change to "+a.id);
  for(const l of a.listings)assert(b.listings.some(m=>m.service===l.service&&m.url===l.url),"Review removed or replaced link: "+l.url);
}
for(const row of parseCsv(read("data/verified-links.csv"))){
  assert(pub(after).some(a=>a.id===row.arrangement_id&&a.youtubeId===row.video_id&&a.listings.some(l=>l.url===row.url)),"Missing manual URL "+row.url);
}
console.log("Catalog safeguards passed");
