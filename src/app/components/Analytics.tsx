"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { linkClick, measure, pageView, preference, preferenceKey, saveChoice, stop, type Choice } from "@/lib/analytics";
import "./privacy.css";

export default function Analytics() {
  const path = usePathname();
  const en = /^\/en(\/|$)/.test(path);
  const [open,setOpen] = useState(false);
  const [choice,setChoice] = useState<Choice | null>(null);
  const [enabled,setEnabled] = useState(false);
  const policy = en ? "/en/privacy" : "/privacy";

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || location.origin !== "https://www.ara-piano.com") return;
    const pendingSearch = "ara.pendingSearch";
    function sync() {
      const value = preference();
      setEnabled(true);
      setChoice(value);
      setOpen(!value && path !== policy);
      if (value === "yes") {
        pageView();
        // The homepage uses a full GET navigation. Count it on arrival so the
        // outgoing document cannot discard a queued hit. Never store the query.
        try {
          const submitted = Number(sessionStorage.getItem(pendingSearch));
          sessionStorage.removeItem(pendingSearch);
          if (Date.now() - submitted < 60000 && /^\/(en\/)?sheet-music$/.test(path)
            && new URLSearchParams(location.search).get("q")?.trim()) measure("sheet_search");
        } catch { /* Storage blocked. */ }
      } else stop();
    }
    function storage(e: StorageEvent) {
      if (e.key === preferenceKey || e.key === null) sync();
    }
    function finder(e: Event) {
      const data = (e as CustomEvent).detail;
      if (data.event === "finder_results_view") measure("finder_results_view",{piece_count:data.count});
      if (data.event === "finder_more") measure("finder_more");
      if (data.event === "finder_difficulty_select") measure("difficulty_select",{
        difficulty:["easier","same","harder"][data.direction+1],
      });
    }
    let timer: number | undefined;
    function search(e: Event) {
      const field = e.target;
      if (!(field instanceof HTMLInputElement) || !field.closest(".library-search")) return;
      clearTimeout(timer);
      if (field.value.trim() && preference() === "yes" && !(e as InputEvent).isComposing) {
        timer = window.setTimeout(()=>{if (field.isConnected && field.value.trim()) measure("sheet_search");},750);
      }
    }
    function submit(e: Event) {
      if (preference() === "yes" && e.target instanceof HTMLFormElement && e.target.matches(".hero-search") &&
        e.target.querySelector("input")?.value.trim()) {
        try { sessionStorage.setItem(pendingSearch,String(Date.now())); }
        catch { measure("sheet_search"); }
      }
    }
    sync();
    window.addEventListener("storage",storage);
    window.addEventListener("pageshow",sync);
    window.addEventListener("ara:finder",finder);
    document.addEventListener("input",search);
    document.addEventListener("submit",submit,true);
    document.addEventListener("click",linkClick,true);
    document.addEventListener("auxclick",linkClick,true);
    return ()=>{
      clearTimeout(timer);
      window.removeEventListener("storage",storage);
      window.removeEventListener("pageshow",sync);
      window.removeEventListener("ara:finder",finder);
      document.removeEventListener("input",search);
      document.removeEventListener("submit",submit,true);
      document.removeEventListener("click",linkClick,true);
      document.removeEventListener("auxclick",linkClick,true);
    };
  },[path,policy]);

  function choose(value: Choice) {
    saveChoice(value);
    setChoice(value);
    setOpen(false);
    if (value === "yes") pageView();
    else stop();
  }

  const settings = en ? "Cookie settings" : "Cookie設定";
  return <div className="privacy-controls" lang={en?"en":"ja"}>
    <Link href={policy}>{en?"Privacy policy":"プライバシーポリシー"}</Link>
    {enabled && <button onClick={()=>setOpen(true)}>{settings}</button>}
    {enabled && open && <section aria-label={settings} className="privacy-banner">
      <p>{en ? "May we use Google Analytics cookies to understand how people find sheet music and use recommendations? You can decline and still use all features." :
        "楽譜検索やおすすめ機能の改善のため、Google AnalyticsのCookieを使用してもよろしいですか？ 拒否してもすべての機能を利用できます。"}{" "}
        {path !== policy && <Link href={policy}>{en?"Details":"詳しく見る"}</Link>}
      </p>
      <div>
        <button aria-pressed={choice==="no"} onClick={()=>choose("no")}>{en?"Reject":"拒否する"}</button>
        <button aria-pressed={choice==="yes"} onClick={()=>choose("yes")}>{en?"Accept":"同意する"}</button>
      </div>
    </section>}
  </div>;
}
