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
          <div className="practice-links" lang={locale}>
            <Link prefetch={false} data-path-entry="hero" href={locale === "ja" ? "/learning-path" : "/en/learning-path"}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 19V9a6 6 0 0 1 11.5-2.4C16 10 21 7 21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 13h18M7 13v4m4-4v4m5-4v4"/>
              </svg>
              <strong>{locale === "ja" ? "ピアノを始める" : "Start playing piano"}</strong>
              <span>Learning Path</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link prefetch={false} href={locale === "ja" ? "/repertoire-finder" : "/en/repertoire-finder"}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 17.5V6l11-3v11.5"/>
                <ellipse cx="6" cy="17.5" rx="3" ry="2.5"/>
                <ellipse cx="17" cy="14.5" rx="3" ry="2.5"/>
              </svg>
              <strong>{locale === "ja" ? "次の曲を見つける" : "Find your next piece"}</strong>
              <span>Repertoire Finder</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Link prefetch={false} className="practice-guide-link" data-guide-entry="hero" href={locale === "ja" ? "/guide" : "/en/guide"}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15"/>
            </svg>
            {locale === "ja" ? "使い方・練習ガイド" : "Practice Guide"} <span aria-hidden="true">→</span>
          </Link>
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