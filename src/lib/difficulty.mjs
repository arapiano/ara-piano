export function parseTitle(text){
 const re=/(?:[★☆⭐][\uFE0E\uFE0F]?[ \t　]*)+(?:[0-9０-９]+)?/gu
 const found=[]
 for(const m of text.matchAll(re)){
 const raw=m[0].trimEnd(),start=m.index,end=start+raw.length
 const compact=raw.normalize('NFKC').replace(/[\s\uFE0E\uFE0F]/g,'')
 const n=compact.match(/\d+$/)?.[0],count=compact.length-(n?.length||0)
 if(n&&count!==1||!n&&count===1&&!/(難易度|レベル|Level|Difficulty)\s*[:：]?\s*$/i.test(text.slice(0,start))&&text.trim()!==raw)continue
 if (/[〜～~–—-]\s*$/.test(text.slice(0,start))) return null
 if(/^[ \t　]*(?:[〜～~–—-]|[.．]\d|[/／]\d)/.test(text.slice(end)))return null
 const stars=n?Number(n):count
 if(stars>=1&&stars<=10)found.push({stars,raw,start,end,format:n?'星＋数字':'星の個数'})
 }
 if(found.length!==1)return null
 const a=found[0]
 return {...a,after:text.slice(0,a.start)+'★'+a.stars+text.slice(a.end)}
}

export function levelFor({stars, difficulty}) {
  if (stars != null) {
    if (!Number.isInteger(stars) || stars < 1 || stars > 10) throw Error("Invalid ARA PIANO rating");
    return stars <= 3 ? "beginner" : stars <= 7 ? "intermediate" : "advanced";
  }
  return difficulty === "early-intermediate" ? "intermediate" : difficulty ?? null;
}
