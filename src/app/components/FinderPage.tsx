import {tagsFor} from "@/lib/category-tags";
import { labels, songLibrary, visibleArrangements, visibleListings, visibleSongs, type Locale } from "@/lib/sheet-music";
import { normalize, type Piece } from "@/lib/repertoire";
import LibraryHeader from "./LibraryHeader";
import Finder from "./Finder";
import "./finder.css";

export default function FinderPage({ locale }: { locale: Locale }) {
  const ja = locale === "ja";
  // Some versions have separate legacy song IDs. Keep the same identity across markets.
  const identities = new Map<string,string>();
  const ids = new Map<string,string>();
  for (const song of songLibrary) {
    const artist = normalize(song.artist.ja).replace(/^じょんれのん小野洋子$/, "johnlennonyokoono");
    const title = normalize(song.title.ja);
    const key = title && artist && artist !== "未確認" ? title + "/" + artist : song.id;
    if (!identities.has(key)) identities.set(key,song.id);
    ids.set(song.id, identities.get(key)!);
  }
  const pieces: Piece[] = visibleSongs(locale).flatMap(song => visibleArrangements(locale, song).map(a => {
    const artist = song.artist[locale] || song.artist.ja;
    return {
      songId: ids.get(song.id)!, id: a.id, title: song.title[locale] || song.title.ja,
      artist: /^(未確認|unconfirmed)$/i.test(artist) ? "" : artist,
      search: normalize([...Object.values(song.title), ...song.titleAliases, ...Object.values(song.artist),
        ...song.artistAliases, ...Object.values(song.composer ?? {})].join(" ")),
      version: a.label[locale] || (!a.stars && a.difficulty ? labels.difficulty[a.difficulty][locale] : ""),
      level: a.stars ? "★" + a.stars : a.difficulty ? labels.difficulty[a.difficulty][locale] : "",
      difficulty: a.difficulty, stars: a.stars, keys: a.keys, genre: a.genre,
      categories: tagsFor(a.id).filter(t=>!["beginner","intermediate","advanced","keys61","keys88"].includes(t)), occasions: a.occasions, youtubeId: a.youtubeId, listings: visibleListings(locale, a),
    };
  }));
  const names = Object.fromEntries(Object.entries({...labels.genre, ...labels.occasion}).map(([key, value]) => [key,value[locale]]));
  return <main className="library-page" lang={locale}>
    <LibraryHeader locale={locale} alternatePath={ja ? "/en/repertoire-finder" : "/repertoire-finder"} />
    <div className="finder">
      <p className="library-eyebrow">Repertoire Finder</p>
      <h1>{ja ? "次の一曲を見つける" : "Find Your Next Piece."}</h1>
      <Finder pieces={pieces} names={names} locale={locale} />
    </div>
  </main>;
}
