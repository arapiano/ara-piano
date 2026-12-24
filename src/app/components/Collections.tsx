"use client";
import Image from "next/image";
import Link from "next/link";
import {useSyncExternalStore} from "react";
import {featured,groups,label,pathFor,total,type Category} from "@/lib/categories";
import type {Locale} from "@/lib/sheet-music";

function month(){ return new Date().getMonth()+1; }
function subscribe(update:()=>void){
  window.addEventListener("pageshow",update);
  document.addEventListener("visibilitychange",update);
  return ()=>{window.removeEventListener("pageshow",update); document.removeEventListener("visibilitychange",update)};
}
function Cards({ids,locale,source}:{ids:Category[];locale:Locale;source:string}){
  return <div className="collection-grid">{ids.filter(id=>total(id,locale)).map(id=>{
    const n=total(id,locale);
    return <Link key={id} className="collection-card" prefetch={false} href={pathFor(locale,id)+"?from="+source} data-category={id} data-source={source}>
      <div><Image width={640} height={360} unoptimized src={"/categories/"+id+".webp"} alt="" /></div>
      <span>{label(id,locale)}</span><small>{locale==="ja"?n+"曲":n+(n===1?" song":" songs")}</small>
    </Link>;
  })}</div>;
}
export default function Collections({locale,all=false}:{locale:Locale;all?:boolean}){
  const ja=locale==="ja";
  const current=useSyncExternalStore(subscribe,month,()=>0);
  if(all)return <>{groups.map(([jp,en,ids])=><section key={en} className="collection-group">
    <h2>{ja?jp:en}</h2><Cards ids={ids} locale={locale} source="categories"/>
  </section>)}</>;
  return <section className="collections" id="categories">
    <div className="collection-heading">
      <div><p className="eyebrow">{ja?"Browse by Category":"Sheet Music"}</p>
        <h2>{ja?"カテゴリから探す":"Browse by Category"}</h2></div>
      <Link href={pathFor(locale)} prefetch={false}>{ja?"すべてのカテゴリを見る":"All categories"} <span aria-hidden="true">→</span></Link>
    </div>
    {current?<Cards ids={featured(current,locale)} locale={locale} source="home"/>:<div className="collection-grid" aria-hidden>{Array.from({length:8},(_,i)=><div className="collection-card" key={i}><div/><span> </span></div>)}</div>}
  </section>;
}
