"use client";

import Collections from "./Collections";
import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";

type Locale = "ja" | "en";

const stores = {
  sheetMusic: [
    ["Piascore", "https://store.piascore.com/publishers/7845", "Japan"],
    ["kokomu", "https://www.kokomu.jp/artist/ARAPIANO", "Japan"],
    ["mucome", "https://mucome.net/profile?id=1931", "Japan"],
    ["mymusic5", "https://www.mymusic5.com/ja/ARAPIANO", "Worldwide"],
    ["Mapianist", "https://www.mapianist.com/profile/1058756/main", "Worldwide"],
    ["ミュージック・ベルズ", "https://music-bells.com/?mode=srh&sort=n&cid=&keyword=%BF%B7%CB%DC%CF%C2%C0%B5", "Original compositions"],
  ],
  character: [["LINE Stickers", "https://store.line.me/stickershop/author/6345996/ja", "Ara-chan"]],
  music: [
    ["Apple Music", "https://music.apple.com/jp/artist/arachang/1171190566", "Streaming"],
    ["Spotify", "https://open.spotify.com/artist/3QZmndnYJYWHYqJgUiNqkO", "Streaming"],
  ],
  bgm: [["Audiostock", "https://audiostock.jp/artists/11994", "BGM / Sound effects"]],
};

const awards = [
  { year: "2016", title: "The International Indie Gathering", ja: "Film Scoring Competition — Winner", en: "Film Scoring Competition — Winner", href: null },
  { year: "2021", title: "Audiostock CREATORS AWARD 2021", ja: "エリア別部門（関東）受賞", en: "Regional Award (Kanto)", href: "https://audiostock.jp/special/creators_award_2021" },
  { year: "2022", title: "Audiostock CREATORS AWARD 2022", ja: "年間総合 SILVER CREATOR受賞", en: "Annual SILVER CREATOR Award", href: "https://audiostock.jp/special/creators_award_2022" },
  { year: "2023", title: "Forbes JAPAN 2023年5月号", ja: "「新しい稼ぎ方を作る 日本で今注目のクリエイター図鑑」掲載", en: "Featured in “Creators to Watch in Japan”", href: "https://forbesjapan.com/magazine/detail/156" },
  { year: "2025", title: "Audiostock CREATORS AWARD 2025", ja: "年間総合 BEST CREATOR賞受賞", en: "Annual BEST CREATOR Award", href: "https://audiostock.jp/special/creators_award_2025" },
];

