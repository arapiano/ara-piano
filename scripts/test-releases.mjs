import assert from 'node:assert/strict'
import {stage,candidate} from './discover-releases.mjs'
const id='abcDEF12_-3'
const title='「テスト架空曲（Fixture Piece）」Test Artist【ピアノ】★5'
const description='🎼 楽譜はこちら\nhttps://mymusic5.com/applink?sheet_id=9988776655'
const video={id,snippet:{title,description}}
const row=candidate(video)
assert.equal(row.title_en,'Fixture Piece')
assert.equal(row.mymusic5_url,'https://www.mymusic5.com/arapiano/9988776655')
for(const text of ['',description+'\n'+description,description+'\n別の版\nhttps://www.kokomu.jp/sheet/123',description.replace('mymusic5.com','example.com')]){
 assert(!candidate({id,snippet:{title,description:text}}))
}
assert(!candidate({id,snippet:{title:'unrelated',description}}))
const preview=stage(process.cwd(),[video,video])
try{
 const matches=preview.songs.flatMap(s=>s.arrangements).filter(a=>a.youtubeId===id)
 assert.equal(matches.length,1)
 assert.equal(matches[0].stars,5)
 assert.equal(matches[0].publicationStatus,'published')
}finally{preview.cleanup()}
console.log('Release checks passed')
