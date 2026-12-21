import LibraryHeader from "./LibraryHeader";
import SheetMusicLibrary from "./SheetMusicLibrary";
import { type Locale, visibleSongs } from "@/lib/sheet-music";

export default function SheetMusicPage({ locale }: { locale: Locale }) {
  const copy = locale === "ja" ? {
    index: "Library 01", eyebrow: "ARA PIANO Sheet Music Library", title: "楽譜を探す", intro: "曲名やアーティスト名、難易度から、自分に合うピアノアレンジを探せます。検索結果から各販売サービスの商品ページへ直接移動できます。",
    note: "Phase 2.2 local preview · 未確認の分類は「未確認」と表示しています。",
  } : {
    index: "Library 01", eyebrow: "ARA PIANO Sheet Music Library", title: "Find your score", intro: "Search piano arrangements by title, artist, and playing level, then go directly to the product page on each sheet music service.",
    note: "Phase 2.2 local preview · Unverified classifications are shown as not yet confirmed.",
  };
  return (
    <main className="library-page" lang={locale}>
      <LibraryHeader locale={locale} />
      <section className="library-hero">
        <div className="library-index">{copy.index}</div>
        <div><p className="library-eyebrow">{copy.eyebrow}</p><h1>{copy.title}</h1><p className="library-intro">{copy.intro}</p></div>
      </section>
      <section className="library-content" aria-label={copy.title}>
        <SheetMusicLibrary locale={locale} songs={visibleSongs(locale)} />
        <p className="prototype-note">{copy.note}</p>
      </section>
    </main>
  );
}
