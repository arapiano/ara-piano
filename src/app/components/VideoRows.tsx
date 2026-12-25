"use client";

import Link from "next/link";
import Image from "next/image";
import {useEffect,useRef,useState} from "react";
import type {HomeCard} from "@/lib/home-videos";
import type {Locale} from "@/lib/sheet-music";
import "./videos.css";

export default function VideoRow({locale,cards,latest=false}:{locale:Locale;cards:HomeCard[];latest?:boolean}){
  const ja=locale==="ja";
  const id=latest?"latest":"popular";
  const track=useRef<HTMLDivElement>(null);
  const [edges,setEdges]=useState([true,false]);
  useEffect(()=>{
    const el=track.current;
    if(!el)return;
    const update=()=>setEdges([el.scrollLeft<=1,el.scrollWidth-el.clientWidth-el.scrollLeft<=1]);
    const observer=new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll",update);
    return ()=>{observer.disconnect();el.removeEventListener("scroll",update)};
  },[]);
  function move(direction:number){
    const el=track.current;
    if(!el||el.children.length<2)return;
    const step=el.children[1].getBoundingClientRect().left-el.children[0].getBoundingClientRect().left;
    el.scrollBy({left:direction*step*Math.max(1,Math.round(el.clientWidth/step))});
  }
  if(!cards.length)return null;
  return <section className="video-row" aria-labelledby={id+"-title"}>
    <div className="video-heading">
      <h2 id={id+"-title"}>{ja?(latest?"新着動画":"人気動画"):(latest?"Latest Videos":"Popular Videos")}</h2>
      {latest&&<a href="https://www.youtube.com/@arapiano/videos" target="_blank" rel="noopener noreferrer">{ja?"すべての動画を見る":"View All Videos"} <span aria-hidden>↗</span></a>}
      <div className="video-actions">
        {[-1,1].map((direction,i)=><button key={direction} type="button" aria-controls={id}
          aria-label={ja?(i?"次の動画":"前の動画"):(i?"Next videos":"Previous videos")}
          disabled={edges[i]} onClick={()=>move(direction)}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d={i?"m7 4 6 6-6 6":"m13 4-6 6 6 6"}/></svg>
        </button>)}
      </div>
    </div>
    <div className="video-track" id={id} ref={track}>
      {cards.map(card=><Link key={card.id} href={card.href} prefetch={false}>
        <div><Image unoptimized width={480} height={360} src={"https://i.ytimg.com/vi/"+card.id+"/hqdefault.jpg"} alt="" /></div>
        <span>{card.title}</span>{card.level&&<small>{card.level}</small>}
      </Link>)}
    </div>
  </section>;
}
