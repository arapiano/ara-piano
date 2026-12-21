import rawSheetMusic from "@/data/sheet-music.json";

export type Locale = "ja" | "en";
export type LocalizedText = Record<Locale, string>;
export type Difficulty = "beginner" | "early-intermediate" | "intermediate" | "advanced";
export type Arrangement = "solo" | "choral-accompaniment";
export type ScoreLength = "full" | "short";

export type SheetMusic = {
  id?: string;
  slug: string;
  title: LocalizedText;
  artist: LocalizedText;
  composer?: LocalizedText;
  difficulty: Difficulty | null;
  keys: 61 | 88 | null;
  arrangement: Arrangement | null;
  length: ScoreLength | null;
  genre: string | null;
  occasions: string[];
  features: LocalizedText;
  youtubeId?: string;
  purchaseLinks: { service: string; url: string }[];
  verification?: { status: "verified" | "needs-review"; fields: string[]; source?: string };
};

export const sheetMusic = rawSheetMusic as SheetMusic[];

export const labels = {
  difficulty: {
    beginner: { ja: "初級", en: "Beginner" },
    "early-intermediate": { ja: "初〜中級", en: "Early intermediate" },
    intermediate: { ja: "中級", en: "Intermediate" },
    advanced: { ja: "中〜上級", en: "Upper intermediate" },
  },
  arrangement: {
    solo: { ja: "ピアノソロ", en: "Piano solo" },
    "choral-accompaniment": { ja: "歌・合唱伴奏", en: "Vocal / choral accompaniment" },
  },
  length: {
    full: { ja: "フルサイズ", en: "Full length" },
    short: { ja: "ショートサイズ", en: "Short version" },
  },
  genre: {
    classical: { ja: "クラシック", en: "Classical" },
    jazz: { ja: "ジャズ", en: "Jazz" },
    film: { ja: "映画音楽", en: "Film music" },
    jpop: { ja: "J-POP", en: "J-pop" },
    "japanese-standard": { ja: "日本の名曲", en: "Japanese standard" },
    anime: { ja: "アニメ・ジブリ", en: "Anime / Ghibli" },
  } as Record<string, LocalizedText>,
  occasion: {
    winter: { ja: "冬", en: "Winter" },
    christmas: { ja: "クリスマス", en: "Christmas" },
    school: { ja: "学校行事", en: "School events" },
    summer: { ja: "夏", en: "Summer" },
  } as Record<string, LocalizedText>,
};

export function getSheetMusic(slug: string) {
  return sheetMusic.find((score) => score.slug === slug);
}

export function getRelatedSheetMusic(score: SheetMusic, limit = 3) {
  return sheetMusic
    .filter((candidate) => candidate.slug !== score.slug)
    .sort((a, b) => Number(b.genre === score.genre) - Number(a.genre === score.genre))
    .slice(0, limit);
}
