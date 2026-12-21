import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ScoreDetailPage from "../../../components/ScoreDetailPage";
import { getSongBySlug, sheetMusic, visibleArrangements } from "@/lib/sheet-music";

export function generateStaticParams() {
  return sheetMusic.filter(({ slug }) => {
    const song = getSongBySlug(slug);
    return song && visibleArrangements("en", song).length;
  }).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song || !visibleArrangements("en", song).length) return {};
  return {
    title: `${song.title.en || song.title.ja} Sheet Music | ARA PIANO`,
    description: `${song.title.en || song.title.ja} piano arrangement by ARA PIANO.`,
    alternates: { canonical: `/en/sheet-music/${song.slug}`, languages: { ja: `/sheet-music/${song.slug}`, en: `/en/sheet-music/${song.slug}` } },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const song = getSongBySlug((await params).slug);
  if (!song || !visibleArrangements("en", song).length) notFound();
  return <ScoreDetailPage locale="en" song={song} />;
}
