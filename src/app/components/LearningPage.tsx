import {visibleSongs,visibleArrangements,visibleListings,type Locale} from "@/lib/sheet-music";
import {tagsFor} from "@/lib/category-tags";
import {normalize} from "@/lib/repertoire";
import LibraryHeader from "./LibraryHeader";
import LearningPath from "./LearningPath";
import "./learning.css";

// Display translations for classical entries whose English fields still repeat the Japanese.
const english:Record<string,[string,string]>={
  "3azYjR0Moa4":["Air on the G String","J. S. Bach"],
  uK6UMBGv3tw:["Ave Maria","Giulio Caccini"],
  "ka0rESh7-uI":["Ave Maria","Franz Schubert"],
  "HjaxOXWQpQQ":["Polovtsian Dances","Alexander Borodin"],
  "_kyxPq-CMBo":["Passacaglia","Handel / Halvorsen"],
  rjxtZYHZTm0:["Canon in D","Johann Pachelbel"],
  cSXUJkXcEqM:["Canon in D","Johann Pachelbel"],
  VF39zc6MDHY:["Boléro","Maurice Ravel"],
  ree21pWFrIY:["Salut d’amour","Edward Elgar"],
  "GxVgZFbpi3Y":["Waltz of the Flowers","P. I. Tchaikovsky"],
  YAcmAmzkHhk:["Symphony No. 7, I","Ludwig van Beethoven"],
  "4ucVjJ0R1ak":["Spring from The Four Seasons","Antonio Vivaldi"],
  X2bCBW9yIoo:["Jesu, Joy of Man’s Desiring","J. S. Bach"],
  "0fKfLssjjyY":["Jupiter from The Planets","Gustav Holst"],
  "3ogBO1_YThw":["Prelude from Cello Suite No. 1","J. S. Bach"],
};

export default function LearningPage({locale}:{locale:Locale}){
  const pieces=visibleSongs(locale).flatMap(song=>visibleArrangements(locale,song).flatMap(a=>{
    const tags=tagsFor(a.id);
    if(!a.youtubeId || !a.stars || a.stars>6 || a.arrangement!=="solo" ||
      !tags.some(g=>["classical","jpop","anime","ghibli"].includes(g))) return [];
    const translated=locale==="en" ? english[a.youtubeId] : undefined;
    const artist=translated?.[1] || song.artist[locale] || song.artist.ja;
    return [{
      id:a.id, song:song.id, identity:normalize(song.title.ja)+"/"+normalize(song.artist.ja),
      title:translated?.[0] || song.title[locale] || song.title.ja,
      artist:/^(未確認|unconfirmed)$/i.test(artist)?"":artist,
      stars:a.stars, keys:a.keys, video:a.youtubeId, tags, links:visibleListings(locale,a)
    }];
  }));
  return <main className="library-page" lang={locale}>
    <LibraryHeader locale={locale} alternatePath={locale==="ja"?"/en/learning-path":"/learning-path"}/>
    <LearningPath pieces={pieces} locale={locale}/>
  </main>;
}