const text = {
  ja: {
    language: "EN", languageHref: "/en",
    searchMessage: "弾きたい曲を探す", searchPlaceholder: "曲名・アーティスト名", beginner: "初級", intermediate: "中級", advanced: "上級", allScores: "すべての楽譜",
    heroYoutube: "YouTube", heroStore: "楽譜を探す", sheetLibraryHref: "/sheet-music", sheetLibraryTitle: "Sheet Music Library", sheetLibraryDescription: "曲名や難易度から楽譜・演奏動画を探す",
    storeIntro: "楽譜や音楽配信など、ARA PIANOの作品をご覧いただけます。",
    sheetMusic: "楽譜", character: "LINEスタンプ", music: "音楽配信", bgm: "BGM・音楽素材",
    youtubeIntro: "ピアノアレンジ動画やレッスン動画を配信しています。",
    youtubeLink: "YouTubeチャンネルを見る",
    philosophyLead: <>音楽を、限られた人だけのものにしない。<br />学びたい人が、自分のペースで音楽を楽しめる場所をつくる。</>,
    philosophyBody: "難しさを理由に諦めるのではなく、弾ける喜びから始める。作曲、演奏、映像、教育を通して、音楽と人との距離を近づける。それが、ARA PIANOの目指す「音楽の民主化」である。",
    role: "作曲家・ピアノYouTuber・株式会社ARA PIANO代表",
    bio1: "「ピアノ演奏を日常に」をコンセプトに活動する作曲家。Audiostock提携クリエイターとして1,000曲以上をリリースし、その楽曲はテレビ番組や映像作品、YouTube動画などで幅広く使用されている。",
    bio2: "YouTubeチャンネル登録者数は17万人を超え、ピアノアレンジ楽譜の累計販売数は2万点以上。2025年には、Audiostock CREATORS AWARD「BEST CREATOR賞」を受賞。",
    awardsLabel: "受賞歴・掲載実績",
    araTitle: "アラちゃん",
    araBody: "ARA PIANOの公式キャラクター。音楽のある日常を、やわらかく、親しみやすく伝えるクリエイティブパートナーとして、LINEスタンプやオリジナルグッズに登場している。",
    araLink: "アラちゃんのLINEスタンプを見る",
    contactIntro: "お仕事に関するお問い合わせはこちら。",
    name: "お名前", email: "メールアドレス", message: "お問い合わせ内容", send: "送信する", sending: "送信中…", sent: "お問い合わせを送信しました。", sendError: "送信できませんでした。時間をおいてもう一度お試しください。",
  },
  en: {
    language: "JP", languageHref: "/",
    searchMessage: "Find a song to play", searchPlaceholder: "Song title or artist", beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", allScores: "All sheet music",
    heroYoutube: "YouTube", heroStore: "Find Sheet Music", sheetLibraryHref: "/en/sheet-music", sheetLibraryTitle: "Sheet Music Library", sheetLibraryDescription: "Find sheet music and performance videos by title or difficulty",
    storeIntro: "Find ARA PIANO sheet music, music, and sound resources.",
    sheetMusic: "Sheet Music", character: "LINE Stickers", music: "Music Streaming", bgm: "BGM & Sound Resources",
    youtubeIntro: "Piano performances, song guides, and practical playing techniques for everyday music-making.",
    youtubeLink: "Visit the YouTube channel",
    philosophyLead: <>Music should not belong only to a gifted few.<br />We create a place where anyone can learn and enjoy music at their own pace.</>,
    philosophyBody: "Rather than giving up because music feels difficult, begin with the joy of being able to play. Through composition, performance, film, and education, ARA PIANO brings music closer to more people.",
    role: "Composer / Piano YouTuber / CEO of ARA PIANO Inc.",
    bio1: "Working under the idea of making piano part of daily life, Kazumasa Aramoto has released over 1,000 tracks as an Audiostock partner creator, with music featured in television and film.",
    bio2: "The ARA PIANO YouTube channel has more than 170,000 subscribers and over 20,000 sheet music sales. In 2025, he received Audiostock's BEST CREATOR Award.",
    awardsLabel: "Awards & Press",
    araTitle: "Ara-chan",
    araBody: "ARA PIANO's official character and creative companion, bringing a softer, more approachable expression to a life with music through LINE stickers and original goods.",
    araLink: "View Ara-chan LINE stickers",
    contactIntro: "For work inquiries, please contact us here.",
    name: "Name", email: "Email", message: "Message", send: "Send message", sending: "Sending…", sent: "Thank you. Your message has been sent.", sendError: "Your message could not be sent. Please try again later.",
  },
};

function ExternalArrow() {
  return <span className="external-arrow" aria-hidden="true">↗</span>;
}

