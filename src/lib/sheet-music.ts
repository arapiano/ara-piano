import { levelFor } from "@/lib/difficulty.mjs";
import rawSheetMusic from "@/data/sheet-music.json";
import rawSongLibrary from "@/data/song-library.json";

export type Locale = "ja" | "en";
export type LocalizedText = Record<Locale, string>;
export type Difficulty = "beginner" | "early-intermediate" | "intermediate" | "advanced";
export type Arrangement = "solo" | "choral-accompaniment" | "duet";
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

export type Listing = { service: string; url: string };
export type SongArrangement = {
  id: string;
  sourceRecordIds: string[];
  legacySlug: string;
  legacySlugs: string[];
  label: LocalizedText;
  difficulty: Difficulty | null;
  transposition: "down-semitone" | null;
  keys: 61 | 88 | null;
  arrangement: Arrangement | null;
  length: ScoreLength | null;
  genre: string | null;
  occasions: string[];
  features: LocalizedText;
  youtubeId?: string;
  stars: number | null;
  verification?: SheetMusic["verification"];
  publicationStatus: "published" | "review";
  publicationEvidence: "owner-confirmed" | "youtube-description-exact-url" | "unverified-source-record";
  listings: Listing[];
};
export type Song = {
  id: string;
  slug: string;
  legacySlugs: string[];
  title: LocalizedText;
  artist: LocalizedText;
  composer?: LocalizedText;
  titleAliases: string[];
  artistAliases: string[];
  arrangements: SongArrangement[];
};

export const sheetMusic = rawSheetMusic as SheetMusic[];
// Project the public level without rewriting seller metadata or curated labels on disk.
export const songLibrary = (rawSongLibrary as Song[]).map(song => ({
  ...song,
  arrangements: song.arrangements.map(item => {
    if (item.stars == null) return item;
    const difficulty = levelFor(item);
    const label = {
      ja: item.label.ja.replace(/^(初〜中級|初級|中級|上級)(・|$)/, ""),
      en: item.label.en.replace(/^(Early intermediate|Beginner|Intermediate|Advanced)( · |$)/, ""),
    };
    const features = difficulty === "intermediate" ? {
      ja: item.features.ja.replace(/(中上級|初中級)ソロ/g, "中級ソロ"),
      en: item.features.en.replace(/(upper|early)-intermediate solo/g, "intermediate solo"),
    } : item.features;
    return { ...item, difficulty, label, features };
  }),
}));

// Keep market-specific merchandising in one place. The catalog remains shared;
// these lists control availability, filters, and link order for each locale.
export const marketServices: Record<Locale, readonly string[]> = {
  ja: ["Piascore", "mymusic5", "kokomu", "mucome"],
  en: ["mymusic5", "Mapianist"],
};

export function visibleListings(locale: Locale, arrangement: SongArrangement) {
  if (arrangement.publicationStatus !== "published") return [];
  const priority = marketServices[locale];
  return arrangement.listings
    .filter((listing) => priority.includes(listing.service))
    .sort((a, b) => priority.indexOf(a.service) - priority.indexOf(b.service));
}

export function visibleArrangements(locale: Locale, song: Song) {
  return song.arrangements.filter((arrangement) => arrangement.publicationStatus === "published" && visibleListings(locale, arrangement).length > 0);
}

export function visibleSongs(locale: Locale) {
  return songLibrary.filter((song) => visibleArrangements(locale, song).length > 0);
}

export const labels = {
  difficulty: {
    beginner: { ja: "初級", en: "Beginner" },
    "early-intermediate": { ja: "初〜中級", en: "Early intermediate" },
    intermediate: { ja: "中級", en: "Intermediate" },
    advanced: { ja: "中〜上級", en: "Upper intermediate" },
  },
  arrangement: {
    solo: { ja: "ピアノソロ", en: "Piano solo" },
    duet: { ja: "ピアノ連弾", en: "Piano duet" },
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

export function getSongBySlug(slug: string) {
  return songLibrary.find((song) => song.slug === slug || song.legacySlugs.includes(slug));
}

export function getRelatedSongs(song: Song, limit = 3) {
  const genres = new Set(song.arrangements.map((item) => item.genre).filter(Boolean));
  return songLibrary
    .filter((candidate) => candidate.id !== song.id)
    .sort((a, b) => Number(b.arrangements.some((item) => item.genre && genres.has(item.genre))) - Number(a.arrangements.some((item) => item.genre && genres.has(item.genre))))
    .slice(0, limit);
}

export function difficultyText(item: SongArrangement, locale: Locale) {
  if (item.stars && item.difficulty === "advanced") return locale === "ja" ? "上級" : "Advanced";
  return item.difficulty ? labels.difficulty[item.difficulty][locale] : null;
}
