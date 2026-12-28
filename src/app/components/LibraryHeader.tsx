"use client";

import MobileMenu from "./MobileMenu";
import Link from "next/link";
import { useEffect } from "react";
import type { Locale } from "@/lib/sheet-music";

export default function LibraryHeader({ locale, alternatePath }: { locale: Locale; alternatePath?: string }) {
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
      <MobileMenu library ja={locale === "ja"} items={[
        ...navigation.map(([label, href]) => ({ label, href })),
        { label: locale === "ja" ? "English" : "日本語", href: alternate },
      ]} />
    </header>
  );
}
