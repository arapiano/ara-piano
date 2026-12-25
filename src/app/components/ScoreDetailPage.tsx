import Link from "next/link";
import LibraryHeader from "./LibraryHeader";
import { difficultyText, getRelatedSongs, labels, visibleArrangements, visibleListings, type Locale, type Song, type SongArrangement } from "@/lib/sheet-music";

export default function ScoreDetailPage({ locale, song }: { locale: Locale; song: Song }) {
  const arrangements = visibleArrangements(locale, song);
  const related = getRelatedSongs(song).filter((item) => visibleArrangements(locale, item).length).slice(0, 3);
  const basePath = locale === "ja" ? "/sheet-music" : "/en/sheet-music";
  const copy = locale === "ja" ? {
    back: "楽譜ライブラリへ戻る", difficulty: "難易度", keyboard: "対応鍵盤", arrangement: "アレンジ", version: "サイズ", feature: "アレンジの特徴", purchase: "視聴・購入", related: "関連楽曲", external: "外部サイトへ移動します", unknown: "未確認", versions: "バージョン",
  } : {
    back: "Back to the library", difficulty: "Difficulty", keyboard: "Keyboard", arrangement: "Arrangement", version: "Version", feature: "About this arrangement", purchase: "Watch / purchase", related: "Related scores", external: "Opens an external site", unknown: "To be confirmed", versions: "Versions",
  };
  const difficulty = (item: SongArrangement) => [item.stars ? `★${item.stars}` : null, difficultyText(item, locale)].filter(Boolean).join(" · ") || copy.unknown;
  const arrangement = (item: SongArrangement) => item.arrangement ? labels.arrangement[item.arrangement][locale] : copy.unknown;
  const length = (item: SongArrangement) => item.length ? labels.length[item.length][locale] : copy.unknown;

  return <main className="library-page score-detail-page" lang={locale}>
    <LibraryHeader locale={locale} />
    <article>
      <header className="score-detail-hero"><Link className="detail-back" href={basePath}>{copy.back}</Link><p className="library-eyebrow">ARA PIANO Sheet Music Library</p><h1>{song.title[locale] || song.title.ja}</h1><p className="score-artist">{song.artist[locale] || song.artist.ja}</p></header>
      <div className="score-detail-body">
        <p className="detail-label">{arrangements.length} {copy.versions}</p>
        <div className="arrangement-list">{arrangements.map((item, index) => <section className="arrangement-card" id={arrangements.length > 1 ? item.id : undefined} key={item.id}>
          {arrangements.length > 1 && <h2>{String(index + 1).padStart(2, "0")}</h2>}
          <dl className="score-specs"><div><dt>{copy.difficulty}</dt><dd>{difficulty(item)}</dd></div><div><dt>{copy.keyboard}</dt><dd>{item.keys ? `${item.keys}${locale === "ja" ? "鍵" : " keys"}` : copy.unknown}</dd></div><div><dt>{copy.arrangement}</dt><dd>{arrangement(item)}</dd></div><div><dt>{copy.version}</dt><dd>{length(item)}</dd></div></dl>
          {(item.features[locale] || item.features.ja) && <section className="score-description"><p className="detail-label">{copy.feature}</p><p>{item.features[locale] || item.features.ja}</p></section>}
          {item.youtubeId && <div className="score-video"><iframe src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}`} title={`${song.title[locale] || song.title.ja} YouTube`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></div>}
          <section className="purchase-block"><p className="detail-label">{copy.purchase}</p><div>{item.youtubeId && <a href={`https://www.youtube.com/watch?v=${item.youtubeId}`} target="_blank" rel="noopener noreferrer"><strong>YouTube</strong><span>{copy.external}</span></a>}{visibleListings(locale, item).map((listing) => <a href={listing.url} target="_blank" rel="noopener noreferrer" key={listing.service}><strong>{listing.service}</strong><span>{copy.external}</span></a>)}</div></section>
        </section>)}</div>
        <section className="related-block"><p className="detail-label">{copy.related}</p><div>{related.map((item) => <Link href={`${basePath}/${item.slug}`} key={item.id}><span>{item.title[locale] || item.title.ja}</span><small>{item.artist[locale] || item.artist.ja}</small></Link>)}</div></section>
      </div>
    </article>
  </main>;
}
