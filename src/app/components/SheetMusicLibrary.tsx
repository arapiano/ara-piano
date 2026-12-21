"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { labels, type Locale, type SheetMusic } from "@/lib/sheet-music";

type Filters = {
  query: string;
  difficulty: string;
  keys: string;
  arrangement: string;
  length: string;
  genre: string;
  occasion: string;
};

const emptyFilters: Filters = { query: "", difficulty: "", keys: "", arrangement: "", length: "", genre: "", occasion: "" };

function normalize(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase();
}

export default function SheetMusicLibrary({ locale, scores }: { locale: Locale; scores: SheetMusic[] }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const copy = locale === "ja" ? {
    search: "曲名・アーティスト名・作曲者名から検索",
    difficulty: "難易度", keys: "鍵盤数", arrangement: "アレンジ", length: "サイズ", genre: "ジャンル", occasion: "季節・学校行事",
    all: "すべて", count: "件の楽譜", reset: "条件をクリア", empty: "条件に合う楽譜が見つかりませんでした。", details: "楽譜の詳細", buy: "購入ページへ",
  } : {
    search: "Search by title, artist, or composer",
    difficulty: "Difficulty", keys: "Keyboard", arrangement: "Arrangement", length: "Version", genre: "Genre", occasion: "Season / occasion",
    all: "All", count: "scores", reset: "Clear filters", empty: "No scores match these filters.", details: "Score details", buy: "Purchase",
  };
  const basePath = locale === "ja" ? "/sheet-music" : "/en/sheet-music";
  const genres = Array.from(new Set(scores.map((score) => score.genre)));
  const occasions = Array.from(new Set(scores.flatMap((score) => score.occasions)));

  const results = useMemo(() => {
    const query = normalize(filters.query.trim());
    return scores.filter((score) => {
      const haystack = normalize([score.title.ja, score.title.en, score.artist.ja, score.artist.en, score.composer?.ja, score.composer?.en].filter(Boolean).join(" "));
      return (!query || haystack.includes(query))
        && (!filters.difficulty || score.difficulty === filters.difficulty)
        && (!filters.keys || String(score.keys) === filters.keys)
        && (!filters.arrangement || score.arrangement === filters.arrangement)
        && (!filters.length || score.length === filters.length)
        && (!filters.genre || score.genre === filters.genre)
        && (!filters.occasion || score.occasions.includes(filters.occasion));
    });
  }, [filters, scores]);

  const set = (key: keyof Filters, value: string) => setFilters((current) => ({ ...current, [key]: value }));
  const select = (key: keyof Filters, label: string, options: { value: string; label: string }[]) => (
    <label className="library-select" key={key}><span>{label}</span><select value={filters[key]} onChange={(event) => set(key, event.target.value)}><option value="">{copy.all}</option>{options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
  );

  return (
    <>
      <div className="library-search-panel">
        <label className="library-search"><span className="sr-only">{copy.search}</span><input type="search" value={filters.query} onChange={(event) => set("query", event.target.value)} placeholder={copy.search} autoComplete="off" /><span aria-hidden="true" className="search-mark" /></label>
        <div className="library-filters">
          {select("difficulty", copy.difficulty, Object.entries(labels.difficulty).map(([value, label]) => ({ value, label: label[locale] })))}
          {select("keys", copy.keys, [{ value: "61", label: locale === "ja" ? "61鍵" : "61 keys" }, { value: "88", label: locale === "ja" ? "88鍵" : "88 keys" }])}
          {select("arrangement", copy.arrangement, Object.entries(labels.arrangement).map(([value, label]) => ({ value, label: label[locale] })))}
          {select("length", copy.length, Object.entries(labels.length).map(([value, label]) => ({ value, label: label[locale] })))}
          {select("genre", copy.genre, genres.map((value) => ({ value, label: labels.genre[value]?.[locale] ?? value })))}
          {select("occasion", copy.occasion, occasions.map((value) => ({ value, label: labels.occasion[value]?.[locale] ?? value })))}
        </div>
      </div>
      <div className="library-results-heading"><p><strong>{results.length}</strong> {copy.count}</p><button type="button" onClick={() => setFilters(emptyFilters)} disabled={Object.values(filters).every((value) => !value)}>{copy.reset}</button></div>
      {results.length ? <div className="score-list">{results.map((score, index) => (
        <article className="score-row" key={score.slug}>
          <span className="score-number">{String(index + 1).padStart(2, "0")}</span>
          <div className="score-main"><h2>{score.title[locale]}</h2><p>{score.artist[locale]}</p><div className="score-tags"><span>{labels.difficulty[score.difficulty][locale]}</span><span>{score.keys}{locale === "ja" ? "鍵" : " keys"}</span><span>{labels.arrangement[score.arrangement][locale]}</span><span>{labels.length[score.length][locale]}</span></div></div>
          <div className="score-actions"><Link href={`${basePath}/${score.slug}`}>{copy.details}</Link>{score.purchaseLinks.map((link) => <a href={link.url} target="_blank" rel="noopener noreferrer" key={link.service}>{link.service} · {copy.buy}<span className="sr-only"> ({locale === "ja" ? "外部サイト" : "external site"})</span></a>)}</div>
        </article>
      ))}</div> : <p className="library-empty">{copy.empty}</p>}
    </>
  );
}
