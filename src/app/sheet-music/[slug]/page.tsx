import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ScoreDetailPage from "../../components/ScoreDetailPage";
import { getSongBySlug, sheetMusic, visibleArrangements } from "@/lib/sheet-music";

export function generateStaticParams() { return sheetMusic.filter(({ slug }) => { const song = getSongBySlug(slug); return song && visibleArrangements("ja", song).length; }).map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song || !visibleArrangements("ja", song).length) return {};
  return {
    title: `${song.title.ja} 楽譜 | ARA PIANO`,
    description: `${song.artist.ja}「${song.title.ja}」のピアノアレンジ楽譜。`,
    alternates: { canonical: `/sheet-music/${song.slug}`, languages: { ja: `/sheet-music/${song.slug}`, en: `/en/sheet-music/${song.slug}` } },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const song = getSongBySlug((await params).slug);
  if (!song || !visibleArrangements("ja", song).length) notFound();
  return <ScoreDetailPage locale="ja" song={song} />;
}
