import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ScoreDetailPage from "../../../components/ScoreDetailPage";
import { getSheetMusic, sheetMusic } from "@/lib/sheet-music";

export function generateStaticParams() { return sheetMusic.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const score = getSheetMusic(slug);
  if (!score) return {};
  return {
    title: `${score.title.en || score.title.ja} Sheet Music | ARA PIANO`,
    description: `${score.title.en || score.title.ja} piano arrangement by ARA PIANO.${score.features.en ? ` ${score.features.en}` : ""}`,
    alternates: { canonical: `/en/sheet-music/${slug}`, languages: { ja: `/sheet-music/${slug}`, en: `/en/sheet-music/${slug}` } },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const score = getSheetMusic((await params).slug);
  if (!score) notFound();
  return <ScoreDetailPage locale="en" score={score} />;
}
