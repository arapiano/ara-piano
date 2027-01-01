import type {Locale} from "@/lib/sheet-music";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import Profile from "./Profile";
import "./about.css";

const values = [
  {
    label: "Mission", jp: "使命",
    headline: "音楽を、すべての人に。", motto: "Music for Everyone.",
    ja: "年齢や経験、環境にかかわらず、誰もが音楽を学び、演奏し、楽しめる機会をつくる。",
    en: "We create opportunities for everyone to learn, play and enjoy music, whatever their age, experience or circumstances.",
  },
  {
    label: "Vision", jp: "目指す未来",
    headline: "ピアノのある暮らしを、当たり前に。", motto: "Life with Piano.",
    ja: "ピアノを弾くことが特別なことではなく、日常の小さな楽しみになる世界を目指す。",
    en: "We envision a world where playing the piano is one of the simple pleasures of everyday life.",
  },
  {
    label: "Purpose", jp: "存在意義",
    headline: "音楽を通じて、人生を豊かにする。", motto: "Enriching Lives through Music.",
    ja: "音楽を奏でる喜び、学ぶ楽しさ、心が動く瞬間を増やし、感動の輪を広げていく。",
    en: "We want more people to feel the joy of playing, the thrill of learning and the power of a moving piece of music, and to share those moments with others.",
  },
];

const message = [
  ["音楽は、限られた人だけのものではありません。", "Music belongs to everyone."],
  ["年齢や経験にかかわらず、誰もが音楽を楽しみ、自分の手で奏でる喜びを感じられる。そんな世界を実現したいという思いから、ARA PIANOは活動しています。", "At ARA PIANO, we work toward a world where everyone, whatever their age or experience, can enjoy music and feel the joy of playing it with their own hands."],
  ["テクノロジーの進化によって、私たちの暮らしは大きく変化しています。だからこそ、自分の身体を使って表現することや、音楽を通じて心が動く体験の価値を、これまで以上に大切にしたいと考えています。", "Technology is changing the way we live. That makes me treasure the physical experience of expressing myself through music, and the moments when music moves me, more than ever."],
  ["作曲家、演奏家、そして経営者として、音楽とテクノロジーの可能性を探求しながら、人と音楽との距離を近づける新しい仕組みを生み出していく。", "As a composer, performer and business owner, I explore what music and technology can do together, looking for new ways to bring people closer to music."],
  ["楽譜、映像、教育、ソフトウェアなど、手段は時代とともに変わっても、音楽を通じて人生を豊かにしたいという思いは変わりません。", "The tools we use evolve, from sheet music and video to education and software. My purpose remains the same. I want to enrich people’s lives through music."],
  ["ピアノのために生きるのではなく、暮らしの中にピアノがあること。", "You don’t have to build your life around the piano. There’s a place for the piano in the life you already lead."],
];

export default function AboutPage({locale}:{locale:Locale}) {
  const ja = locale === "ja";
  const t = (jp:string,en:string) => ja ? jp : en;
  const company = t("株式会社ARA PIANO","ARA PIANO Inc.");
  const name = t("新本 和正","Kazumasa Aramoto");
  const rows = [
    [t("会社名","Company name"),company],
    [t("代表者","Representative"),name],
    [t("本店所在地","Registered office"),t("〒104-0061 東京都中央区銀座1-12-4 N&E BLD. 7階","N&E BLD. 7F, 1-12-4 Ginza, Chuo-ku, Tokyo 104-0061, Japan")],
    [t("事業内容","Business activities"),t("音楽制作、楽譜制作・販売、音楽教育コンテンツ制作、映像制作、音楽関連ソフトウェア開発","Music production, sheet music creation and sales, music education content, video production and music software development")],
  ];
  return <div className="site-shell" lang={locale}>
    <SiteHeader locale={locale} about />
    <main className="about-page">
      <section id="philosophy" className="about-wrap">
        <p className="eyebrow">Our Philosophy{ja && "　企業理念"}</p>
        <h1>Music, made<br/>more accessible.</h1>
        <div className="about-values">
          {values.map(value => <div key={value.label}>
            <p className="eyebrow">{value.label}{ja && "　"+value.jp}</p>
            <h2>{ja ? value.headline.split(/(?<=、)/).map(part => <span key={part}>{part}</span>) : value.motto}</h2>
            {ja && <p lang="en">{value.motto}</p>}
            <p>{value[locale]}</p>
          </div>)}
        </div>
      </section>
      <section id="message" className="about-wrap about-split">
        <h2>Message{ja && <small>代表挨拶</small>}</h2>
        <div className="about-letter">
          {message.map(([jp,en]) => <p key={jp}>{t(jp,en)}</p>)}
          <strong>Life with Piano.</strong>
          <p>{t("音楽のある豊かな日常を、世界へ届けていきます。","I want to share the richness music brings to everyday life with people around the world.")}</p>
          <p className="about-sign">{ja ? <>{company}<br/>代表　{name}</> : <>{name}<br/>CEO, {company}</>}</p>
        </div>
      </section>
      <section id="profile" className="about">
        <div className="about-wrap">
          <h2>Profile{ja && <small>代表者プロフィール・実績</small>}</h2>
          <Profile locale={locale} />
        </div>
      </section>
      <section id="company" className="about-wrap about-split">
        <h2>Company{ja && <small>会社概要</small>}</h2>
        <dl>
          {rows.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
          <div><dt>{t("お問い合わせ","Contact")}</dt><dd><a href={ja?"/#contact":"/en#contact"}>{t("お問い合わせフォーム","Contact form")} →</a></dd></div>
        </dl>
      </section>
    </main>
    <SiteFooter locale={locale}/>
  </div>;
}
