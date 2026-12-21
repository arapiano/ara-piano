import type { Metadata } from "next";
import SheetMusicPage from "../../components/SheetMusicPage";

export const metadata: Metadata = {
  title: "Find Sheet Music | ARA PIANO Sheet Music Library",
  description: "Search ARA PIANO arrangements by title, artist, difficulty, and keyboard size.",
  alternates: { canonical: "/en/sheet-music", languages: { ja: "/sheet-music", en: "/en/sheet-music" } },
};

export default function Page() { return <SheetMusicPage locale="en" />; }
