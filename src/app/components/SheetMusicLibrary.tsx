"use client";

import {categories,label,total} from "@/lib/categories";
import {tagsFor} from "@/lib/category-tags";
import Link from "next/link";
import { measure } from "@/lib/analytics";
import { useEffect, useMemo, useState } from "react";
import { labels, marketServices, visibleListings, type Locale, type Song, type SongArrangement } from "@/lib/sheet-music";

type Level = "beginner" | "intermediate" | "advanced";
type Filters = { category: string; query: string; levels: Level[]; keys: string; length: string; genre: string; occasion: string; service: string };
const emptyFilters: Filters = { category:"", query: "", levels: [], keys: "", length: "", genre: "", occasion: "", service: "" };
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

function levelFor(item: SongArrangement): Level | null {
  if (item.stars) return item.stars <= 3 ? "beginner" : item.stars <= 7 ? "intermediate" : "advanced";
  if (item.difficulty === "beginner") return "beginner";
  if (item.difficulty === "early-intermediate" || item.difficulty === "intermediate") return "intermediate";
  if (item.difficulty === "advanced") return "advanced";
  return null;
}

function versionLabel(item: SongArrangement, locale: Locale, index: number) {
  if (item.label[locale]) return item.label[locale];
  const parts = [
    item.stars ? `★${item.stars}` : null,
    item.difficulty ? labels.difficulty[item.difficulty][locale] : null,
    item.transposition === "down-semitone" ? (locale === "ja" ? "半音下げ" : "Transposed") : null,
    item.length ? labels.length[item.length][locale] : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : `${locale === "ja" ? "バージョン" : "Version"} ${index + 1}`;
}

function SongResultCard({ locale, song, arrangements, index, basePath }: { locale: Locale; song: Song; arrangements: SongArrangement[]; index: number; basePath: string }) {
  const [selectedId, setSelectedId] = useState(arrangements[0]?.id ?? "");
  const selected = arrangements.find((item) => item.id === selectedId) ?? arrangements[0];
  const details = locale === "ja" ? "楽曲の詳細" : "Song details";
  if (!selected) return null;
  const artist = song.artist[locale] || song.artist.ja;
  const showArtist = artist && !/^(未確認|unconfirmed)$/i.test(artist.trim());
  return <article className="score-row">
    <span className="score-number">{String(index + 1).padStart(2, "0")}</span>
    <div className="score-main">
      <h2>{song.title[locale] || song.title.ja}</h2>
      {showArtist && <p>{artist}</p>}
      {arrangements.length > 1 && <div className="version-buttons" aria-label={locale === "ja" ? "バージョンを選択" : "Choose a version"}>{arrangements.map((item, itemIndex) => <button type="button" aria-pressed={selected.id === item.id} onClick={() => setSelectedId(item.id)} key={item.id}>{versionLabel(item, locale, itemIndex)}</button>)}</div>}
      {arrangements.length === 1 && selected.stars && <p className="score-stars" aria-label={`${locale === "ja" ? "難易度" : "Difficulty"} ${selected.stars}`}>★{selected.stars}</p>}
      <div className="score-service-links">
        {selected.youtubeId && <a className="youtube-link" href={`https://www.youtube.com/watch?v=${selected.youtubeId}`} target="_blank" rel="noopener noreferrer"><span className="youtube-mark" aria-hidden="true">▶</span>YouTube</a>}
        {visibleListings(locale, selected).map((listing) => <a href={listing.url} target="_blank" rel="noopener noreferrer" data-purchase-service={listing.service} data-song-id={song.id} data-arrangement-id={selected.id} onClick={() => window.dispatchEvent(new CustomEvent("ara:purchase-click", { detail: { songId: song.id, arrangementId: selected.id, service: listing.service } }))} key={listing.service}>{listing.service}<span aria-hidden="true">↗</span></a>)}
      </div>
      <Link className="score-detail-link" href={`${basePath}/${song.slug}`}>{details}<span aria-hidden="true">›</span></Link>
    </div>
  </article>;
}

export default function SheetMusicLibrary({ locale, songs, collection=false }: { collection?:boolean; locale: Locale; songs: Song[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [visibleCount, setVisibleCount] = useState(40);
  const copy = locale === "ja" ? {
    search: "曲名・アーティスト名・作曲者名から検索", difficulty: "難易度", keys: "鍵盤数", length: "サイズ", genre: "ジャンル", occasion: "季節・学校行事", service: "販売サービス",
    all: "すべて", count: "曲", reset: "条件をクリア", empty: "条件に合う楽曲が見つかりませんでした。表記を変えるか、絞り込み条件を減らしてお試しください。", more: "さらに表示",
  } : {
    search: "Search by title, artist, or composer", difficulty: "Difficulty", keys: "Keyboard", length: "Version", genre: "Genre", occasion: "Season / occasion", service: "Store",
    all: "All", count: "songs", reset: "Clear filters", empty: "No songs match these filters. Try another spelling or remove a filter.", more: "Show more",
  };
  const levelLabels: Record<Level, string> = locale === "ja"
    ? { beginner: "初級", intermediate: "中級", advanced: "上級" }
    : { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("q") || "";
    const level = params.get("level");
    const levels = level && ["beginner", "intermediate", "advanced"].includes(level) ? [level as Level] : [];
    if (query || levels.length) setFilters((current) => ({ ...current, query, levels }));
  }, []);
  const basePath = locale === "ja" ? "/sheet-music" : "/en/sheet-music";
  const arrangements = songs.flatMap((song) => song.arrangements.filter((item) => visibleListings(locale, item).length));
  const genres = Array.from(new Set(arrangements.map((item) => item.genre).filter((value): value is string => Boolean(value))));
  const occasions = Array.from(new Set(arrangements.flatMap((item) => item.occasions)));
  const availableServices = new Set(arrangements.flatMap((item) => visibleListings(locale, item).map((listing) => listing.service)));
  const services = marketServices[locale].filter((service) => availableServices.has(service));
  const results = useMemo(() => {
    const query = normalize(filters.query.trim());
    return songs.map((song) => ({ song, arrangements: song.arrangements.filter((item) =>
      visibleListings(locale, item).length > 0
      && (!filters.category || tagsFor(item.id).includes(filters.category))
      && (!filters.levels.length || Boolean(levelFor(item) && filters.levels.includes(levelFor(item)!)))
      && (!filters.keys || String(item.keys) === filters.keys)
      && (!filters.length || item.length === filters.length)
      && (!filters.genre || item.genre === filters.genre)
      && (!filters.occasion || item.occasions.includes(filters.occasion))
      && (!filters.service || visibleListings(locale, item).some((listing) => listing.service === filters.service)))
    })).filter(({ song, arrangements: matching }) => {
      const haystack = normalize([...song.titleAliases, ...song.artistAliases].join(" "));
      return (!query || haystack.includes(query)) && matching.length > 0;
    });
  }, [filters, locale, songs]);
  const visibleResults = results.slice(0, visibleCount);
  const hasFilters = Boolean(filters.category || filters.query || filters.levels.length || filters.keys || filters.length || filters.genre || filters.occasion || filters.service);
  const set = (key: Exclude<keyof Filters, "levels">, value: string) => {
    if(key==="category" && value) measure("category_filter_select",{category_id:value,category_source:"library"});
    setVisibleCount(40); setFilters((current) => ({ ...current, [key]: value })); };
  const toggleLevel = (value: Level) => {
    if (!filters.levels.includes(value)) measure("difficulty_select", {difficulty:value});
    setVisibleCount(40);
    setFilters((current) => ({ ...current, levels: current.levels.includes(value) ? current.levels.filter((item) => item !== value) : [...current.levels, value] }));
  };
  const select = (key: Exclude<keyof Filters, "levels">, label: string, options: { value: string; label: string }[]) => <label className="library-select" key={key}><span>{label}</span><select value={filters[key]} onChange={(event) => set(key, event.target.value)}><option value="">{copy.all}</option>{options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>;

  return <>
    <div className="library-search-panel">
      <label className="library-search"><span className="sr-only">{copy.search}</span><input type="search" value={filters.query} onChange={(event) => set("query", event.target.value)} placeholder={copy.search} autoComplete="off" /><span aria-hidden="true" className="search-mark" /></label>
      <fieldset className="difficulty-filter"><legend>{copy.difficulty}</legend><div>{(Object.keys(levelLabels) as Level[]).map((value) => <button type="button" aria-pressed={filters.levels.includes(value)} onClick={() => toggleLevel(value)} key={value}>{levelLabels[value]}</button>)}</div></fieldset>
      <div className="library-filters">
        {!collection && select("category",locale==="ja"?"カテゴリ":"Category",categories.filter(id=>total(id,locale)).map(value=>({value,label:label(value,locale)})))}
        {select("keys", copy.keys, [{ value: "61", label: locale === "ja" ? "61鍵" : "61 keys" }, { value: "88", label: locale === "ja" ? "88鍵" : "88 keys" }])}
        {select("length", copy.length, Object.entries(labels.length).map(([value, label]) => ({ value, label: label[locale] })))}
        {select("genre", copy.genre, genres.map((value) => ({ value, label: labels.genre[value]?.[locale] ?? value })))}
        {select("occasion", copy.occasion, occasions.map((value) => ({ value, label: labels.occasion[value]?.[locale] ?? value })))}
        {select("service", copy.service, services.map((value) => ({ value, label: value })))}
      </div>
    </div>
    <div className="library-results-heading"><p><strong>{results.length}</strong> {copy.count}</p><button type="button" onClick={() => { setVisibleCount(40); setFilters(emptyFilters); }} disabled={!hasFilters}>{copy.reset}</button></div>
    {results.length ? <><div className="score-list">{visibleResults.map(({ song, arrangements: matching }, index) => <SongResultCard locale={locale} song={song} arrangements={matching} index={index} basePath={basePath} key={song.id} />)}</div>{visibleCount < results.length && <button className="library-load-more" type="button" onClick={() => setVisibleCount((count) => count + 40)}>{copy.more}<span>{visibleCount} / {results.length}</span></button>}</> : <p className="library-empty">{copy.empty}</p>}
  </>;
}
