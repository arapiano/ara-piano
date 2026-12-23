import fs from "node:fs";
import {parseCsv,toCsv} from "./csv-utils.mjs";
import {setTimeout as delay} from "node:timers/promises";
const read=p=>parseCsv(fs.readFileSync("reports/snapshot/data/"+p+".csv","utf8"));
const urls=new Set(["sheet-music-master","imports/kokomu","imports/mapianist"].flatMap(p=>read(p).map(r=>key(r.product_url||r.piascore_url))));
function key(url){return new URL(url).hostname.replace(/^www\./,"")+":"+url.match(/\d+$/)?.[0];}
const videos=JSON.parse(fs.readFileSync("data/imports/youtube-descriptions.json"));
const missing=new Set(videos.flatMap(x=>[...x.links.Piascore,...x.links.kokomu,...x.links.Mapianist]).filter(u=>!urls.has(key(u))));
for(const song of JSON.parse(fs.readFileSync("src/data/song-library.json"))) for(const a of song.arrangements) for(const l of a.listings)
  if(["Piascore","kokomu","Mapianist"].includes(l.service)&&!urls.has(key(l.url))) missing.add(l.url);
if(missing.size>50) throw Error("Check seller snapshots first");
const file="reports/store-exceptions.csv";
const results=fs.existsSync(file)?parseCsv(fs.readFileSync(file,"utf8")):[];
for(const url of missing){
  if(results.some(row=>key(row.url)===key(url)&&Date.now()-Date.parse(row.checked)<86400000)) continue;
  if(!/^https:\/\/(store\.piascore\.com\/scores\/\d+|(?:www\.)?kokomu\.jp\/sheet-music\/[\w%-]+|www\.mapianist\.com\/sheet\/\d+)$/.test(url)) continue;
  const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(15000),headers:{"User-Agent":"ARA-PIANO-catalog-maintenance/1.0"}});
  const html=await r.text();
  const title=html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1]?.trim()||"";
  const deleted=url.includes("mapianist.com") && /"youtubeVideoId":.{0,480}?"status":"deleted"/.test(html.replaceAll('\\"','"'));
  const status=[404,410].includes(r.status)?"missing":deleted||r.ok&&/schema.org\/(Discontinued|OutOfStock)/.test(html)?"unavailable":r.ok&&html.includes("schema.org/InStock")?"listed":"unknown";
  const index=results.findIndex(row=>key(row.url)===key(url));
  results[index<0?results.length:index]={url,status,http:r.status,title,checked:new Date().toISOString()};
  if([401,403,429].includes(r.status)||r.status>=500) throw Error("Store check failed: HTTP "+r.status);
  await delay(1500);
}
fs.writeFileSync("reports/store-exceptions.csv",toCsv(results,["url","status","http","title","checked"]));
