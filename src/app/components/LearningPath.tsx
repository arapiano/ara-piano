"use client";

import {measure} from "@/lib/analytics";
import Image from "next/image";
import {useEffect,useState} from "react";
import type {Locale,Listing} from "@/lib/sheet-music";
import {label} from "@/lib/categories";

type Piece={id:string;song:string;identity:string;title:string;artist:string;video:string;stars:number;keys:number|null;tags:string[];links:Listing[]};
const genres=["classical","jpop","ghibli","anime"] as const;
type Genre=typeof genres[number];
const key="ara.learning.v1";
const steps=[
  ["まずは聴いてみよう","Listen first","曲を聴いて、最初の短いフレーズを口ずさんでみましょう。どこでひと息つくか決めると、練習の区切りになります。","Listen and hum the opening phrase. Where would you take a breath? Use that point to mark the end of your first practice section."],
  ["右手でメロディーを弾く","Try the right hand","動画をゆっくり再生し、最初のフレーズを右手だけで弾いてみましょう。迷ったら動画を止めて、次の鍵盤を確かめます。","Slow the video down and play just the right hand for that phrase. Pause whenever you need to find the next key."],
  ["左手の動きを覚える","Learn the left hand","同じところを左手だけで練習しましょう。音が変わるタイミングを意識しながら、ゆっくり拍を数えてみてください。","Play the same phrase with your left hand alone. Count slowly and listen for the beats where the notes change."],
  ["両手を合わせる","Put both hands together","弾き慣れた手にもう片方を重ねます。両手が同時に動くところを目印に、止まらずに弾ける速さで試しましょう。","Start with the more familiar hand and add the other. Notice where both hands play together. Choose a tempo that lets you keep going."],
  ["一曲をつなげて弾く","Play the whole piece","残りのフレーズも片手ずつ練習し、両手でつなげましょう。つなぎ目を何度か繰り返してから、自分のテンポで最後まで弾いてみましょう。","Repeat the hands-separate practice for each phrase, then join them with both hands. Practice the transitions and play through at your own tempo."],
];
type Progress={level:number;genre:Genre;steps:Record<string,number>};
const initial:Progress={level:0,genre:"classical",steps:{}};
function read():Progress{
  const saved=JSON.parse(localStorage.getItem(key)||"null");
  if(!saved || ![0,1,2].includes(saved.level)||!genres.includes(saved.genre)||!saved.steps)return initial;
  return {...saved,steps:Object.fromEntries(Object.entries(saved.steps).filter(([,n])=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=steps.length))};
}
function recommend(pieces:Piece[],state:Progress,current?:Piece,skip?:Piece){
  const target=current? Math.min(6,current.stars+1):[1,3,4][state.level];
  const seen=new Set<string>();
  const block=(p:Piece)=>[p.song,p.identity,p.video].forEach(k=>seen.add(k));
  pieces.filter(p=>state.steps[p.id]===steps.length || p.id===current?.id || p.id===skip?.id).forEach(block);
  const distance=(p:Piece)=>Math.abs(p.stars-target)*10+(p.stars>target?3:0)-(p.tags.includes("first")?1:0);
  const ranked=pieces.filter(p=>p.tags.includes(state.genre)&&
    (current?p.stars>=current.stars&&p.stars<=target:p.stars>=Math.max(1,target-1)&&p.stars<=target+1))
    .sort((a,b)=>distance(a)-distance(b))
    .filter(p=>{
      if([p.song,p.identity,p.video].some(k=>seen.has(k)))return false;
      block(p);return true;
    });
  const shown=new Set<string>();
  const distinct:Piece[]=[],alternates:Piece[]=[];
  for(const p of ranked){
    if(shown.has(p.title)) alternates.push(p);
    else distinct.push(p);
    shown.add(p.title);
  }
  return distinct.concat(alternates).slice(0,3);
}

