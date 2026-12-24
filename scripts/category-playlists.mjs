import fs from "node:fs";
const key=process.env.YOUTUBE_DATA_API_KEY||process.env.YOUTUBE_API_KEY;
if(!key)throw Error("Missing API key");
async function pages(endpoint,params){
 const items=[];
 let pageToken="";
 do{
 const url=new URL("https://www.googleapis.com/youtube/v3/"+endpoint);
 url.search=new URLSearchParams({...params,maxResults:50,...(pageToken?{pageToken}:{})});
 const res=await fetch(url,{headers:{"X-Goog-Api-Key":key}});
 if(!res.ok)throw Error(endpoint+" "+res.status);
 const body=await res.json();
 items.push(...body.items);
 pageToken=body.nextPageToken;
 }while(pageToken);
 return items;
}
const channelId=JSON.parse(fs.readFileSync("data/imports/youtube-channel-flat.json")).channel_id;
const lists=await pages("playlists",{channelId,part:"snippet,status"});
const out=[];
for(const {id,snippet,status} of lists){
 if(status.privacyStatus!=="public")continue;
 const videos=(await pages("playlistItems",{playlistId:id,part:"contentDetails,status"})).filter(v=>v.status.privacyStatus==="public").map(v=>v.contentDetails.videoId);
 out.push({id,title:snippet.title,videos});
 console.log(out.length,id,snippet.title,videos.length);
}
if(!out.length)throw Error("Empty playlists");
fs.mkdirSync(".catalog-runs",{recursive:true});
fs.writeFileSync(".catalog-runs/playlists.json",JSON.stringify({date:new Date(),lists:out}));
