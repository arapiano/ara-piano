import fs from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import {parseCsv,toCsv} from "./csv-utils.mjs";
const videos=JSON.parse(fs.readFileSync("data/imports/youtube-descriptions.json"));
const file="reports/mymusic-availability.csv";
const rows=new Map((fs.existsSync(file)?parseCsv(fs.readFileSync(file,"utf8")):[]).map(r=>[r.id,r]));
const ids=new Set(videos.flatMap(v=>v.links.mymusic5||[]).map(u=>u.match(/(\d+)\/?$/)?.[1]).filter(Boolean));
for(const row of parseCsv(fs.readFileSync("data/verified-links.csv","utf8"))) if(row.service==="mymusic5") ids.add(row.url.match(/\d+$/)[0]);
for(const id of ids){
  if(rows.has(id)&&rows.get(id).status!=="unknown"&&Date.now()-Date.parse(rows.get(id).checked)<86400000) continue;
  const url="https://www.mymusic5.com/"+(rows.get(id)?.status==="unknown"?"":"ja/")+"arapiano/"+id;
  let status="unknown", title="", http=0;
  try{
    const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(12000),headers:{"User-Agent":"ARA-PIANO-catalog-maintenance/1.0"}});
    http=r.status;
    const html=await r.text();
    title=html.match(/<title>(.*?)<\/title>/)?.[1]||"";
    if([404,410].includes(http)) status="missing";
    else if(r.ok&&html.includes("schema.org/InStock")&&html.toLowerCase().includes("/arapiano/"+id)) status="listed";
    else if(r.ok&&/schema.org\/(Discontinued|OutOfStock)/.test(html)) status="unavailable";
  }catch{status="network-error";}
  rows.set(id,{id,url,status,http,title,checked:new Date().toISOString()});
  fs.writeFileSync(file+".tmp",toCsv([...rows.values()],["id","url","status","http","title","checked"]));
  fs.renameSync(file+".tmp",file);
  if([429,403,401].includes(http)||http>=500||!http) throw Error("Stopped at "+id+" HTTP "+http);
  await delay(1100);
}
console.log(ids.size,"product IDs checked");
