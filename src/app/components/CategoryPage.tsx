import Link from "next/link";
import {notFound} from "next/navigation";
import {categories,label,total,pathFor,type Category} from "@/lib/categories";
import {tagsFor} from "@/lib/category-tags";
import {visibleSongs,visibleArrangements,type Locale} from "@/lib/sheet-music";
import Collections from "./Collections";
import LibraryHeader from "./LibraryHeader";
import SheetMusicLibrary from "./SheetMusicLibrary";

export function available(locale:Locale){return categories.filter(id=>total(id,locale)>0)}
function resolve(locale:Locale,slug?:string){
  if(!slug)return;
  const id=available(locale).find(k=>k===slug);
  if(!id)notFound();
  return id;
}
function heading(locale:Locale,id?:Category){
  return id?label(id,locale):locale==="ja"?"カテゴリから探す":"Browse by Category";
}
export function metadataFor(locale:Locale,slug?:string){
  const id=resolve(locale,slug), title=heading(locale,id);
  return {title:title+" | ARA PIANO",description:locale==="ja"?title+"。ピアノ楽譜と演奏動画を難易度や曲名から探せます。":"Browse "+title+" piano scores and performances by title or level.",
    alternates:{canonical:pathFor(locale,id),languages:{ja:pathFor("ja",id),...(!id||total(id,"en")?{en:pathFor("en",id)}:{})}}};
}
export default function CategoryPage({locale,slug}:{locale:Locale;slug?:string}){
  const ja=locale==="ja",other=ja?"en":"ja",id=resolve(locale,slug);
  const songs=id?visibleSongs(locale).map(song=>({...song,arrangements:visibleArrangements(locale,song).filter(a=>tagsFor(a.id).includes(id))})).filter(s=>s.arrangements.length):[];
  return <main className="library-page collections-page" lang={locale}>
    <LibraryHeader locale={locale} alternatePath={pathFor(other,id&&total(id,other)?id:undefined)}/>
    <div className="collections">
      <Link className="collection-back" href={id?pathFor(locale):(ja?"":"/en")+"/sheet-music"}>← {id?(ja?"すべてのカテゴリ":"All categories"):"Sheet Music Library"}</Link>
      <h1>{heading(locale,id)}</h1>
      {id?<SheetMusicLibrary key={id} locale={locale} songs={songs} collection/>:<Collections locale={locale} all/>}
    </div>
  </main>;
}
