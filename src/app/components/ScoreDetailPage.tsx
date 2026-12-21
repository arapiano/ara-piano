import Link from "next/link";
import LibraryHeader from "./LibraryHeader";
import { getRelatedSheetMusic, labels, type Locale, type SheetMusic } from "@/lib/sheet-music";

export default function ScoreDetailPage({ locale, score }: { locale: Locale; score: SheetMusic }) {
  const related = getRelatedSheetMusic(score);
  const basePath = locale === "ja" ? "/sheet-music" : "/en/sheet-music";
  const copy = locale === "ja" ? {
    back: "楽譜ライブラリへ戻る", composer: "作曲者", difficulty: "難易度", keyboard: "対応鍵盤", arrangement: "アレンジ", version: "サイズ", feature: "アレンジの特徴", purchase: "楽譜を購入する", related: "関連楽曲", external: "外部販売サイトへ移動します",
  } : {
    back: "Back to the library", composer: "Composer", difficulty: "Difficulty", keyboard: "Keyboard", arrangement: "Arrangement", version: "Version", feature: "About this arrangement", purchase: "Purchase sheet music", related: "Related scores", external: "Opens an external sheet music store",
  };

  return (
    <main className="library-page score-detail-page" lang={locale}>
      <LibraryHeader locale={locale} />
      <article>
        <header className="score-detail-hero">
          <Link className="detail-back" href={basePath}>{copy.back}</Link>
          <p className="library-eyebrow">ARA PIANO Sheet Music Library</p>
          <h1>{score.title[locale]}</h1>
          <p className="score-artist">{score.artist[locale]}</p>
        </header>
        <div className="score-detail-body">
          <dl className="score-specs">
            {score.composer && <div><dt>{copy.composer}</dt><dd>{score.composer[locale]}</dd></div>}
            <div><dt>{copy.difficulty}</dt><dd>{score.difficulty ? labels.difficulty[score.difficulty][locale] : "—"}</dd></div>
            <div><dt>{copy.keyboard}</dt><dd>{score.keys ? `${score.keys}${locale === "ja" ? "鍵" : " keys"}` : "—"}</dd></div>
            <div><dt>{copy.arrangement}</dt><dd>{score.arrangement ? labels.arrangement[score.arrangement][locale] : "—"}</dd></div>
            <div><dt>{copy.version}</dt><dd>{score.length ? labels.length[score.length][locale] : "—"}</dd></div>
          </dl>
          <section className="score-description"><p className="detail-label">{copy.feature}</p><p>{score.features[locale]}</p></section>
          {score.youtubeId && <div className="score-video"><iframe src={`https://www.youtube-nocookie.com/embed/${score.youtubeId}`} title={`${score.title[locale]} YouTube`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></div>}
          <section className="purchase-block"><p className="detail-label">{copy.purchase}</p><div>{score.purchaseLinks.map((link) => <a href={link.url} target="_blank" rel="noopener noreferrer" key={link.service}><strong>{link.service}</strong><span>{copy.external}</span></a>)}</div></section>
          <section className="related-block"><p className="detail-label">{copy.related}</p><div>{related.map((item) => <Link href={`${basePath}/${item.slug}`} key={item.slug}><span>{item.title[locale] || item.title.ja}</span><small>{item.artist[locale] || item.artist.ja}{item.difficulty ? ` · ${labels.difficulty[item.difficulty][locale]}` : ""}</small></Link>)}</div></section>
        </div>
      </article>
    </main>
  );
}
