import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ScoreDetailPage from "../../components/ScoreDetailPage";
import { getSheetMusic, sheetMusic } from "@/lib/sheet-music";

export function generateStaticParams() { return sheetMusic.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const score = getSheetMusic(slug);
  if (!score) return {};
  return {
    title: `${score.title.ja} 楽譜 | ARA PIANO`,
    description: `${score.artist.ja}「${score.title.ja}」のピアノアレンジ楽譜。${score.features.ja}`,
    alternates: { canonical: `/sheet-music/${slug}`, languages: { ja: `/sheet-music/${slug}`, en: `/en/sheet-music/${slug}` } },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const score = getSheetMusic((await params).slug);
  if (!score) notFound();
  return <ScoreDetailPage locale="ja" score={score} />;
}
