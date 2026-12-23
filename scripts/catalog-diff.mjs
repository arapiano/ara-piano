import fs from "node:fs";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {parseCsv,toCsv} from "./csv-utils.mjs";
const ref=process.argv[2]||"HEAD";
const read=p=>fs.readFileSync(p,"utf8");
const before=p=>JSON.parse(execFileSync("git",["show",ref+":"+p],{cwd:process.env.CATALOG_ROOT||process.cwd(),maxBuffer:50000000}));
const write=(name,rows,columns)=>fs.writeFileSync("reports/"+name+".csv",toCsv(rows,columns));
const path="src/data/song-library.json", yt="data/imports/youtube-descriptions.json";
const videos=new Map(JSON.parse(read(yt)).map(v=>[v.id,v]));
const previous=before(yt);
const songs=JSON.parse(read(path));
const published=ss=>ss.flatMap(s=>s.arrangements.filter(a=>a.publicationStatus==="published").map(a=>({...a,title:s.title.ja,song:s.id})));
const current=published(songs),old=published(before(path));
const key=l=>l.service+":"+l.url.match(/\d+\/?$/)?.[0];
const listings=arr=>new Map(arr.flatMap(a=>a.listings.map(l=>[key(l),{title:a.title,video:a.youtubeId,url:l.url,service:l.service}])));
const now=listings(current),prior=listings(old);
assert.equal(now.size,current.flatMap(a=>a.listings).length,"shared product");
assert.equal(new Set(current.map(a=>a.youtubeId)).size,current.length,"duplicate video");
for(const a of current){
  assert.equal(videos.get(a.youtubeId)?.status,"collected");
  assert.equal(new Set(a.listings.map(l=>l.service)).size,a.listings.length);
  assert.ok(a.listings.length&&!a.listings.some(l=>/musicnotes|mymusicfive/i.test(l.url)));
}
const changes=[];
for(const id of new Set([...prior.keys(),...now.keys()])){
  const b=prior.get(id),c=now.get(id);
  if(b?.url===c?.url&&b?.video===c?.video) continue;
  changes.push({id,title:(c||b).title,action:!b?"add":!c?"hold":b.url!==c.url?"url":"video",old_video:b?.video,new_video:c?.video,old_url:b?.url,new_url:c?.url});
}
write("catalog-changes",changes,["action","title","id","old_video","new_video","old_url","new_url"]);
const legacy=previous.flatMap(v=>[...v.description.matchAll(/https?:\/\/(?:www\.)?mymusicfive\.com\/ARAPIANO\/(\d+)/gi)].map(([url,id])=>{
  const links=videos.get(v.id)?.links.mymusic5||[];
  const match=links.find(u=>u.endsWith("/"+id)||u.endsWith("="+id));
  return {video:v.id,old_url:url,current:match||links.join("|"),status:match?"same-id":"review-id"};
}));
if(legacy.length) write("legacy-mymusic",legacy,["video","old_url","current","status"]);
const review=[];
const seenSeller = new Set();
for(const row of parseCsv(read("reports/store-exceptions.csv")))if(row.status!=="listed")review.push({reason:row.status,url:row.url,title:row.title});
for(const row of parseCsv(read("reports/manual-review-phase2.6.csv")))review.push({reason:row.type,title:row.video_title,url:"https://youtu.be/"+row.video_id,detail:row.detail});
for(const row of parseCsv(read("reports/mymusic-availability.csv")))if(row.status!=="listed")review.push({reason:row.status,url:row.url,title:row.title});
for(const a of current) for(const l of a.excludedListings||[]) if(l.url.includes("/creater/"))review.push({reason:"check public URL",title:a.title,url:l.url});
for(const n of ["sheet-music-master","imports/kokomu","imports/mapianist","imports/mymusic5"]){
  for(const r of parseCsv(read("reports/snapshot/data/"+n+".csv"))){
    const l={service:r.service||"Piascore",url:r.product_url||r.piascore_url};
    if(seenSeller.has(key(l)))continue;
    seenSeller.add(key(l));
    if(!now.has(key(l)))review.push({reason:"seller-only",title:r.source_title||r.title_ja,url:l.url,detail:l.service});
  }
}
write("catalog-review",review,["reason","title","url","detail"]);
const counts=(arr,f)=>Object.fromEntries(Object.entries(Object.groupBy(arr,f)).map(([k,v])=>[k,v.length]));
const info={ref,changedDescriptions:previous.filter(v=>videos.get(v.id)?.description!==v.description).length,legacy:counts(legacy,r=>r.status),changes:counts(changes,r=>r.action),review:counts(review,r=>r.reason),before:before("reports/publication-status.json"),after:JSON.parse(read("reports/publication-status.json"))};
fs.writeFileSync("reports/catalog-diff.json",JSON.stringify(info,null,2)+"\n");
console.log(info.changes,info.review);