function StoreGroup({ title, items, locale }: { title: string; items: string[][]; locale: Locale }) {
  return (
    <div className="store-group">
      <h3>{title}</h3>
      <div className="store-links">
        {items.map(([name, href, note]) => {
          const localizedHref = locale === "en" && name === "mymusic5"
            ? "https://www.mymusic5.com/ARAPIANO"
            : locale === "en" && name === "Audiostock"
              ? "https://audiostock.net/artists/933"
              : href;
          return (
            <a href={localizedHref} target="_blank" rel="noopener noreferrer" key={name}>
              <span><strong>{locale === "en" && name === "ミュージック・ベルズ" ? "Music Bells" : name}</strong><small>{note}</small></span>
              <span className="external-label">External <ExternalArrow /></span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export default function BrandSite({ locale }: { locale: Locale }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const t = text[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const nav = [
    { label: "About", href: "#about" },
    { label: "Sheet Music", href: t.sheetLibraryHref },
    { label: "Store", href: "#store" },
    { label: "YouTube", href: "#youtube" },
    { label: "Contact", href: "#contact" },
  ];
  const closeMenu = () => setMenuOpen(false);
  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setFormStatus("sending");
    try {
      const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Form submission failed");
      form.reset();
      setFormStatus("sent");
    } catch {
      setFormStatus("error");
    }
  };

  return (
    <main className="site-shell" lang={locale}>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="ARA PIANO home">ARA PIANO</a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {nav.map((item) => item.href.startsWith("#")
            ? <a href={item.href} key={item.label}>{item.label}</a>
            : <Link href={item.href} key={item.label}>{item.label}</Link>)}
          <Link className="language" href={t.languageHref}>{t.language}</Link>
        </nav>
        <button className={`menu-button${menuOpen ? " open" : ""}`} type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        <nav id="mobile-navigation" className={`mobile-nav${menuOpen ? " open" : ""}`} aria-label="Mobile navigation">
          {nav.map((item, index) => item.href.startsWith("#")
            ? <a href={item.href} key={item.label} onClick={closeMenu}><span>0{index + 1}</span>{item.label}</a>
            : <Link href={item.href} key={item.label} onClick={closeMenu}><span>0{index + 1}</span>{item.label}</Link>)}
          <Link href={t.languageHref} onClick={closeMenu}><span>—</span>{t.language}</Link>
        </nav>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero-light" aria-hidden="true" />
        <div className="hero-search-lockup">
          <div className="hero-lockup">
            <h1 id="hero-title">ARA PIANO</h1>
            <p>Life with Piano.</p>
          </div>
          <p className="hero-search-message">{t.searchMessage}</p>
          <form className="hero-search" action={t.sheetLibraryHref} method="get">
            <span className="hero-search-icon" aria-hidden="true" />
            <label className="sr-only" htmlFor={`hero-score-search-${locale}`}>{t.searchPlaceholder}</label>
            <input id={`hero-score-search-${locale}`} name="q" type="search" placeholder={t.searchPlaceholder} autoComplete="off" />
            <button className="sr-only" type="submit">{t.searchMessage}</button>
          </form>
          <nav className="hero-level-links" aria-label={locale === "ja" ? "難易度から探す" : "Browse by difficulty"}>
            <Link href={`${t.sheetLibraryHref}?level=beginner`}>{t.beginner}</Link>
            <Link href={`${t.sheetLibraryHref}?level=intermediate`}>{t.intermediate}</Link>
            <Link href={`${t.sheetLibraryHref}?level=advanced`}>{t.advanced}</Link>
            <Link href={t.sheetLibraryHref}>{t.allScores}</Link>
          </nav>
          <div className="finder-entry" lang={locale}>
            {locale === "ja" && <span>次に何を弾こうか迷っていますか？</span>}
            <Link prefetch={false} href={locale === "ja" ? "/repertoire-finder" : "/en/repertoire-finder"}>
              {locale === "ja" ? "次の一曲を見つける" : "Find Your Next Piece."} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <a className="scroll-hint" href="#categories"><span>Scroll</span><i /></a>
      </section>

      <Collections locale={locale} />
      <section className="section store" id="store">
        <div className="section-index">01</div>
        <div className="section-content">
          <div className="section-heading reveal"><p className="eyebrow">Store</p><h2>Store</h2><p>{t.storeIntro}</p></div>
          <Link className="sheet-library-cta reveal" href={t.sheetLibraryHref}>
            <span className="sheet-library-search" aria-hidden="true" />
            <span className="sheet-library-copy"><strong>{t.sheetLibraryTitle}</strong><small>{t.sheetLibraryDescription}</small></span>
            <span className="sheet-library-arrow" aria-hidden="true" />
          </Link>
          <div className="store-grid">
            <StoreGroup title={t.sheetMusic} items={stores.sheetMusic} locale={locale} />
            <StoreGroup title={t.character} items={stores.character} locale={locale} />
            <StoreGroup title={t.music} items={stores.music} locale={locale} />
            <StoreGroup title={t.bgm} items={stores.bgm} locale={locale} />
          </div>
        </div>
      </section>

      <section className="section youtube" id="youtube">
        <div className="section-index">02</div>
        <div className="section-content">
          <div className="section-heading reveal"><p className="eyebrow">YouTube</p><h2>YouTube</h2><p>{t.youtubeIntro}</p></div>
          <a className="video-feature reveal" href="https://www.youtube.com/watch?v=3HIj15kQJ_0" target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://img.youtube.com/vi/3HIj15kQJ_0/maxresdefault.jpg" alt="スパークル ピアノ演奏動画" width="1280" height="720" loading="lazy" />
            <span className="play"><i /></span>
          </a>
          <a className="text-link reveal" href="https://www.youtube.com/@arapiano" target="_blank" rel="noopener noreferrer">{t.youtubeLink}<span>External <ExternalArrow /></span></a>
        </div>
      </section>

      <section className="section about" id="about">
        <div className="section-index">03</div>
        <div className="section-content">
          <p className="eyebrow reveal">About</p>
          <div className="philosophy-block reveal"><p className="sub-label">ARA PIANO</p><h2>Music, made<br />more accessible.</h2><p className="philosophy-lead">{t.philosophyLead}</p><p className="body-copy">{t.philosophyBody}</p></div>
          <div className="profile-block reveal">
            <div><p className="sub-label">Artist</p><h2>Kazumasa<br />Aramoto</h2><p className="role">{t.role}</p></div>
            <div className="profile-copy"><p>{t.bio1}</p><p>{t.bio2}</p></div>
          </div>
          <div className="facts reveal"><div><strong>1,000+</strong><span>Original works</span></div><div><strong>170K+</strong><span>YouTube community</span></div><div><strong>20K+</strong><span>Scores delivered</span></div><div><strong>2025</strong><span>Best Creator Award</span></div></div>
          <details className="awards reveal">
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
          <div className="character-block reveal"><div><p className="sub-label">Official character</p><h3>{t.araTitle}</h3><Image className="character-image" src="/ara-chan.png" alt={t.araTitle} width={240} height={240} /></div><div><p>{t.araBody}</p><a href="https://store.line.me/stickershop/author/6345996/ja" target="_blank" rel="noopener noreferrer">{t.araLink}<ExternalArrow /></a></div></div>
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="section-index">04</div>
        <div className="section-content">
          <div className="section-heading compact reveal"><p className="eyebrow">Contact</p><h2>Contact</h2><p>{t.contactIntro}</p></div>
          <form action="https://formspree.io/f/xykqkgbq" method="POST" className="contact-form reveal" onSubmit={submitContact}>
            <label>{t.name}<input type="text" name="name" autoComplete="name" required /></label>
            <label>{t.email}<input type="email" name="email" autoComplete="email" required /></label>
            <label className="message">{t.message}<textarea name="message" rows={4} required /></label>
            <button type="submit" disabled={formStatus === "sending"}>{formStatus === "sending" ? t.sending : t.send}<span aria-hidden="true">→</span></button>
            <p className={`form-status ${formStatus}`} aria-live="polite">{formStatus === "sent" ? t.sent : formStatus === "error" ? t.sendError : ""}</p>
          </form>
        </div>
      </section>

      <footer className="footer"><a className="brand" href="#top">ARA PIANO</a><p>Life with Piano.</p><nav aria-label="Social links"><a href="https://www.youtube.com/@arapiano" target="_blank" rel="noopener noreferrer">YouTube ↗</a><a href="https://x.com/aramotokazumasa" target="_blank" rel="noopener noreferrer">X ↗</a><a href="https://www.instagram.com/arapiano_arachang/" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://note.com/ara_piano" target="_blank" rel="noopener noreferrer">note ↗</a></nav><small>© {new Date().getFullYear()} ARA PIANO</small></footer>
    </main>
  );
}
