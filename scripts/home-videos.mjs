import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url))
const output=root+'src/data/home-videos.json'
const read=f=>JSON.parse(fs.readFileSync(f))
import {stage} from './discover-releases.mjs'
let staged
const library=read(root+'src/data/song-library.json')
const visible=songs=>songs.flatMap(song=>song.arrangements)
  .filter(a=>a.publicationStatus==='published'&&a.youtubeId&&a.listings.length)
let arrangements=visible(library)
const ids=[...new Set(arrangements.map(a=>a.youtubeId))].sort()
let fingerprint=createHash('sha256').update(ids.join(',')).digest('hex')
const cache=fs.existsSync(output)?read(output):null
const channel='UCxionkudsjPw-vf93qfMRCw'
const scheduled=process.argv.includes('--scheduled')
const force=process.argv.includes('--force')
const groups=[['Piascore','mymusic5','kokomu','mucome'],['mymusic5','Mapianist']]
function rankings(videos){
 return groups.map(services=>{
  const eligible=new Set(arrangements.filter(a=>a.listings.some(l=>services.includes(l.service))).map(a=>a.youtubeId))
  return ['publishedAt','views'].map(field=>videos.filter(v=>eligible.has(v.id))
    .sort((a,b)=>(field==='views'?b.views-a.views:b.publishedAt.localeCompare(a.publishedAt))||a.id.localeCompare(b.id))
    .slice(0,10).map(v=>v.id))
 })
}
async function update(){
 if(!scheduled&&!force&&cache?.fingerprint===fingerprint&&Date.now()-Date.parse(cache.fetchedAt)<86400000)return
 const key=process.env.YOUTUBE_DATA_API_KEY
 assert(key&&ids.length>0)
 let request=fetch
 if(!scheduled)request=(await import('../../playlist-organizer/phase3/quota-read.mjs')).youtubeRead
 let calls=0
 async function get(resource,params){
  assert(++calls<=20)
  const url='https://www.googleapis.com/youtube/v3/'+resource+'?'+new URLSearchParams(params)
  const res=await request(url,{headers:{'X-Goog-Api-Key':key},redirect:'error',signal:AbortSignal.timeout(20000)})
  if(!res.ok)throw Error('HTTP '+res.status)
  const page=await res.json()
  assert(Array.isArray(page.items))
  return page
 }
 const shorts=new Set()
 let pageToken=''
 do {
  const page=await get('playlistItems',{part:'contentDetails',playlistId:'PLlJ6Uy9R1XAGT12ywuCPw34rz7VUZFhuD',maxResults:50,...(pageToken?{pageToken}:{})})
  for(const x of page.items)shorts.add(x.contentDetails.videoId)
  pageToken=page.nextPageToken
 }while(pageToken)
 assert(shorts.size>0)
 const videos=[],uploads=[]
 const batchIds=[...ids]
 if(force||scheduled){
  const {items}=await get('channels',{id:channel,part:'contentDetails'})
  const playlistId=items[0].contentDetails.relatedPlaylists.uploads
  const recent=await get('playlistItems',{playlistId,part:'contentDetails',maxResults:50})
  const known=new Set(library.flatMap(s=>s.arrangements.map(a=>a.youtubeId)))
  for(const {contentDetails:c} of recent.items){
   if(!known.has(c.videoId)&&Date.parse(c.videoPublishedAt)>=Date.parse('2026-12-25T00:00:00+09:00'))batchIds.push(c.videoId)
  }
 }
 for(let i=0;i<batchIds.length;i+=50){
  const batch=batchIds.slice(i,i+50)
  const {items}=await get('videos',{part:'snippet,statistics,status,contentDetails,player',maxWidth:'640',id:batch.join(','),fields:'items(player(embedWidth,embedHeight),id,snippet(channelId,publishedAt,title,description,liveBroadcastContent),status(privacyStatus,uploadStatus),statistics/viewCount,contentDetails/duration)'})
  assert(items.length===batch.length&&new Set(items.map(x=>x.id)).size===batch.length)
  for(const x of items){
   const {id,snippet:s,status}=x
   assert(batch.includes(id)&&s.channelId===channel)
   if(status.privacyStatus!=='public'||status.uploadStatus!=='processed'||shorts.has(id)||s.liveBroadcastContent!=='none'||/#shorts?\b/i.test(s.title+' '+s.description))continue
   const m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(x.contentDetails.duration)
   assert(m)
   const seconds=3600*(m[1]||0)+60*(m[2]||0)+Number(m[3]||0)
   if(!seconds)continue
   if(seconds<=180){
    assert(Number(x.player?.embedWidth)>0&&Number(x.player?.embedHeight)>0)
    if(Number(x.player.embedWidth)<=Number(x.player.embedHeight))continue
   }
   const views=Number(x.statistics?.viewCount)
   assert(Number.isSafeInteger(views)&&views>=0&&Number.isFinite(Date.parse(s.publishedAt)))
   if(!ids.includes(id))uploads.push(x)
   videos.push({id,publishedAt:s.publishedAt,views})
  }
 }
 if(uploads.length)staged=stage(root,uploads)
 if(staged){
  arrangements=visible(staged.songs)
  fingerprint=createHash('sha256').update([...new Set(arrangements.map(a=>a.youtubeId))].sort().join(',')).digest('hex')
 }
 const eligible=new Set(arrangements.map(a=>a.youtubeId))
 for(let i=videos.length-1;i>=0;i--)if(!eligible.has(videos[i].id))videos.splice(i,1)
 assert(videos.length>=10&&(!cache||videos.length>=cache.videos.length*.9))
 const next=rankings(videos)
 assert(next.flat().every(list=>list.length===10))
 console.log('Eligible videos:',videos.length,'API reads:',calls)
 // Refresh even a stable ranking periodically to keep the snapshot current.
 if(!force&&cache?.fingerprint===fingerprint&&Date.now()-Date.parse(cache.fetchedAt)<7*86400000&&
    JSON.stringify(rankings(cache.videos))===JSON.stringify(next)){
  console.log('All four rows unchanged')
  return
 }
 fs.writeFileSync(output+'.tmp',JSON.stringify({fingerprint,fetchedAt:new Date(),videos},null,2)+'\n')
 staged?.commit()
 fs.renameSync(output+'.tmp',output)
}
try{await update()}catch(e){
 console.warn('Refresh stopped',/^HTTP \d+$/.test(e.message)?e.message:e.code||e.name,'Previous snapshot retained')
 if(!cache||force||scheduled)process.exitCode=1
}finally{staged?.cleanup()}
