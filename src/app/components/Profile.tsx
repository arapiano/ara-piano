import Image from "next/image";
import arachan from "../assets/arachan.png";
import {lineStickers} from "./SiteFooter";
import type {Locale} from "@/lib/sheet-music";
import "./videos.css";

const awards = [
  { year: "2016", title: "The International Indie Gathering", ja: "Film Scoring Competition — Winner", en: "Film Scoring Competition — Winner", href: null },
  { year: "2021", title: "Audiostock CREATORS AWARD 2021", ja: "エリア別部門（関東）受賞", en: "Regional Award (Kanto)", href: "https://audiostock.jp/special/creators_award_2021" },
  { year: "2022", title: "Audiostock CREATORS AWARD 2022", ja: "年間総合 SILVER CREATOR受賞", en: "Annual SILVER CREATOR Award", href: "https://audiostock.jp/special/creators_award_2022" },
  { year: "2023", title: "Forbes JAPAN 2023年5月号", ja: "「新しい稼ぎ方を作る 日本で今注目のクリエイター図鑑」掲載", en: "Featured in “Creators to Watch in Japan”", href: "https://forbesjapan.com/magazine/detail/156" },
  { year: "2025", title: "Audiostock CREATORS AWARD 2025", ja: "年間総合 BEST CREATOR賞受賞", en: "Annual BEST CREATOR Award", href: "https://audiostock.jp/special/creators_award_2025" },
];

const text = {
  ja: {
    role: "作曲家・ピアノYouTuber・株式会社ARA PIANO代表",
    bio1: "「ピアノ演奏を日常に」をコンセプトに活動する作曲家。Audiostock提携クリエイターとして1,000曲以上をリリースし、その楽曲はテレビ番組や映像作品、YouTube動画などで幅広く使用されている。",
    bio2: "YouTubeチャンネル登録者数は17万人を超え、ピアノアレンジ楽譜の累計販売数は2万点以上。2025年には、Audiostock CREATORS AWARD「BEST CREATOR賞」を受賞。",
    awardsLabel: "受賞歴・掲載実績",
    araTitle: "アラちゃん",
    araBody: "ARA PIANOの公式キャラクター。音楽のある日常を、やわらかく、親しみやすく伝えるクリエイティブパートナーとして、LINEスタンプやオリジナルグッズに登場している。",
    araLink: "アラちゃんのLINEスタンプを見る",
  },
  en: {
    role: "Composer / Piano YouTuber / CEO of ARA PIANO Inc.",
    bio1: "Working under the idea of making piano part of daily life, Kazumasa Aramoto has released over 1,000 tracks as an Audiostock partner creator, with music featured in television and film.",
    bio2: "The ARA PIANO YouTube channel has more than 170,000 subscribers and over 20,000 sheet music sales. In 2025, he received Audiostock's BEST CREATOR Award.",
    awardsLabel: "Awards & Press",
    araTitle: "Ara-chan",
    araBody: "ARA PIANO's official character and creative companion, bringing a softer, more approachable expression to a life with music through LINE stickers and original goods.",
    araLink: "View Ara-chan LINE stickers",
  },
};
function ExternalArrow() {
  return <span className="external-arrow" aria-hidden="true">↗</span>;
}

export default function Profile({locale}:{locale:Locale}) {
  const t = text[locale];
  return <>
          <div className="profile-block">
            <Image className="artist-photo" src="/artist-profile.webp" width={1122} height={1402} unoptimized alt={locale==="ja"?"新本和正":"Kazumasa Aramoto"} />
            <div className="artist-info"><p className="sub-label">Artist</p><h2>Kazumasa<br />Aramoto</h2><p className="role">{t.role}</p>
            <div className="profile-copy"><p>{t.bio1}</p><p>{t.bio2}</p></div></div>
          </div>
          <div className="facts"><div><strong>1,000+</strong><span>Original works</span></div><div><strong>170K+</strong><span>YouTube community</span></div><div><strong>20K+</strong><span>Scores delivered</span></div><div><strong>2025</strong><span>Best Creator Award</span></div></div>
          <details className="awards">
            <summary><span><small>Awards &amp; Press</small>{t.awardsLabel}</span><i aria-hidden="true">＋</i></summary>
            <div className="awards-list">
              {awards.map((award) => {
                const content = <><time>{award.year}</time><span><strong>{award.title}</strong><small>{locale === "ja" ? award.ja : award.en}</small></span></>;
                return award.href
                  ? <a className="award-row" href={award.href} target="_blank" rel="noopener noreferrer" key={award.year}>{content}<ExternalArrow /></a>
                  : <div className="award-row no-link" key={award.year}>{content}<span aria-hidden="true" /></div>;
              })}
            </div>
          </details>
          <div className="character-block"><div><p className="sub-label">Official character</p><h3>{t.araTitle}</h3><Image className="character-image" src={arachan} alt={t.araTitle} sizes="(max-width: 720px) 132px, 168px" /></div><div><p>{t.araBody}</p><a href={lineStickers} target="_blank" rel="noopener noreferrer">{t.araLink}<ExternalArrow /></a></div></div>
  </>;
}
