"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/sheet-music";

export default function LibraryHeader({ locale, alternatePath }: { locale: Locale; alternatePath?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const home = locale === "ja" ? "/" : "/en";
  const alternate = alternatePath ?? (locale === "ja" ? "/en/sheet-music" : "/sheet-music");
  const navigation = locale === "ja"
    ? [["楽譜を探す", "/sheet-music"], ["公式サイト", "/"]]
    : [["Find Sheet Music", "/en/sheet-music"], ["Official Site", "/en"]];

  return (
    <header className="library-header">
      <Link className="brand" href={home}>ARA PIANO</Link>
      <nav className="library-desktop-nav" aria-label={locale === "ja" ? "楽譜ライブラリ" : "Sheet music library"}>
        {navigation.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
        <Link className="language" href={alternate}>{locale === "ja" ? "EN" : "JP"}</Link>
      </nav>
      <button className={`library-menu${open ? " open" : ""}`} type="button" aria-expanded={open} aria-controls="library-mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><span /><span /></button>
      <nav id="library-mobile-nav" className={`library-mobile-nav${open ? " open" : ""}`}>
        {navigation.map(([label, href]) => <Link href={href} key={href} onClick={() => setOpen(false)}>{label}</Link>)}
        <Link href={alternate} onClick={() => setOpen(false)}>{locale === "ja" ? "English" : "日本語"}</Link>
      </nav>
    </header>
  );
}
