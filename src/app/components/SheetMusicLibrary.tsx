"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { labels, marketServices, visibleListings, type Locale, type Song, type SongArrangement } from "@/lib/sheet-music";

type Filters = { query: string; difficulties: string[]; keys: string; length: string; genre: string; occasion: string; service: string };
const emptyFilters: Filters = { query: "", difficulties: [], keys: "", length: "", genre: "", occasion: "", service: "" };
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export default function SheetMusicLibrary({ locale, songs }: { locale: Locale; songs: Song[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [visibleCount, setVisibleCount] = useState(40);
  const copy = locale === "ja" ? {
    search: "曲名・アーティスト名・作曲者名から検索", difficulty: "難易度", keys: "鍵盤数", length: "サイズ", genre: "ジャンル", occasion: "季節・学校行事", service: "販売サービス", unknown: "未確認",
    all: "すべて", count: "曲", reset: "条件をクリア", empty: "条件に合う楽曲が見つかりませんでした。表記を変えるか、絞り込み条件を減らしてお試しください。", details: "楽曲の詳細", buy: "購入ページへ", more: "さらに表示", versions: "バージョンを選ぶ", arrangement: "アレンジ",
  } : {
    search: "Search by title, artist, or composer", difficulty: "Difficulty", keys: "Keyboard", length: "Version", genre: "Genre", occasion: "Season / occasion", service: "Store", unknown: "To be confirmed",
    all: "All", count: "songs", reset: "Clear filters", empty: "No songs match these filters. Try another spelling or remove a filter.", details: "Song details", buy: "Purchase", more: "Show more", versions: "Choose a version", arrangement: "arrangements",
  };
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
      &&
      (!filters.difficulties.length || Boolean(item.difficulty && filters.difficulties.includes(item.difficulty)))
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
  const hasFilters = Boolean(filters.query || filters.difficulties.length || filters.keys || filters.length || filters.genre || filters.occasion || filters.service);
  const set = (key: Exclude<keyof Filters, "difficulties">, value: string) => { setVisibleCount(40); setFilters((current) => ({ ...current, [key]: value })); };
  const toggleDifficulty = (value: string) => { setVisibleCount(40); setFilters((current) => ({ ...current, difficulties: current.difficulties.includes(value) ? current.difficulties.filter((item) => item !== value) : [...current.difficulties, value] })); };
  const select = (key: Exclude<keyof Filters, "difficulties">, label: string, options: { value: string; label: string }[]) => <label className="library-select" key={key}><span>{label}</span><select value={filters[key]} onChange={(event) => set(key, event.target.value)}><option value="">{copy.all}</option>{options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>;
  const arrangementLabel = (item: SongArrangement) => [item.difficulty ? labels.difficulty[item.difficulty][locale] : copy.unknown, item.keys ? `${item.keys}${locale === "ja" ? "鍵" : " keys"}` : null, item.length ? labels.length[item.length][locale] : null].filter(Boolean).join(" · ");
  const purchaseLink = (song: Song, item: SongArrangement, listing: SongArrangement["listings"][number]) => <a href={listing.url} target="_blank" rel="noopener noreferrer" data-purchase-service={listing.service} data-song-id={song.id} data-arrangement-id={item.id} onClick={() => window.dispatchEvent(new CustomEvent("ara:purchase-click", { detail: { songId: song.id, arrangementId: item.id, service: listing.service } }))} key={`${item.id}-${listing.service}`}>{listing.service} · {copy.buy}<span className="sr-only"> ({locale === "ja" ? "外部サイト" : "external site"})</span></a>;
  const arrangementLinks = (song: Song, item: SongArrangement) => <>{item.youtubeId && <a href={`https://www.youtube.com/watch?v=${item.youtubeId}`} target="_blank" rel="noopener noreferrer" key={`${item.id}-youtube`}>YouTube<span className="sr-only"> ({locale === "ja" ? "外部サイト" : "external site"})</span></a>}{visibleListings(locale, item).map((listing) => purchaseLink(song, item, listing))}</>;

  return <>
    <div className="library-search-panel">
      <label className="library-search"><span className="sr-only">{copy.search}</span><input type="search" value={filters.query} onChange={(event) => set("query", event.target.value)} placeholder={copy.search} autoComplete="off" /><span aria-hidden="true" className="search-mark" /></label>
      <fieldset className="difficulty-filter"><legend>{copy.difficulty}</legend><div>{Object.entries(labels.difficulty).map(([value, label]) => <button type="button" aria-pressed={filters.difficulties.includes(value)} onClick={() => toggleDifficulty(value)} key={value}>{label[locale]}</button>)}</div></fieldset>
      <div className="library-filters">
        {select("keys", copy.keys, [{ value: "61", label: locale === "ja" ? "61鍵" : "61 keys" }, { value: "88", label: locale === "ja" ? "88鍵" : "88 keys" }])}
        {select("length", copy.length, Object.entries(labels.length).map(([value, label]) => ({ value, label: label[locale] })))}
        {select("genre", copy.genre, genres.map((value) => ({ value, label: labels.genre[value]?.[locale] ?? value })))}
        {select("occasion", copy.occasion, occasions.map((value) => ({ value, label: labels.occasion[value]?.[locale] ?? value })))}
        {select("service", copy.service, services.map((value) => ({ value, label: value })))}
      </div>
    </div>
    <div className="library-results-heading"><p><strong>{results.length}</strong> {copy.count}</p><button type="button" onClick={() => { setVisibleCount(40); setFilters(emptyFilters); }} disabled={!hasFilters}>{copy.reset}</button></div>
    {results.length ? <><div className="score-list">{visibleResults.map(({ song, arrangements: matching }, index) => {
      const difficulties = [...new Set(matching.map((item) => item.difficulty).filter((value): value is NonNullable<typeof value> => Boolean(value)))];
      return <article className="score-row" key={song.id}>
        <span className="score-number">{String(index + 1).padStart(2, "0")}</span>
        <div className="score-main"><h2>{song.title[locale] || song.title.ja}</h2><p>{song.artist[locale] || song.artist.ja}</p><div className="score-tags">{difficulties.length ? difficulties.map((value) => <span key={value}>{labels.difficulty[value][locale]}</span>) : <span>{copy.unknown}</span>}<span>{matching.length} {copy.arrangement}</span></div></div>
        <div className="score-actions"><Link href={`${basePath}/${song.slug}`}>{copy.details}</Link>{matching.length === 1 ? arrangementLinks(song, matching[0]) : <details className="score-versions"><summary>{copy.versions} <span>{matching.length}</span></summary><div>{matching.map((item) => <section key={item.id}><p>{arrangementLabel(item)}</p>{arrangementLinks(song, item)}</section>)}</div></details>}</div>
      </article>;
    })}</div>{visibleCount < results.length && <button className="library-load-more" type="button" onClick={() => setVisibleCount((count) => count + 40)}>{copy.more}<span>{visibleCount} / {results.length}</span></button>}</> : <p className="library-empty">{copy.empty}</p>}
  </>;
}
