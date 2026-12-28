import KeyboardRange from "./KeyboardRange";
import Image from "next/image";
import arachan from "../assets/arachan.png";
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
    ["片手ずつ弾く","まずは右手のメロディーから真似してみよう！ 最初から曲全体を弾こうとせず、短いセクションごとに覚えると効率よく練習できるよ。左手も同じように練習してみよう。動画が速いと感じたら、再生速度を調整してみてね。"],
    ["両手を合わせる","片手ずつある程度弾けるようになったら、短いセクションごとにゆっくり両手を合わせてみよう。両手に同時に意識を向けるのではなく、片方の手が自然に動く状態に、もう片方の手を合わせていくイメージで練習すると、うまくいくよ。"],
    ["全体をつなげて仕上げる","セクションごとに弾けるようになったら、それぞれをつなげて、一曲通して弾けるようにしよう！ 毎回最初から最後まで弾くのではなく、苦手な部分を中心に練習することを心がけてね。"],
  ],
  en:[
    ["Start with one hand","Try copying the melody with your right hand first! You’ll learn faster if you take it one short phrase at a time. Then do the same with your left hand. If the video feels too fast, slow it down to a pace that works for you."],
    ["Put both hands together","Once each hand feels comfortable on its own, try playing a short phrase slowly with both hands. Here’s a trick that helps. Let one hand settle into its part until it feels natural, then listen for where the other hand fits in."],
    ["Play the whole piece","Now join the phrases together until you can play the whole piece! Spend most of your practice time on the tricky spots. You don’t have to start from the beginning every time."],
  ],
};
const questions = {
  ja:[
    ["楽譜が読めなくても弾けますか？","はい。ARA PIANOでは、楽譜が読めなくても弾けるように動画を作成しています。初級の曲では、ノーツに表示されるドレミを確認しながら、手の動きを真似するように練習するのがポイントです。"],
    ["大人になってからピアノを始めても弾けるようになりますか？",
      "もちろんです。ピアノを始めるのに遅すぎるということはありません。",
      "実際にARA PIANOのYouTubeチャンネルには、定年退職後に初めてピアノを始め、弾けるようになったという嬉しいコメントも多数いただいております。",
      "まずはご自身の好きな曲や、難易度の低い曲から、ご自身のペースで練習を始めてみましょう。",
      "年齢に関係なく、ピアノのある暮らしを楽しんでいただければ嬉しいです。"],
    ["両手で弾くと途中で止まってしまいます。","プロのピアニストでも、両手の動き一つひとつに同時に意識を向けて弾いているわけではありません。片方の手を意識せずに弾ける状態にしてから、もう片方の手を合わせていくイメージで練習してみてください。"],
    ["どのくらいで弾けるようになりますか？","個人差はありますが、毎日1〜2時間の練習を続け、1ヶ月ほどで弾けるようになったというコメントも多数いただいています。まったくの初心者でも、3ヶ月を目安に初級〜中級の曲を1曲マスターすることを目指してみましょう。"],
    ["購入した楽譜はどこでダウンロードできますか？","購入先のサービスの購入履歴や確認メールをご覧ください。ダウンロードや印刷については、購入先のヘルプをご確認ください。"],
  ],
  en:[
    ["Can I play without reading sheet music?","Yes. ARA PIANO videos are designed so you can learn by watching. In beginner videos, follow the note names (do, re, mi) on the falling bars and try to copy the pianist’s hand movements."],
    ["Is it possible to learn to play the piano as an adult?",
      "Absolutely! It's never too late to start learning the piano.",
      "We've received many wonderful comments on the ARA PIANO YouTube channel from people who started learning the piano after retirement and have since learned to play.",
      "Start with your favorite songs or easier arrangements, and enjoy practicing at your own pace.",
      "We hope you enjoy a life with piano, no matter your age."],
    ["What can I do if I keep stopping when I play with both hands?","Even professional pianists don’t consciously track every movement of both hands at once. Practice one hand until you can play its part without thinking about each note, then gradually add the other hand."],
    ["How long does it take to learn a piece?","Everyone learns at a different pace. Many viewers have told us they learned a piece in about a month by practicing for one to two hours a day. If you’re completely new to piano, consider setting a goal of learning one beginner or intermediate piece in about three months."],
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
        <Image src={arachan} sizes="(max-width: 720px) 108px, 208px" alt={t("アラちゃん","Ara-chan")} priority/>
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
        <div className="pg-keys">
          <p>{t("一般的な61鍵盤は5オクターブ、88鍵盤は約7¼オクターブの音域があります。","A standard 61-key keyboard spans five octaves. An 88-key piano spans about 7¼ octaves.")}</p>
          <KeyboardRange locale={locale}/>
          <p>{t("61鍵盤でも演奏できるようにアレンジした楽曲を多数ご用意しています。お持ちのキーボードが61鍵盤の場合は、楽譜ライブラリの「61鍵対応」から曲を探してみてください。","Many of our arrangements fit on a 61-key keyboard. If that’s what you have, explore the 61-key collection in the sheet music library.")}</p>
          <p>{t("鍵盤数の記載がない楽曲については、購入前に楽譜の音域をご確認ください。","If the number of keys isn’t listed, check that the lowest and highest notes in the score fit your keyboard before you buy.")}</p>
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
        <div>{questions[locale].map(([q,...answer],i)=><details key={q}><summary>{q}</summary>
          {answer.map(text=><p key={text}>{text}</p>)}
          {i===0&&go("/categories/first",t("最初の一曲を選ぶ","Choose a first piece"),"first")}
          {i===1&&go(library+"?level=beginner",t("初級の楽譜を探す","Browse beginner sheet music"),"beginner")}
          {i===3&&go(library,t("楽譜を探す","Find sheet music"),"library")}
        </details>)}
          <details>
            <summary>{t("楽曲のリクエストは受け付けていますか？","Do you take song requests?")}</summary>
            <p>{t("はい。","Yes. You can leave a request in the comments on any of our ")}<a className="pg-channel" href="https://www.youtube.com/@arapiano" target="_blank" rel="noopener noreferrer">YouTube</a>{t(
              "の動画のコメント欄にて、楽曲のリクエストを受け付けています。多くのリクエストをいただいているため、すべてのご希望にお応えすることはできませんが、今後の選曲の参考にさせていただきます。",
              " videos. We receive many requests, so we can’t fulfill them all, but we keep your suggestions in mind when choosing future pieces."
            )}</p>
          </details>
        </div>
      </section>
    </main>
    <SiteFooter locale={locale}/>
  </>;
}
