import LibraryHeader from "./LibraryHeader";
import SheetMusicLibrary from "./SheetMusicLibrary";
import { type Locale, visibleSongs } from "@/lib/sheet-music";

export default function SheetMusicPage({ locale }: { locale: Locale }) {
  const stores = [
    ["Piascore", "https://store.piascore.com/publishers/7845"],
    ["kokomu", "https://www.kokomu.jp/artist/ARAPIANO"],
    ["mucome", "https://mucome.net/profile?id=1931"],
    ["mymusic5", locale === "ja" ? "https://www.mymusic5.com/ja/ARAPIANO" : "https://www.mymusic5.com/ARAPIANO"],
    ["Mapianist", "https://www.mapianist.com/profile/1058756/main"],
    [locale === "ja" ? "ミュージック・ベルズ（オリジナル曲）" : "Music Bells (original compositions)", "https://music-bells.com/?mode=srh&sort=n&cid=&keyword=%BF%B7%CB%DC%CF%C2%C0%B5"],
  ];
  const copy = locale === "ja" ? {
    index: "Library 01", eyebrow: "ARA PIANO Sheet Music Library", title: "楽譜を探す", intro: "曲名やアーティスト名、難易度から、自分に合うピアノアレンジを探せます。検索結果から各販売サービスの商品ページへ直接移動できます。",
  } : {
    index: "Library 01", eyebrow: "ARA PIANO Sheet Music Library", title: "Find your score", intro: "Search piano arrangements by title, artist, and playing level, then go directly to the product page on each sheet music service.",
  };
  return (
    <main className="library-page" lang={locale}>
      <LibraryHeader locale={locale} />
      <section className="library-hero">
        <div className="library-index">{copy.index}</div>
        <div><p className="library-eyebrow">{copy.eyebrow}</p><h1>{copy.title}</h1><p className="library-intro">{copy.intro}</p>
          <details className="publisher-links">
            <summary>{locale === "ja" ? "楽譜販売サイト一覧" : "Sheet music stores"}</summary>
            <div>{stores.map(([name, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>
            ))}</div>
          </details>
        </div>
      </section>
      <section className="library-content" aria-label={copy.title}>
        <SheetMusicLibrary locale={locale} songs={visibleSongs(locale)} />
      </section>
    </main>
  );
}
