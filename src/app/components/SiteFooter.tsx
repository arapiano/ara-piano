import Link from "next/link";
import type { Locale } from "@/lib/sheet-music";

export const lineStickers = "https://store.line.me/stickershop/author/6345996/ja";

export default function SiteFooter({locale,home=false}:{locale:Locale;home?:boolean}){
  return (<footer className="footer"><a className="brand" href={home ? "#top" : locale === "ja" ? "/" : "/en"}>ARA PIANO</a><p>Life with Piano.</p><nav aria-label={locale === "ja" ? "ガイドとSNS" : "Guide and social links"}>
    <Link href={locale==="ja"?"/about#company":"/en/about#company"}>{locale==="ja"?"会社概要":"Company"}</Link>
    <Link data-guide-entry="footer" href={locale==="ja"?"/guide":"/en/guide"}>Practice Guide</Link>
    <a href="https://www.youtube.com/@arapiano" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
    <a href="https://x.com/aramotokazumasa" target="_blank" rel="noopener noreferrer">X ↗</a>
    <a href="https://www.instagram.com/arapiano_arachang/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
    <a href="https://note.com/ara_piano" target="_blank" rel="noopener noreferrer">note ↗</a>
    <a href={lineStickers} target="_blank" rel="noopener noreferrer">{locale==="ja"?"LINEスタンプ":"LINE Stickers"} ↗</a></nav><small>© 2027 ARA PIANO</small></footer>);
}
