"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/sheet-music";
import MobileMenu from "./MobileMenu";
import "./site-header.css";

const sections = [
  ["philosophy", "Our Philosophy", "企業理念"],
  ["message", "Message", "代表挨拶"],
  ["profile", "Profile", "代表者プロフィール・実績"],
  ["company", "Company", "会社概要"],
];

export default function SiteHeader({locale, about = false}: {locale: Locale; about?: boolean}) {
  const ja = locale === "ja";
  const base = ja ? "" : "/en";
  const home = base || "/";
  const alternate = (ja ? "/en" : "") + (about ? "/about" : "") || "/";
  const dropdown = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    document.documentElement.lang = locale;
    const menu = dropdown.current!;
    const outside = (event: Event) => {
      if (!menu.contains(event.target as Node)) menu.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [locale]);
  const anchor = about ? home : "";
  const items = [
    { label: "Sheet Music", href: base + "/sheet-music" },
    { label: "Works", href: anchor + "#contents" },
    { label: "YouTube", href: anchor + "#youtube" },
    { label: "Contact", href: anchor + "#contact" },
  ];
  const language = {label: ja ? "EN" : "JP", href: alternate};
  const links = <div className="about-links">
    {sections.map(([id,title,subtitle]) =>
      <a key={id} href={(about ? "" : base + "/about") + "#" + id}
         onClick={() => { if (dropdown.current) dropdown.current.open = false; }}>
        {title}{ja && <small>{subtitle}</small>}
      </a>
    )}
  </div>;
  return <header className="site-header">
    <a className="brand" href={about ? home : "#top"} aria-label="ARA PIANO home">ARA PIANO</a>
    <nav className="desktop-nav" aria-label="Primary navigation">
      <details ref={dropdown} className="about-dropdown"><summary>About</summary>{links}</details>
      {items.map(({label,href}) => <a href={href} key={label}>{label}</a>)}
      <Link className="language" href={alternate}>{language.label}</Link>
    </nav>
    <MobileMenu ja={ja} items={[...items, language]} aboutLinks={links} />
  </header>;
}
