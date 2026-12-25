import { levelFor } from "../src/lib/difficulty.mjs";
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {toCsv} from "./csv-utils.mjs";
const read=path=>JSON.parse(fs.readFileSync(path));
const existing=process.argv.includes("--incremental")?read("src/data/category-tags.json"):null;
const {lists,date}=existing?{lists:[]}:read(".catalog-runs/playlists.json");
if(!existing)assert(Date.now()-Date.parse(date)<29*86400000,"Refresh playlists before building");
const arrangementTags=read("data/category-arrangements.json");
const selections=read("data/category-selections.json");
const s=read("src/data/song-library.json");
const a=s.flatMap(x=>x.arrangements.filter(v=>v.publicationStatus==="published").map(v=>({...v,s:x.id,t:x.title.ja})));
const v=new Map(read("data/imports/youtube-descriptions.json").map(x=>[x.id,x]));
const count=x=>new Set(x.map(i=>i.s)).size;
const en=x=>x.filter(i=>i.listings.some(l=>["mymusic5","Mapianist"].includes(l.service)));
const mappings=read("data/category-playlists.json");
if(!existing)for(const id of Object.keys(mappings))assert(lists.some(l=>l.id===id&&l.videos.length),"Missing playlist "+id);
const tags=x=>{
const t=v.get(x.youtubeId)?.title||"",r=new Set();
for(const l of lists)if(mappings[l.id]&&l.videos.includes(x.youtubeId))r.add(mappings[l.id]);
if(["jazz","anime","film","classical","jpop"].includes(x.genre))r.add(x.genre);
for(const tag of x.occasions)if(["summer","winter","christmas","spring","autumn","graduation"].includes(tag))r.add(tag);
if(x.keys)r.add("keys"+x.keys);
const level=levelFor(x);
if(level)r.add(level);
if(/初心者向け/.test(t))r.add("first");
if(/発表会などにも最適/.test(v.get(x.youtubeId)?.description||""))r.add("recital");
if(/映画|ドラマ/.test(t))r.add("film");
if(/ジブリ/.test(t)&&!t.includes("ジブリ以外"))r.add("ghibli");
if(/ディズニー/.test(t))r.add("disney");
for(const [tag,songs] of Object.entries(selections))if(songs.includes(x.s))r.add(tag);
for(const tag of arrangementTags[x.id]??[])r.add(tag);
return [...r].filter(tag=>!["beginner","intermediate","advanced"].includes(tag)||tag===level);
}
const index=Object.fromEntries(a.map(x=>[x.id,existing?.[x.id]??tags(x)]));
const stats=lists.map(l=>{
 const matches=a.filter(x=>l.videos.includes(x.youtubeId));
 return {name:l.title,url:"https://www.youtube.com/playlist?list="+l.id,videos:l.videos.length,arrangements:matches.length,ja:count(matches),en:count(en(matches)),tag:mappings[l.id]||""};
});
const counts={};
for(const id of new Set(Object.values(index).flat())){
 const matches=a.filter(x=>index[x.id].includes(id));
 counts[id]={ja:count(matches),en:count(en(matches))};
}
const review=[];
for(const x of a){
 const membership=lists.filter(l=>l.videos.includes(x.youtubeId));
 const reasons=[];
 if(!membership.length)reasons.push("公開プレイリスト外");
 for(const l of membership)if(l.title.startsWith("ARAPIANO ")&&l.title.includes("級")&&!index[x.id].includes(l.title.includes("初級")?"beginner":l.title.includes("上級")?"advanced":"intermediate"))reasons.push("マスター優先・"+l.title);
 if(!index[x.id].some(t=>!["beginner","intermediate","advanced","keys61","keys88"].includes(t)))reasons.push("テーマ未確定");
 if(reasons.length)review.push({title:x.t,id:x.id,reason:reasons.join(" / "),video:"https://youtu.be/"+x.youtubeId});
}
if(!existing)for(const [name,rows] of Object.entries({"category-review":review,"category-playlists":stats}))fs.writeFileSync("reports/"+name+".csv",toCsv(rows,Object.keys(rows[0]||{title:""})));
for(const [name,value] of Object.entries({"category-tags":index,"category-counts":counts}))fs.writeFileSync("src/data/"+name+".json",JSON.stringify(value,null,2)+"\n");
console.log(counts,review.length);
const summary=Object.entries(counts).map(([id,n])=>({id,...n,arrangements:a.filter(x=>index[x.id].includes(id)).length}));
fs.writeFileSync("reports/category-counts.csv",toCsv(summary,["id","ja","en","arrangements"]));