export default function LearningPath({pieces,locale}:{pieces:Piece[];locale:Locale}){
  const ja=locale==="ja",base=ja?"":"/en";
  const t=(a:string,b:string)=>ja?a:b;
  const [progress,setProgress]=useState(initial);
  const [route,setRoute]=useState("");
  const [blocked,setBlocked]=useState(false);
  useEffect(()=>{
    function sync(){
      try{setProgress(read())}catch{setBlocked(true)}
      setRoute(location.hash.slice(1)||"start");
    }
    function navigate(){
      setRoute(location.hash.slice(1)||"start");
      document.getElementById("path-title")?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:"instant"});
    }
    sync();
    window.addEventListener("hashchange",navigate);
    window.addEventListener("storage",sync);
    return ()=>{window.removeEventListener("hashchange",navigate);window.removeEventListener("storage",sync)};
  },[]);
  function save(next:Progress){
    setProgress(next);
    try{localStorage.setItem(key,JSON.stringify(next))}catch{setBlocked(true)}
  }
  function go(to:string){window.location.assign("#"+to)}
  const levels=[
    t("ピアノは初めて","I’m new to piano"),
    t("片手でメロディーが弾ける","I can play a melody with one hand"),
    t("両手で簡単な曲が弾ける","I can play simple pieces with both hands")
  ];
  const {level,genre}=progress;
  const active=pieces.find(p=>route==="piece/"+p.id);
  const index=active?progress.steps[active.id]??0:0;
  const done=index===steps.length;
  const saved=Object.keys(progress.steps).reverse().map(id=>pieces.find(p=>p.id===id)).filter((p):p is Piece=>!!p);
  const picks=recommend(pieces,progress,active,pieces.find(p=>route==="choices/"+p.id));
  const update=(p:Piece,n:number)=>{
    const history={...progress.steps};
    delete history[p.id];
    save({...progress,steps:{...history,[p.id]:n}});
  };
  function start(p:Piece){
    const n=progress.steps[p.id];
    measure(n==null?"learning_path_start":n===steps.length?"learning_path_review":"learning_path_resume",{difficulty:"★"+p.stars});
    update(p,progress.steps[p.id]??0);
    go("piece/"+p.id);
  }
  function cards(){
    return <>
      <div className="lp-cards">{picks.map(p=><button key={p.id} onClick={()=>start(p)}>
        <Image alt="" width={320} height={180} unoptimized src={"https://i.ytimg.com/vi/"+p.video+"/mqdefault.jpg"}/>
        <span>★{p.stars}　{p.keys&&p.keys+t("鍵"," keys")}</span>
        <strong>{p.title}</strong><small>{p.artist}</small>
        <u>{progress.steps[p.id]!=null?t("練習を再開","Resume"):t("この曲を練習する","Practice this piece")} →</u>
      </button>)}</div>
      {!picks.length&&<p>{t("この条件で次にご案内できる曲はありません。ジャンルや経験を変えてみましょう。","No more matches. Try another genre or experience level.")}</p>}
      <div className="lp-links"><a href="#genre">{t("ジャンルを変更","Change genre")}</a><a href="#start">{t("経験を選び直す","Change level")}</a><a href={base+"/repertoire-finder"}>Repertoire Finder ↗</a></div>
    </>;
  }
  const header=(title:string)=><><p className="library-eyebrow">Learning Path · {t("無料ベータ版","Free beta")}</p><h1 id="path-title" tabIndex={-1}>{title}</h1></>;
  if(!route)return <div className="lp" aria-busy="true"/>;
  return <div className="lp">
    {blocked&&<p role="alert">{t("このブラウザでは進捗を保存できません。","Progress cannot be saved in this browser.")}</p>}
    {active?<section>
      <a href={"#choices/"+active.id}>← {t("曲を変更","Change piece")}</a>
      {header(active.title)}
      <p>{active.artist}　★{active.stars}</p>
      <div className="lp-lesson">
        <div>
          <iframe key={active.video} src={"https://www.youtube-nocookie.com/embed/"+active.video} title={active.title} allowFullScreen/>
          <div className="lp-links">
            <a href={"https://www.youtube.com/watch?v="+active.video} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
            {active.links.map(l=><a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.service} ↗</a>)}
          </div>
        </div>
        <div className="lp-task">
          <div aria-live="polite">
            <small>{done?t("練習完了","Complete"):"STEP "+(index+1)+" / "+steps.length}</small>
            <progress value={index} max={steps.length} aria-label={t("完了したステップ","Completed steps")}/>
            <h2>{done?t("一曲、弾けましたね！","You’ve played the whole piece!"):steps[index][ja?0:1]}</h2>
            <p>{done?t("ときどき弾き直して、自分のレパートリーにしましょう。","Play it again from time to time to keep it in your repertoire."):steps[index][ja?2:3]}</p>
          </div>
          {!done&&<button className="lp-primary" onClick={()=>{
            measure("learning_path_step",{step_number:index+1,difficulty:"★"+active.stars});
            if(index+1===steps.length) measure("learning_path_complete",{difficulty:"★"+active.stars});
            update(active,index+1);
          }}>{index===steps.length-1?t("この曲を修了する","Finish this piece"):t("できたら次へ","Complete step")} →</button>}
          <div className="lp-links">
            {index>0&&<button onClick={()=>update(active,index-1)}>{done?t("最後の練習に戻る","Review last step"):t("前のステップ","Previous step")}</button>}
            <a href="#start">{done?t("練習履歴","Practice history"):t("中断する","Pause practice")}</a>
            <a href={base+"/guide"} target="_blank" rel="noopener noreferrer">Practice Guide ↗</a>
          </div>
        </div>
      </div>
      {done&&<section className="lp-next"><h2>{t("次の一曲","Your next piece")}</h2>{cards()}</section>}
    </section>:route.startsWith("choices")?<section>
      <a href="#genre">← {t("戻る","Back")}</a>
      {header(t("練習する曲を選びましょう","Choose a piece to practice"))}
      <p>{levels[level]}　/　{label(genre,locale)}</p>
      {level===0&&picks.length>0&&<p>{t("★1〜2の曲から、まずは最初のひとフレーズを目標にしましょう。","Start with just the opening phrase of a ★1 or ★2 piece.")}</p>}
      {cards()}
    </section>:route==="genre"?<section>
      <a href="#start">← {t("戻る","Back")}</a>
      {header(t("好きな音楽は？","What do you enjoy listening to?"))}
      <div className="lp-genres">{genres.map(g=><button key={g} onClick={()=>{measure("learning_path_genre",{category_id:g});save({...progress,genre:g});go("choices")}}>
        <Image width={640} height={360} src={"/categories/"+g+".webp"} alt="" unoptimized/>
        {label(g,locale)} <span>→</span>
      </button>)}</div>
    </section>:<>
      <section className="lp-welcome">
        <Image src="/categories/first.webp" width={800} height={450} alt="" unoptimized priority/>
        <div>{header(t("ピアノのご経験は？","How much have you played?"))}
          <p>{t("あなたに合った一曲を、5つのステップで練習しましょう。","Find a piece that fits your level and practice it in five steps.")}</p>
          {levels.map((l,i)=><button key={l} onClick={()=>{measure("learning_path_level",{difficulty:["new","one_hand","both_hands"][i]});save({...progress,level:i});go("genre")}}>{l}<span>→</span></button>)}
        </div>
      </section>
      {saved.length>0&&<section className="lp-history"><h2>{t("練習履歴","Practice history")}</h2>{saved.map(p=><button key={p.id} onClick={()=>start(p)}>{p.title}　★{p.stars}<span>{progress.steps[p.id]===steps.length?t("修了","Complete"):t("再開","Resume")+" · "+progress.steps[p.id]+"/5"} →</span></button>)}</section>}
    </>}
    <p className="lp-note">{blocked?t("このタブを閉じると進捗は失われます。","Progress lasts only while this tab is open."):t("進捗はこの端末のブラウザに保存されます。","Progress is saved in this browser on this device.")}</p>
  </div>;
}
