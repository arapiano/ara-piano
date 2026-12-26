import Image from "next/image";
import Link from "next/link";
import type {Locale} from "@/lib/sheet-music";
import LibraryHeader from "./LibraryHeader";
import SiteFooter from "./SiteFooter";
import "./guide.css";

const chapters = [
  ["video","動画の見方","Follow the video"],
  ["speed","再生速度の変え方","Slow down playback"],
  ["practice","おすすめの練習方法","Practice in short sections"],
  ["level","難易度について","Find your level"],
  ["keys","61鍵と88鍵の違い","61 or 88 keys?"],
  ["scores","楽譜の探し方・購入方法","Find and buy sheet music"],
  ["finder","次の一曲の見つけ方","Use Repertoire Finder"],
  ["faq","よくある質問","Frequently asked questions"],
] as const;

const steps = {
  ja:[
    ["片手ずつ弾く","まずはメロディーだけ。次に、左手の音が変わるところで動画を止めて、指の位置を確かめます。"],
    ["両手を合わせる","両手で同時に音を出すところを目印に、短い区間をゆっくりつなげます。"],
    ["少しずつ速くする","止まらずに弾けたら、少しだけテンポを上げます。難しいところは元の速さに戻って大丈夫です。"],
  ],
  en:[
    ["One hand at a time","Start with the melody. Then pause each time the left hand changes notes and check where your fingers land."],
    ["Put both hands together","Notice where both hands play at the same time. Use those moments as landmarks and join up a short phrase slowly."],
    ["Build up speed","Once you can play the phrase without stopping, raise the tempo a little. Slow down again whenever you need to."],
  ],
};
const questions = {
  ja:[
    ["楽譜が読めなくても練習できますか？","はい。まずは動画を止めながら、最初の数音をまねしてみましょう。黒鍵が2つ並ぶところと3つ並ぶところを目印にすると、同じ音を探しやすくなります。"],
    ["両手で弾くと途中で止まってしまいます。","止まるところの少し前から、左右の手が同時に動くところまでを取り出してみましょう。片手で弾きながら、もう片方は膝でリズムを取る方法もあります。"],
    ["動画と同じバージョンの楽譜はどれですか？","楽譜一覧でバージョンを選び、同じ欄のYouTubeリンクから演奏を確認してください。そのまま同じ欄の販売サービスを選ぶと、対応する楽譜を開けます。"],
    ["購入した楽譜はどこでダウンロードできますか？","購入先のサービスの購入履歴や確認メールをご覧ください。ダウンロードや印刷については、購入先のヘルプをご確認ください。"],
  ],
  en:[
    ["Can I start without reading music?","Yes. Pause the video and copy just the first few notes. Look for groups of two and three black keys to find the same notes on your keyboard."],
    ["What if I get stuck playing with both hands?","Start just before the tricky spot and stop where the hands next play together. Try playing one part while tapping the other rhythm on your knee."],
    ["How do I match a score to the video?","Select a version in the library and check its YouTube link. Use a store link in the same row to open the matching score."],
    ["Where can I download a score I bought?","Check your purchase history or confirmation email from the store. For help with downloads and printing, contact that store."],
  ],
};

