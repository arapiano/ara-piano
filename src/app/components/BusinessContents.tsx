import Link from "next/link";
import Image from "next/image";
import type {Locale} from "@/lib/sheet-music";
import "./contents.css";

export default function BusinessContents({locale}:{locale:Locale}) {
  const ja = locale === "ja";
  const areas = [
    {
      image:"scores",
      title:ja?"音楽教育":"Music Education",
      text:ja?"ピアノ演奏動画や幅広い難易度の楽譜を通じて、誰もが音楽を楽しみ、学べる環境を提供しています。":"Our piano videos and sheet music for a wide range of skill levels help everyone learn and enjoy music.",
      links: [
        ["YouTube", "https://www.youtube.com/@arapiano"],
        ["Sheet Music Library", ja ? "/sheet-music" : "/en/sheet-music"],
      ],
    },
    {
      image:"composing",
      title:ja?"音楽制作":"Music Production",
      text:ja?"ピアノを中心に、さまざまな楽器や生演奏を取り入れたオリジナル楽曲を制作しています。":"We create original music with the piano at its heart, bringing in a variety of instruments and live performances.",
      links: [
        ["Audiostock", ja ? "https://audiostock.jp/artists/11994" : "https://audiostock.net/artists/933"],
      ],
      streaming: [
        ["Apple Music", "https://music.apple.com/jp/artist/arachang/1171190566"],
        ["Spotify", "https://open.spotify.com/artist/3QZmndnYJYWHYqJgUiNqkO"],
      ],
    },
    {
      image:"journal",
      title:ja?"記事・コラム":"Articles & Insights",
      text:ja?"ピアノの学び方や練習方法、音楽のある暮らしについて、さまざまな視点から発信しています。":"We share different perspectives on learning piano, practicing effectively and making music part of everyday life.",
      links: [[ja ? "note" : "note (Japanese)", "https://note.com/ara_piano"]],
    },
  ];
  return <section id="contents" lang={locale} className="business" aria-labelledby="business-title">
    <span id="store" aria-hidden="true" />
    <p className="eyebrow">{ja?"Works":"ARA PIANO"}</p>
    <h2 id="business-title">{ja?"事業紹介":"Works"}</h2>
    <div className="business-grid">
      {areas.map(({image,title,text,links,streaming}) => (
        <article key={image}>
          <Image src={"/contents/"+image+".webp"} width={900} height={600} alt="" unoptimized/>
          <h3>{title}</h3>
          <p>{text}</p>
          <div className="business-links">
            {links.map(([label,href]) => href.startsWith("/") ? (
              <Link key={href} href={href}>{label} <span aria-hidden="true">→</span></Link>
            ) : (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>
            ))}
            {streaming && <details className="streaming">
              <summary>{ja ? "配信" : "Music Streaming"}</summary>
              <div>{streaming.map(([label,href]) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>
              ))}</div>
            </details>}
          </div>
        </article>
      ))}
    </div>
  </section>;
}
