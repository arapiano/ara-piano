"use client";

import BusinessContents from "./BusinessContents";
import SiteFooter from "./SiteFooter";
import VideoRow from "./VideoRows";
import type { homeVideos } from "@/lib/home-videos";
import Collections from "./Collections";
import SiteHeader from "./SiteHeader";
import Link from "next/link";
import { type FormEvent, useState } from "react";

type Locale = "ja" | "en";

const awards = [
  { year: "2016", title: "The International Indie Gathering", ja: "Film Scoring Competition — Winner", en: "Film Scoring Competition — Winner", href: null },
  { year: "2021", title: "Audiostock CREATORS AWARD 2021", ja: "エリア別部門（関東）受賞", en: "Regional Award (Kanto)", href: "https://audiostock.jp/special/creators_award_2021" },
  { year: "2022", title: "Audiostock CREATORS AWARD 2022", ja: "年間総合 SILVER CREATOR受賞", en: "Annual SILVER CREATOR Award", href: "https://audiostock.jp/special/creators_award_2022" },
  { year: "2023", title: "Forbes JAPAN 2023年5月号", ja: "「新しい稼ぎ方を作る 日本で今注目のクリエイター図鑑」掲載", en: "Featured in “Creators to Watch in Japan”", href: "https://forbesjapan.com/magazine/detail/156" },
  { year: "2025", title: "Audiostock CREATORS AWARD 2025", ja: "年間総合 BEST CREATOR賞受賞", en: "Annual BEST CREATOR Award", href: "https://audiostock.jp/special/creators_award_2025" },
];

const text = {
  ja: {
    searchMessage: "弾きたい曲を探す", searchPlaceholder: "曲名・アーティスト名", beginner: "初級", intermediate: "中級", advanced: "上級", allScores: "すべての楽譜",
    sheetLibraryHref: "/sheet-music",
    philosophyLead: <>音楽を、限られた人だけのものにしない。<br />学びたい人が、自分のペースで音楽を楽しめる場所をつくる。</>,
    contactIntro: "お仕事に関するお問い合わせはこちら。",
    name: "お名前", email: "メールアドレス", message: "お問い合わせ内容", send: "送信する", sending: "送信中…", sent: "お問い合わせを送信しました。", sendError: "送信できませんでした。時間をおいてもう一度お試しください。",
  },
  en: {
    searchMessage: "Find a song to play", searchPlaceholder: "Song title or artist", beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", allScores: "All sheet music",
    sheetLibraryHref: "/en/sheet-music",
    philosophyLead: <>Music should not belong only to a gifted few.<br />We create a place where anyone can learn and enjoy music at their own pace.</>,
    contactIntro: "For work inquiries, please contact us here.",
    name: "Name", email: "Email", message: "Message", send: "Send message", sending: "Sending…", sent: "Thank you. Your message has been sent.", sendError: "Your message could not be sent. Please try again later.",
  },
};

export default function BrandSite({ locale, videos }: { locale: Locale; videos:ReturnType<typeof homeVideos> }) {
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const t = text[locale];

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
      <SiteHeader locale={locale} />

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
          <div className="finder-entry guide-entry" lang={locale}>
            <span>{locale === "ja" ? "初めてご利用の方へ" : "New to ARA PIANO?"}</span>
            <Link prefetch={false} data-guide-entry="hero" href={locale === "ja" ? "/guide" : "/en/guide"}>
              {locale === "ja" ? "使い方・練習ガイド" : "Practice Guide"} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <div id="youtube" className="video-shelves">
        <VideoRow locale={locale} cards={videos.latest} latest />
        <VideoRow locale={locale} cards={videos.popular} />
      </div>
      <Collections locale={locale} />
      <BusinessContents locale={locale} />

      <section className="section about" id="about">
        <div className="section-index">01</div>
        <div className="section-content">
          <p className="eyebrow reveal">About</p>
          <div className="philosophy-block reveal"><p className="sub-label">ARA PIANO</p><h2>Music, made<br />more accessible.</h2><p className="philosophy-lead">{t.philosophyLead}</p><Link className="more-about" href={locale==="ja"?"/about":"/en/about"}>{locale==="ja"?"ARA PIANOについて":"About ARA PIANO"} →</Link></div>
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="section-index">02</div>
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

      <SiteFooter locale={locale} home />
    </main>
  );
}