export default function PracticeGuide({locale}:{locale:Locale}){
  const ja=locale==="ja";
  const t=(jp:string,en:string)=>ja?jp:en;
  const base=ja?"":"/en";
  const example="/sheet-music/score-116100";
  const finder="/repertoire-finder";
  const library="/sheet-music";
  function heading(i:number){
    const [id,jp,en]=chapters[i];
    return <><p className="pg-index"><span>0{i+1}</span>{id}</p><h2>{t(jp,en)}</h2></>;
  }
  function go(href:string,label:string,target:string){
    return <Link className="pg-go" href={base+href} data-guide-target={target}>{label} <span aria-hidden>→</span></Link>;
  }
  return <>
    <LibraryHeader locale={locale} alternatePath={ja?"/en/guide":"/guide"}/>
    <main className="pg" lang={locale}>
      <section className="pg-intro" data-chapter="intro">
        <div><p className="library-eyebrow">Life with Piano.</p>
          <h1>Practice Guide</h1>
          <p className="pg-sub">{t("使い方・練習ガイド","Your first steps at the piano")}</p>
        </div>
        <div className="pg-welcome">
          <p>{t("こんにちは、アラちゃんです。まずは好きな曲の最初のひとフレーズを、一緒に弾いてみましょう。","Hi, I’m Ara-chan. Let’s take a song you love and play the first phrase together.")}</p>
          {go("/categories/first",t("初心者におすすめの曲","Explore first pieces"),"first")}
        </div>
        <Image src="/guide/arachan.png" width={260} height={260} sizes="(max-width: 720px) 120px, 240px" alt={t("アラちゃん","Ara-chan")} priority/>
      </section>
      <div className="pg-pair">
        <section data-chapter="video">
          <div>{heading(0)}
            <p>{t("上から降りてくるバーが鍵盤に届いたら、その音を弾きます。バーの長さは、鍵盤を押し続ける長さの目安です。","Play each key as the falling bar reaches it. The length of the bar shows how long to hold the note.")}</p>
            {go(example,t("演奏動画を見る","Watch the example"),"example")}
          </div>
          <Link className="pg-video" href={base+example} data-guide-target="example" aria-label={t("Happy Birthday to You の演奏動画と楽譜","Happy Birthday to You video and score")}>
            <div><Image unoptimized src="https://i.ytimg.com/vi/FDn_ENok1zo/hqdefault.jpg" alt="" width={480} height={360}/></div>
            <span>Happy Birthday to You　★1</span>
          </Link>
        </section>
        <section data-chapter="speed">
          <div>{heading(1)}
            <p>{t("動画をタップするか、マウスを重ねて歯車を選びます。「再生速度」を開き、まずは0.75倍で試してみましょう。","Tap the video or move your mouse over it. Choose the gear icon, then Playback speed. Try 0.75× to start.")}</p>
            <a className="pg-go" href={"https://support.google.com/youtube/answer/7509567?hl="+locale} target="_blank" rel="noopener noreferrer">{t("YouTube ヘルプ","YouTube Help")} <span aria-hidden>↗</span></a>
          </div>
          <figure className="pg-speed" aria-label={t("再生速度の設定例","Example speed setting")}>
            <div><strong>⚙　{t("再生速度","Playback speed")}</strong><span>0.5×</span><b>✓　0.75×</b><span>{t("標準","Normal")}</span></div>
            <figcaption>{t("設定例","Example")}</figcaption>
          </figure>
        </section>
      </div>
      <section className="pg-wide" data-chapter="practice">
        <div>{heading(2)}{go(example,t("★1の曲で試す","Try a ★1 piece"),"example")}</div>
        <ol>{steps[locale].map(([name,text],i)=><li key={name}><h3><span>{i+1}</span>{name}</h3><p>{text}</p></li>)}</ol>
      </section>
      <section className="pg-wide" data-chapter="level">
        <div>{heading(3)}<p>{t("星の数はアレンジごとの目安です。","Each arrangement has its own rating.")}</p></div>
        <div className="pg-levels">{[["beginner","1–3","初級","Beginner"],["intermediate","4–7","中級","Intermediate"],["advanced","8–10","上級","Advanced"]].map(([id,range,jp,en])=>
          <Link href={base+library+"?level="+id} key={id} data-guide-target={id}><small>★{ja?range.replace("–","〜"):range}</small>{t(jp,en)} <span aria-hidden>→</span></Link>)}</div>
      </section>
      <section className="pg-wide" data-chapter="keys">
        <div>{heading(4)}</div>
        <div><p>{t("61鍵は88鍵に比べて、低い音と高い音の一部がありません。61鍵のキーボードなら、まず「61鍵対応」から選んでみましょう。鍵盤数の記載がない曲は、購入前に楽譜の音域を確認してください。","A 61-key keyboard leaves out some of the lowest and highest notes on an 88-key piano. Start with the 61-key collection if you have a smaller keyboard. If the key count is missing, check the score’s range before buying.")}</p>
        {go("/categories/keys61",t("61鍵対応の曲","Browse 61-key pieces"),"keys61")}{go("/categories/keys88",t("88鍵対応の曲","Browse 88-key pieces"),"keys88")}</div>
      </section>
      {(["scores","finder"] as const).map((id,i)=>{
        const href=i?finder:library;
        const label=i?t("次の一曲を見つける","Open Repertoire Finder"):t("楽譜を探す","Open Sheet Music Library");
        return <section className="pg-example" key={id} data-chapter={id}>
          <div>{heading(5+i)}
            <p>{i?t("Repertoire Finderで最近弾けるようになった曲を入力し、候補から選びます。弾いたバージョンと希望の難易度を選んで「おすすめを見る」を押してみましょう。","In Repertoire Finder, type a piece you’ve learned and choose it from the list. Select your version and preferred difficulty, then choose Show Recommendations."):
              t("楽譜ライブラリで曲名やアーティスト名を検索します。複数のバージョンがあるときは、難易度や調を選んでから演奏動画を確認しましょう。販売サービス名を押すと、購入先で価格や印刷方法を確認できます。","Search by song or artist in the library. If there are several versions, select the level or key and check the video. Choose a store to see the price and printing options before you buy.")}</p>
            {go(href,label,id)}
          </div>
          <Link className="pg-shot" data-guide-target={id} href={base+href} aria-label={label}><Image src={"/guide/"+(i?"finder":"library")+"-"+locale+".png"} width={832} height={i?1066:ja?604:508} sizes="(max-width: 720px) 86vw, 370px" alt={label}/></Link>
        </section>;
      })}
      <section className="pg-wide" data-chapter="faq">
        <div>{heading(7)}</div>
        <div>{questions[locale].map(([q,a],i)=><details key={q}><summary>{q}</summary><p>{a}</p>
          {i===0&&go("/categories/first",t("最初の一曲を選ぶ","Choose a first piece"),"first")}
          {i===2&&go(library,t("楽譜を探す","Find sheet music"),"library")}
        </details>)}</div>
      </section>
    </main>
    <SiteFooter locale={locale}/>
  </>;
}
