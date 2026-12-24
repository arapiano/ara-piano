import counts from "@/data/category-counts.json";
import type { Locale } from "./sheet-music";

export const names = {
  spring: ["春に弾きたい曲","Spring"], summer: ["夏に弾きたい曲","Summer"],
  autumn: ["秋に弾きたい曲","Autumn"], winter: ["冬に弾きたい曲","Winter"],
  christmas: ["クリスマス","Christmas"], graduation: ["卒業・旅立ち","Graduation"],
  first: ["初心者におすすめ","First pieces"], practice: ["基礎練習","Practice studies"],
  recital: ["発表会におすすめ","Recital picks"],
  beginner: ["初級","Beginner"], intermediate: ["中級","Intermediate"], advanced: ["上級","Advanced"],
  ghibli: ["ジブリ","Studio Ghibli"], disney: ["ディズニー","Disney"], classical: ["クラシック","Classical"],
  jpop: ["J-POP","J-Pop"], western:["洋楽","Western music"], jazz:["ジャズ","Jazz"],
  film: ["映画・ドラマ音楽","Film & TV"], anime: ["アニメ","Anime"],
  keys61: ["61鍵対応","61 keys"], keys88: ["88鍵対応","88 keys"]
} satisfies Record<keyof typeof counts,string[]>;
export type Category = keyof typeof names;
export const categories = Object.keys(names) as Category[];
export const label = (id:Category, locale:Locale) => names[id][locale==="ja"?0:1];
export const total = (id:Category, locale:Locale) => counts[id][locale];
export const pathFor = (locale:Locale,id?:Category) => (locale==="ja"?"":"/en")+"/categories"+(id?"/"+id:"");
export const groups: [string,string,Category[]][] = [
  ["季節・イベント","Seasons & occasions",["spring","summer","autumn","winter","christmas","graduation"]],
  ["ジャンル・作品","Genres & stories",["ghibli","disney","anime","film","classical","jazz","jpop","western"]],
  ["難易度・演奏目的","Levels & goals",["first","practice","recital","beginner","intermediate","advanced"]],
  ["鍵盤数","Keyboard size",["keys61","keys88"]]
];
// Last month of each period, followed by two picks and optional market fallback.
const calendar: [number, Category[]][] = [
  [2, ["winter", "graduation", "jazz"]],
  [4, ["graduation", "spring", "anime"]],
  [8, ["summer", "film"]],
  [10, ["autumn", "jazz"]],
  [12, ["christmas", "winter"]],
];
const permanent: Record<Locale, Category[]> = {
  ja: ["first", "keys61", "ghibli", "disney", "jpop", "classical"],
  en: ["first", "keys61", "ghibli", "jpop", "classical", "disney"],
};
export function featured(month: number, locale: Locale) {
  const picks = calendar.find(([end]) => month <= end)?.[1] ?? [];
  const seasonal = picks.filter(id => total(id, locale) > 0).slice(0, 2);
  return [...seasonal, ...permanent[locale]].filter(id => total(id, locale) > 0);
}
