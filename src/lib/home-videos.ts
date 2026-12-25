import snapshot from "@/data/home-videos.json";
import {difficultyText, songLibrary, visibleArrangements, type Locale} from "./sheet-music";

// Card translations for catalog entries whose English field still repeats Japanese.
const englishTitles: Record<string,string> = {
  "song-youtube-519433925ec0": "Detective Conan Main Theme",
  "song-youtube-6ba1822e4ccf": "Chasing Kou",
  "song-youtube-312696ba7669": "Santa Claus Is Coming to Town",
  "song-youtube-1fd5758104ad": "Sparkle",
  "song-youtube-ea5504868cd8": "Pachelbel’s Canon",
  "song-youtube-637c2a9d32fb": "It’s a Small World",
  "song-youtube-ef688aab5445": "Jounetsu Tairiku",
  "song-youtube-25702f6d5b59": "Merry-Go-Round of Life",
  "song-youtube-1f688a21eeb6": "Senbonzakura",
  "song-youtube-6e545919a9ed": "Over the Rainbow",
};

type Video = (typeof snapshot.videos)[number];
export type HomeCard = { id:string; title:string; href:string; level:string };

export function homeVideos(locale:Locale, videos:Video[]=snapshot.videos) {
  const stats = new Map(videos.map(v => [v.id, v]));
  const items = songLibrary.flatMap(song => visibleArrangements(locale, song).flatMap(a => {
    const video = a.youtubeId && stats.get(a.youtubeId);
    if (!video) return [];
    const card:HomeCard = {
      id:video.id, title:locale==="en" && song.title.en===song.title.ja ? englishTitles[song.id] || song.title.ja : song.title[locale] || song.title.ja,
      href:(locale==="ja"?"":"/en")+"/sheet-music/"+song.slug+(visibleArrangements(locale,song).length>1?"#"+a.id:""),
      level:a.stars ? "★"+a.stars : difficultyText(a, locale) || ""
    };
    return [{video, card}];
  }));
  function top(compare:(a:Video,b:Video)=>number){
    const seen = new Set<string>();
    return items.slice().sort((a,b)=>compare(a.video,b.video)||a.video.id.localeCompare(b.video.id))
      .filter(({video})=>!seen.has(video.id)&&seen.add(video.id)).slice(0,10).map(x=>x.card);
  }
  return {latest:top((a,b)=>b.publishedAt.localeCompare(a.publishedAt)),popular:top((a,b)=>b.views-a.views)};
}
