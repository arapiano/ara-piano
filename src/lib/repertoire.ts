import type { Difficulty, Listing } from "./sheet-music";

export type Direction = -1 | 0 | 1;
export type Piece = {
  songId: string; id: string; title: string; artist: string; search: string;
  version: string; level: string; difficulty: Difficulty | null; stars: number | null;
  genre: string | null; occasions: string[]; youtubeId?: string; listings: Listing[];
  // Optional descriptors for future curated or score-derived data.
  categories?: string[]; keys?: number | null; leftHand?: string; octaves?: boolean; rhythm?: string;
  seconds?: number; mood?: string; techniques?: string[];
};

export function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c =>
    String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[^\p{L}\p{N}]/gu, "");
}

function band(p: Piece) {
  if (p.stars) return p.stars <= 3 ? 1 : p.stars <= 7 ? 2 : 3;
  if (!p.difficulty) return null;
  return p.difficulty === "beginner" ? 1 : p.difficulty === "advanced" ? 3 : 2;
}

export function rankPieces(pieces: Piece[], source: Piece, direction: Direction, genre: string, seen: Set<string>) {
  const base = band(source);
  const preferred = genre || source.genre;
  const ranked = pieces.flatMap(piece => {
    const level = band(piece);
    if (piece.songId === source.songId || seen.has(piece.songId) || level === null || base === null) return [];
    const precise = !!(source.stars && piece.stars);
    // A known rating must be within two stars of the other piece's possible range.
    if (!precise && (source.stars || piece.stars)) {
      const known = source.stars || piece.stars!;
      const other = source.stars ? level : base;
      const [low, high] = [[1,3], [4,7], [8,10]][other - 1];
      if (known < low - 2 || known > high + 2) return [];
    }
    const delta = precise ? piece.stars! - source.stars! : level - base;
    // Never reverse the requested direction, even with a very sparse catalog.
    if (Math.sign(delta) !== direction || Math.abs(delta) > (precise ? 2 : 1)) return [];
    const genreMatch = !!preferred && piece.genre === preferred;
    const occasion = source.occasions.find(value => piece.occasions.includes(value));
    const distance = Math.abs(delta - direction);
    const available = 40 + (preferred ? 25 : 0) + (source.occasions.length ? 5 : 0);
    const score = (40 - distance * 10 + (genreMatch ? 25 : 0) + (occasion ? 5 : 0)) / available;
    const affinity = source.categories?.filter(tag=>piece.categories?.includes(tag)).length ?? 0;
    return [{ piece, affinity, score, precise, delta, genreMatch, occasion, relaxed: !!genre && !genreMatch }];
  });
  ranked.sort((a,b) => Number(a.relaxed) - Number(b.relaxed) || b.score - a.score ||
    Number(b.precise) - Number(a.precise) || b.affinity - a.affinity || a.piece.id.localeCompare(b.piece.id));
  const unique = new Set<string>();
  return ranked.filter(({piece}) => {
    if (unique.has(piece.songId)) return false;
    unique.add(piece.songId);
    return true;
  });
}

export type PickResult = ReturnType<typeof rankPieces>[number];
