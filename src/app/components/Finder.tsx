"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { normalize, rankPieces, type Direction, type Piece, type PickResult } from "@/lib/repertoire";
import type { Locale } from "@/lib/sheet-music";

const historyKey = "ara.finder.seen.v1";
function syncHistory(seen: Set<string>) {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(historyKey) || "[]");
    if (Array.isArray(saved)) {
      for (const id of saved) if (typeof id === "string") seen.add(id);
    }
  } catch { /* Continue with the in-memory set if storage is blocked. */ }
}
function track(event: string, locale: Locale, data: Record<string, unknown> = {}) {
  const detail = { event: "finder_" + event, locale, ...data };
  window.dispatchEvent(new CustomEvent("ara:finder", { detail }));
  (window as Window & {dataLayer?: unknown[]}).dataLayer?.push(detail);
}

export default function Finder({ pieces, names, locale }: {
  pieces: Piece[]; names: Record<string,string>; locale: Locale;
}) {
  const ja = locale === "ja";
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<Piece>();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<Direction>(0);
  const [genre, setGenre] = useState("");
  const [results, setResults] = useState<PickResult[] | null>(null);
  const [rest, setRest] = useState<PickResult[]>([]);
  const seen = useRef(new Set<string>());
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const visited = useRef(false);
  const genres = [...new Set(pieces.flatMap(p => p.genre ? [p.genre] : []))];
  const versions = pieces.filter(p => p.songId === source?.songId);
  const term = normalize(query);
  const expanded = open && !!term && !source;
  const matches = expanded ? Array.from(new Map(pieces.filter(p => p.search.includes(term)).map(p => [p.songId,p])).values())
    .sort((a,b) => Number(normalize(b.title) === term) - Number(normalize(a.title) === term)
      || Number(normalize(b.title).startsWith(term)) - Number(normalize(a.title).startsWith(term))) : [];
  const choices = ja ? ["もう少し簡単な曲","同じくらいの難易度","少し難しい曲に挑戦"] : ["A little easier","About the same","A little harder"];
  const change = ja ? "検索条件を変更する" : "Change search criteria";

  useEffect(() => {
    if (!visited.current) track("visit", locale);
    visited.current = true;
  }, [locale]);

  useEffect(() => {
    if (results) {
      if (results.length) track("results_view", locale, {
        songIds: results.map(r => r.piece.songId),
        arrangementIds: results.map(r => r.piece.id),
        count: results.length,
      });
      heading.current?.focus({preventScroll:true});
      heading.current?.scrollIntoView({block:"start"});
    }
  }, [results, locale]);

  function choose(p: Piece) {
    setSource(pieces.find(v => v.songId === p.songId && v.level) || p);
    setQuery(p.title);
    setOpen(false);
  }

  function show(more: boolean) {
    if (!source?.level) return;
    syncHistory(seen.current);
    const pool = more ? rest.filter(r => !seen.current.has(r.piece.songId))
      : rankPieces(pieces,source,direction,genre,seen.current);
    const batch = pool.slice(0,5);
    batch.forEach(({piece}) => seen.current.add(piece.songId));
    try { sessionStorage.setItem(historyKey, JSON.stringify([...seen.current])); } catch { /* Keep in memory. */ }
    setResults(batch);
    setRest(pool.slice(5));
    track(more ? "more" : "search", locale, { arrangementId:source?.id, direction, genre, count:batch.length });
  }

  function reason({piece, precise, delta, genreMatch, occasion}: PickResult) {
    const level = precise
      ? delta === 0 ? (ja ? "同じ星の数" : "Same star rating")
        : ja ? "星" + Math.abs(delta) + "つ分" + (delta > 0 ? "難しめ" : "易しめ")
        : Math.abs(delta) + (Math.abs(delta) === 1 ? " star " : " stars ") + (delta > 0 ? "higher" : "lower")
      : (ja ? ["ひとつ下の難易度区分","同じ難易度区分","ひとつ上の難易度区分"] : ["One level lower","Same level","One level higher"])[delta+1];
    return [level, genreMatch && piece.genre && names[piece.genre], occasion && names[occasion]].filter(Boolean).join(" · ");
  }

  if (results && source) return <section className="finder-results">
    <h2 tabIndex={-1} ref={heading}>{[source.title, versions.length > 1 && source.version, source.level].filter((v,i,a)=>v && a.indexOf(v)===i).join(" · ")}</h2>
    <p>{choices[direction+1]}{genre && " · " + names[genre]}</p>
    <p className="sr-only" role="status">{results.map(r=>r.piece.title).join(", ")}</p>
    {results.map((result,i) => {
      const { piece } = result;
      const video = "https://www.youtube.com/watch?v=" + piece.youtubeId;
      const data = {songId:piece.songId, arrangementId:piece.id};
      const watch = () => track("piece_click",locale,data);
      return <div key={piece.songId}>
        {result.relaxed && !results[i-1]?.relaxed && <p className="finder-note">{ja ? "ここからはジャンルを広げた候補です。" : "These suggestions include other or unlisted genres."}</p>}
        <article>
          {piece.youtubeId && <a className="finder-thumb" href={video} target="_blank" rel="noopener noreferrer" aria-label={piece.title + " · YouTube"} onClick={watch}>
            <Image unoptimized width={320} height={180} src={"https://i.ytimg.com/vi/"+piece.youtubeId+"/mqdefault.jpg"} alt="" />
          </a>}
          <div>
            <h3>{piece.title}</h3>
            {piece.artist && <p>{piece.artist}</p>}
            <p>{piece.level} · {reason(result)}</p>
            {piece.version && piece.version !== piece.level && pieces.some(p=>p.songId===piece.songId && p.id!==piece.id) && <p>{piece.version}</p>}
            <div className="score-service-links">
              {piece.youtubeId && <a href={video} target="_blank" rel="noopener noreferrer" onClick={watch}><span className="youtube-mark" aria-hidden="true">▶</span>YouTube</a>}
              {piece.listings.map(({service,url}) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" onClick={() => {
                track("purchase_click",locale,{...data,service});
                window.dispatchEvent(new CustomEvent("ara:purchase-click",{detail:{...data,service}}));
              }}>{service}<span aria-hidden="true">↗</span></a>)}
            </div>
          </div>
        </article>
      </div>;
    })}
    {!rest.length && <p className="finder-note">{ja ? "この条件で新たにおすすめできる曲はありません。曲や難易度を変えてみてください。" : "No more pieces match. Try another piece or level."}</p>}
    <div className="finder-actions">
      {!!rest.length && <button className="finder-primary" onClick={()=>show(true)}>{ja ? "もっと見る" : "Show More Recommendations"}</button>}
      <button onClick={()=>{setResults(null); requestAnimationFrame(()=>input.current?.focus());}}>{change}</button>
    </div>
  </section>;

  return <form onSubmit={e=>{
    e.preventDefault();
    if (source?.level) show(false);
    else input.current?.focus();
  }}>
    <label htmlFor="recent-piece">{ja ? "最近弾けるようになった曲" : "A piece you recently learned"}</label>
    <div className="finder-input" onBlur={e=>{
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }}>
      <input id="recent-piece" ref={input} role="combobox" aria-autocomplete="list" aria-expanded={expanded}
        aria-controls="finder-options" aria-activedescendant={expanded && matches[active] ? "option-"+active : undefined}
        type="search" autoComplete="off" placeholder={ja ? "曲名・アーティスト名" : "Song title or artist"} value={query}
        onFocus={()=>setOpen(true)}
        onChange={e=>{setQuery(e.target.value);setSource(undefined);setOpen(true);setActive(0);}}
        onKeyDown={e=>{
          if (e.nativeEvent.isComposing) return;
          if (e.key==="Escape") setOpen(false);
          if (!expanded && e.key==="ArrowDown" && term && !source) {e.preventDefault();setOpen(true);return;}
          if (expanded && matches.length && ["ArrowDown","ArrowUp"].includes(e.key)) {
            e.preventDefault();
            const index=(active+(e.key==="ArrowDown"?1:-1)+matches.length)%matches.length;
            setActive(index);
            document.getElementById("option-"+index)?.scrollIntoView({block:"nearest"});
          }
          if (expanded && e.key==="Enter" && matches[active]) {e.preventDefault();choose(matches[active]);}
        }}/>
      <ul key={term} id="finder-options" role="listbox" aria-label={ja?"候補曲":"Matching pieces"} hidden={!expanded || !matches.length}>
        {matches.map((p,i)=><li key={p.songId} role="option" tabIndex={-1} id={"option-"+i} aria-selected={active===i}
          onMouseDown={e=>e.preventDefault()} onClick={()=>choose(p)}>{p.title} <small>{p.artist}</small></li>)}
      </ul>
    </div>
    {expanded && !matches.length && <p role="status">{ja ? "該当する曲がありません。別の表記をお試しください。" : "No match. Try another spelling."}</p>}
    {source && <p>{[source.artist,source.level].filter(Boolean).join(" · ")}</p>}
    {versions.length>1 && <fieldset><legend>{ja?"弾いたバージョン":"Your version"}</legend>
      {versions.map((p,i)=><button type="button" key={p.id} aria-pressed={source?.id===p.id} onClick={()=>setSource(p)}>
        {versions.filter(v=>v.version===p.version && v.level===p.level).length>1 || !p.level
          ? (ja?"バージョン ":"Version ")+(i+1)+" · " : ""}
        {p.version} {p.stars ? p.level : !p.level && (ja?"難易度未登録":"Level unavailable")}</button>)}
    </fieldset>}
    {source && !source.level && <p role="status">{ja?"この楽譜は難易度が未登録です。ほかに弾ける曲を選んでください。":"No difficulty is recorded. Please choose another piece."}</p>}
    <fieldset><legend>{ja?"希望する難易度":"Preferred difficulty"}</legend>
      {choices.map((label,i)=><button type="button" key={label} aria-pressed={direction===i-1} onClick={()=>{
        const next = (i-1) as Direction;
        setDirection(next);
        track("difficulty_select", locale, { direction: next });
      }}>{label}</button>)}
    </fieldset>
    <label>{ja?"好きなジャンル（任意）":"Favorite genre (optional)"}
      <select value={genre} onChange={e=>setGenre(e.target.value)}>
        <option value="">{ja?"おまかせ":"Any genre"}</option>
        {genres.map(g=><option value={g} key={g}>{names[g] || g}</option>)}
      </select>
    </label>
    <button className="finder-primary" disabled={!source?.level}>{ja?"おすすめを見る":"Show Recommendations"}　→</button>
  </form>;
}
