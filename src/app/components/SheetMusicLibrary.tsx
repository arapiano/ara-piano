"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { labels, type Locale, type SheetMusic } from "@/lib/sheet-music";

type Filters = {
  query: string;
  difficulties: string[];
  keys: string;
  length: string;
  genre: string;
  occasion: string;
  service: string;
};

const emptyFilters: Filters = { query: "", difficulties: [], keys: "", length: "", genre: "", occasion: "", service: "" };

function normalize(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase();
}

export default function SheetMusicLibrary({ locale, scores }: { locale: Locale; scores: SheetMusic[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [visibleCount, setVisibleCount] = useState(40);
  const copy = locale === "ja" ? {
    search: "曲名・アーティスト名・作曲者名から検索",
    difficulty: "難易度", keys: "鍵盤数", length: "サイズ", genre: "ジャンル", occasion: "季節・学校行事", service: "販売サービス", unknown: "未確認",
    all: "すべて", count: "件の楽譜", reset: "条件をクリア", empty: "条件に合う楽譜が見つかりませんでした。表記を変えるか、絞り込み条件を減らしてお試しください。", details: "楽譜の詳細", buy: "購入ページへ", more: "さらに表示",
  } : {
    search: "Search by title, artist, or composer",
    difficulty: "Difficulty", keys: "Keyboard", length: "Version", genre: "Genre", occasion: "Season / occasion", service: "Store", unknown: "To be confirmed",
    all: "All", count: "scores", reset: "Clear filters", empty: "No scores match these filters. Try another spelling or remove a filter.", details: "Score details", buy: "Purchase", more: "Show more",
  };
  const basePath = locale === "ja" ? "/sheet-music" : "/en/sheet-music";
  const genres = Array.from(new Set(scores.map((score) => score.genre).filter((value): value is string => Boolean(value))));
  const occasions = Array.from(new Set(scores.flatMap((score) => score.occasions)));
  const services = Array.from(new Set(scores.flatMap((score) => score.purchaseLinks.map((link) => link.service))));

  const results = useMemo(() => {
    const query = normalize(filters.query.trim());
    return scores.filter((score) => {
      const haystack = normalize([score.title.ja, score.title.en, score.artist.ja, score.artist.en, score.composer?.ja, score.composer?.en].filter(Boolean).join(" "));
      return (!query || haystack.includes(query))
        && (!filters.difficulties.length || Boolean(score.difficulty && filters.difficulties.includes(score.difficulty)))
        && (!filters.keys || String(score.keys) === filters.keys)
        && (!filters.length || score.length === filters.length)
        && (!filters.genre || score.genre === filters.genre)
        && (!filters.occasion || score.occasions.includes(filters.occasion))
        && (!filters.service || score.purchaseLinks.some((link) => link.service === filters.service));
    });
  }, [filters, scores]);
  const visibleResults = results.slice(0, visibleCount);
  const hasFilters = Boolean(filters.query || filters.difficulties.length || filters.keys || filters.length || filters.genre || filters.occasion || filters.service);

  const set = (key: Exclude<keyof Filters, "difficulties">, value: string) => { setVisibleCount(40); setFilters((current) => ({ ...current, [key]: value })); };
  const toggleDifficulty = (value: string) => { setVisibleCount(40); setFilters((current) => ({ ...current, difficulties: current.difficulties.includes(value) ? current.difficulties.filter((item) => item !== value) : [...current.difficulties, value] })); };
  const select = (key: Exclude<keyof Filters, "difficulties">, label: string, options: { value: string; label: string }[]) => (
    <label className="library-select" key={key}><span>{label}</span><select value={filters[key]} onChange={(event) => set(key, event.target.value)}><option value="">{copy.all}</option>{options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
  );

  return (
    <>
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
      {results.length ? <><div className="score-list">{visibleResults.map((score, index) => (
        <article className="score-row" key={score.slug}>
          <span className="score-number">{String(index + 1).padStart(2, "0")}</span>
          <div className="score-main"><h2>{score.title[locale] || score.title.ja}</h2><p>{score.artist[locale] || score.artist.ja}</p><div className="score-tags"><span>{score.difficulty ? labels.difficulty[score.difficulty][locale] : copy.unknown}</span><span>{score.keys ? `${score.keys}${locale === "ja" ? "鍵" : " keys"}` : copy.unknown}</span><span>{score.arrangement ? labels.arrangement[score.arrangement][locale] : copy.unknown}</span><span>{score.length ? labels.length[score.length][locale] : copy.unknown}</span></div></div>
          <div className="score-actions"><Link href={`${basePath}/${score.slug}`}>{copy.details}</Link>{score.purchaseLinks.map((link) => <a href={link.url} target="_blank" rel="noopener noreferrer" data-purchase-service={link.service} data-score-id={score.id || score.slug} onClick={() => window.dispatchEvent(new CustomEvent("ara:purchase-click", { detail: { scoreId: score.id || score.slug, service: link.service } }))} key={link.service}>{link.service} · {copy.buy}<span className="sr-only"> ({locale === "ja" ? "外部サイト" : "external site"})</span></a>)}</div>
        </article>
      ))}</div>{visibleCount < results.length && <button className="library-load-more" type="button" onClick={() => setVisibleCount((count) => count + 40)}>{copy.more}<span>{visibleCount} / {results.length}</span></button>}</> : <p className="library-empty">{copy.empty}</p>}
    </>
  );
}
