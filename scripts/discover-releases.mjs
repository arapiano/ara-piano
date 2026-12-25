import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {parseCsv,toCsv} from './csv-utils.mjs'
import {parseTitle,levelFor} from '../src/lib/difficulty.mjs'

const formats=[
 ['mymusic5',/^https:\/\/(?:www\.)?mymusic5\.com\/(?:applink\?sheet_id=|arapiano\/)(\d+)$/,n=>'https://www.mymusic5.com/arapiano/'+n],
 ['kokomu',/^https:\/\/(?:www\.)?kokomu\.jp\/(?:sheet-music|sheet)\/(?:[a-z0-9-]+-)?(\d+)$/i],
 ['mapianist',/^https:\/\/(?:www\.)?mapianist\.com\/sheet\/(\d+)$/],
 ['piascore',/^https:\/\/store\.piascore\.com\/scores\/(\d+)$/],
 ['mucome',/^https:\/\/mucome\.net\/work\?id=(\d+)$/]
]
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function key(value){
 const u=new URL(value)
 return u.hostname.replace(/^(www|store)\./,'').split('.')[0]+':'+(u.searchParams.get('sheet_id')||u.searchParams.get('id')||u.pathname.match(/(\d+)\/?$/)?.[1])
}
export function candidate({id,snippet:{title,description}}){
 const stars=parseTitle(title)?.stars
 const m=title.match(/^「([^」]+)」\s*([^【」]+)【/)
 if(!stars||!m||!/^[-\w]{11}$/.test(id))return
 const [,ja,en]=m[1].match(/^(.+?)\s*[(（]([A-Za-z][^()（）]*)[）)]$/)||['',m[1],m[1]]
 const artist=m[2].trim()
 if([ja,en,artist].some(s=>!norm(s)||/^[=+@-]|[<>\r\n]/.test(s.trim())))return
 const lines=description.trim().split(/\r?\n/).map(s=>s.trim())
 const header=/^🎼\s*(楽譜はこちら|Sheet Music)\s*[:：]?$/i
 if(!header.test(lines[0]))return
 const links={}
 for(const line of lines){
  if(!line||header.test(line))continue
  if(!line.startsWith('https://'))break
  const match=formats.find(([,re])=>re.test(line))
  if(!match)return
  const [service,re,canonical]=match
  if(links[service+'_url'])return
  links[service+'_url']=canonical?canonical(line.match(re)[1]):line
 }
 // Other product references may indicate multiple editions or a comparison.
 if(!Object.keys(links).length||Object.keys(links).length!==(description.match(/(?:kokomu\.jp|mymusic5\.com|mapianist\.com|piascore\.com|mucome\.net|mymusicfive\.com|musicnotes\.com)\//gi)||[]).length)return
 const record='yt-'+id
 return {id:record,slug:record,title_ja:ja,title_en:en,artist_ja:artist,artist_en:artist,
  difficulty:levelFor({stars}),youtube_id:id,...links,verification_status:'needs-review',
  source:'https://www.youtube.com/watch?v='+id}
}

export function stage(root,uploads){
 const read=file=>fs.readFileSync(path.join(root,file),'utf8')
 const master='data/sheet-music-master.csv', evidence='data/release-evidence.json'
 const records=parseCsv(read(master)),columns=Object.keys(records[0])
 const previous=JSON.parse(read('src/data/song-library.json'))
 const releases=JSON.parse(read(evidence))
 const details=JSON.parse(read('data/release-details.json'))
 const titles=new Set(previous.flatMap(s=>[...s.titleAliases,s.title.ja,s.title.en]).map(norm))
 const products=new Set(previous.flatMap(s=>s.arrangements.flatMap(a=>[...a.listings,...a.excludedListings||[]].map(l=>key(l.url)))))
 const known=new Set([...records.map(r=>r.youtube_id),...previous.flatMap(s=>s.arrangements.map(a=>a.youtubeId))])
 const added=[]
 for(const video of uploads){
  const {id,snippet}=video
  if(known.has(id)||releases[id])continue
  const row=candidate(video)
  if(!row){console.warn('Review title, rating or sales block:',id);continue}
  const urls=Object.entries(row).filter(([k])=>k.endsWith('_url')).map(([,v])=>v)
  if([row.title_ja,row.title_en].some(t=>titles.has(norm(t)))||urls.some(url=>products.has(key(url)))){
   console.warn('Review possible existing song or product:',id);continue
  }
  const extra=details[id]||{}
  for(const k of ['slug','artist_en','composer_ja','composer_en','keys','occasions','genre','arrangement','length'])if(extra[k])row[k]=extra[k]
  releases[id]={record:row.id,stars:parseTitle(snippet.title).stars}
  added.push(row)
  known.add(id)
  for(const t of [row.title_ja,row.title_en])titles.add(norm(t))
  for(const url of urls)products.add(key(url))
 }
 if(!added.length)return
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ara-release-'))
 try{
  for(const dir of ['scripts','src/lib','src/data','data','reports'])fs.cpSync(path.join(root,dir),path.join(temp,dir),{recursive:true})
  fs.appendFileSync(path.join(temp,master),(read(master).endsWith('\n')?'':'\n')+toCsv(added,columns).split('\n').slice(1).join('\n'))
  fs.writeFileSync(path.join(temp,evidence),JSON.stringify(releases,null,2)+'\n')
  for(const script of ['import-sheet-catalog','validate-sheet-music','build-song-library','validate-song-library','export-arrangement-master','build-categories','test-difficulty']){
   execFileSync(process.execPath,['scripts/'+script+'.mjs','--incremental'],{cwd:temp,env:{PATH:process.env.PATH}})
  }
  const songs=JSON.parse(fs.readFileSync(path.join(temp,'src/data/song-library.json')))
  assert.equal(songs.length,previous.length+added.length)
  for(const old of previous)assert.deepEqual(songs.find(s=>s.id===old.id),old)
  for(const r of added){
   const a=songs.find(s=>s.slug===r.slug)?.arrangements[0]
   assert(a?.youtubeId===r.youtube_id&&a.publicationStatus==='published'&&!a.excludedListings&&a.stars===releases[r.youtube_id].stars)
  }
  const files=[master,evidence,'data/arrangement-master.csv','src/data/sheet-music.json','src/data/song-library.json','src/data/category-tags.json','src/data/category-counts.json','reports/category-counts.csv','reports/publication-status.json','reports/song-library-stats.json']
  return {songs,commit(){
   for(const f of files)fs.copyFileSync(path.join(temp,f),path.join(root,f))
   console.log('New catalog entries:',added.map(r=>r.youtube_id))
  },cleanup(){fs.rmSync(temp,{recursive:true,force:true})}}
 }catch(e){fs.rmSync(temp,{recursive:true,force:true});throw e}
}
