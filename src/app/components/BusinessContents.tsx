import Image from "next/image";
import type {Locale} from "@/lib/sheet-music";
import "./contents.css";

export default function BusinessContents({locale, audioUrl}:{locale:Locale; audioUrl:string}) {
  const ja = locale === "ja";
  const areas = [
    {
      image:"scores",
      title:ja?"楽譜出版・販売":"Sheet Music",
      text:ja?"幅広い難易度のピアノアレンジ楽譜と、オリジナル作品の楽譜を出版・販売しています。":"We publish piano arrangements for different playing levels, along with sheet music for our original compositions.",
      action:ja?"楽譜の販売先を見る":"Browse sheet music stores",
      href:"#sheet-stores",
    },
    {
      image:"studio",
      title:ja?"音楽制作":"Music Production",
      text:ja?"ピアノを中心に、テレビ番組や映像作品のためのオリジナル楽曲を制作しています。":"We compose original music centered on the piano. Listen to tracks for television, film and video on Audiostock.",
      action:ja?"Audiostockで聴く":"Listen on Audiostock",
      href:audioUrl,
    },
    {
      image:"journal",
      title:ja?"記事・コラム":"Articles",
      text:ja?"ピアノの学び方や日々の練習の工夫、音楽のある暮らしについて、noteで綴ります。":"On note, we write about teaching piano, building a practice routine and making music part of everyday life.",
      action:ja?"noteで読む":"Read on note (Japanese)",
      href:"https://note.com/ara_piano",
    },
  ];
  return <section id="contents" lang={locale} className="business" aria-labelledby="business-title">
    <p className="eyebrow">{ja?"What We Do":"ARA PIANO"}</p>
    <h2 id="business-title">{ja?"私たちの事業":"What We Do"}</h2>
    <div className="business-grid">
      {areas.map(({image,title,text,href,action})=>{
        const external=href.startsWith("https:");
        return <a key={image} href={href} target={external?"_blank":undefined} rel={external?"noopener noreferrer":undefined}>
          <Image src={"/contents/"+image+".webp"} width={900} height={600} alt="" unoptimized/>
          <h3>{title}</h3>
          <p>{text}</p>
          <span>{action}<span aria-hidden>{external?"↗":"↓"}</span></span>
        </a>;
      })}
    </div>
  </section>;
}
