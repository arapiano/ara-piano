import type { Metadata } from "next";
import SheetMusicPage from "../components/SheetMusicPage";

export const metadata: Metadata = {
  title: "楽譜を探す | ARA PIANO Sheet Music Library",
  description: "曲名、アーティスト名、難易度、鍵盤数からARA PIANOのピアノアレンジ楽譜を検索できます。",
  alternates: { canonical: "/sheet-music", languages: { ja: "/sheet-music", en: "/en/sheet-music" } },
};

export default function Page() { return <SheetMusicPage locale="ja" />; }
