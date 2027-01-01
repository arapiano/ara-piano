import {categories} from "./categories";
const id = "G-0ZXGJXXMB2";
const site = "https://www.ara-piano.com";
const duration = 180 * 86400;
export const preferenceKey = "ara.analytics.v1";
export type Choice = "yes" | "no";
type Params = Record<string,string | number>;
type TagWindow = Window & {dataLayer: unknown[]; gtag: (...args: unknown[]) => void};
let frame: HTMLIFrameElement | undefined;
let tag: TagWindow | undefined;
let queue: unknown[][] = [];
let lastPath = "";
let memoryChoice = "";

export function preference(): Choice | null {
  let stored = memoryChoice;
  try { stored = localStorage.getItem(preferenceKey) || memoryChoice; } catch {}
  const [value,until] = stored.split("|");
  return Number(until) > Date.now() && (value === "yes" || value === "no") ? value : null;
}

export function saveChoice(value: Choice) {
  memoryChoice = value + "|" + (Date.now() + duration * 1000);
  try { localStorage.setItem(preferenceKey,memoryChoice); } catch {}
}

function command(...args: unknown[]) {
  if (tag) tag.gtag(...args);
  else queue.push(args);
}

function start() {
  // Separate document: automatic history, form and search listeners cannot see
  // Next.js navigations, the contact form or the user's search URL.
  const node = document.createElement("iframe");
  frame = node;
  node.hidden = true;
  node.title = "Analytics";
  node.referrerPolicy = "no-referrer";
  node.src = "/analytics-frame.html";
  node.onload = () => {
    if (frame !== node || !node.contentWindow || preference() !== "yes") return;
    const target = node.contentWindow as TagWindow;
    tag = target;
    target.dataLayer = [];
    target.gtag = function () {
      // The Google tag command queue expects an Arguments object.
      // eslint-disable-next-line prefer-rest-params
      target.dataLayer.push(arguments);
    };
    target.gtag("consent","default",{
      ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied",
      analytics_storage:"granted",
    });
    target.gtag("js",new Date());
    target.gtag("config",id,{
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:duration, cookie_update:false, cookie_domain:"www.ara-piano.com",
      page_referrer:"", page_location:site + lastPath, page_title:"ARA PIANO",
    });
    for (const args of queue) target.gtag(...args);
    queue = [];
    const script = target.document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    target.document.head.appendChild(script);
  };
  document.body.appendChild(node);
}

export function stop() {
  if (tag) Reflect.set(tag,"ga-disable-" + id,true);
  frame?.remove();
  frame = tag = undefined;
  queue = [];
  lastPath = "";
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (!["_ga","_ga_" + id.slice(2)].includes(name)) continue;
    for (const domain of ["","; Domain=www.ara-piano.com","; Domain=ara-piano.com"]) {
      document.cookie = name + "=; Max-Age=0; Path=/" + domain;
    }
  }
}

function currentPage() {
  const path = location.pathname;
  const en = /^\/en(\/|$)/.test(path);
  const section = en ? path.slice(3) || "/" : path;
  const category = categories.find(id=>section==="/categories/"+id);
  const page = category ? "category" : section==="/categories" ? "categories" : section === "/about" ? "about" : section === "/" ? "home" : section === "/sheet-music" ? "library" :
    section === "/learning-path" ? "learning_path" : section === "/repertoire-finder" ? "finder" : section === "/guide" ? "guide" : section === "/privacy" ? "privacy" :
    section.startsWith("/sheet-music/") && document.querySelector(".score-detail-page") ? "score" : null;
  if (!page) return null;
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const safePath = page === "score" ? (canonical && new URL(canonical.href).pathname === path
    ? path : (en ? "/en" : "") + "/sheet-music/detail") : path;
  return { page_location:site + safePath, page_title:document.title, page_referrer:"",
    site_language:en ? "en" : "ja", site_section:page };
}

export function pageView() {
  if (process.env.NODE_ENV !== "production" || location.origin !== site || preference() !== "yes") return;
  const page = currentPage();
  if (!page || lastPath === location.pathname) return;
  lastPath = location.pathname;
  if (!frame) start();
  command("set",page);
  command("event","page_view",page);
  if (page.site_section === "category") {
    const id=lastPath.split("/").pop()!;
    const source=new URLSearchParams(location.search).get("from");
    command("event","category_view",{...page,category_id:id,category_source:source==="home"||source==="categories"?source:"direct_or_other"});
  }
  if (page.site_section === "learning_path") command("event","learning_path_visit",page);
  if (page.site_section === "finder") command("event","finder_visit",page);
}

export function measure(event: string, params: Params = {}) {
  if (!frame || preference() !== "yes") return;
  const page = currentPage();
  if (page) command("event",event,{...page,...params});
}

const stores: Record<string,string> = {
  "store.piascore.com":"Piascore","kokomu.jp":"kokomu","mymusic5.com":"mymusic5",
  "mapianist.com":"Mapianist","mucome.net":"mucome","music-bells.com":"Music Bells",
  "store.line.me":"LINE","music.apple.com":"Apple Music","open.spotify.com":"Spotify",
  "audiostock.jp":"Audiostock","audiostock.net":"Audiostock",
};

export function linkClick(event: MouseEvent) {
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link || (event.type === "auxclick" && event.button !== 1)) return;
  if(link.dataset.pathEntry) measure("learning_path_entry");
  if(link.dataset.guideEntry && currentPage()?.site_section !== "guide")
    measure("guide_entry_click",{guide_section:link.dataset.guideEntry});
  if(currentPage()?.site_section === "guide" && link.origin === site){
    const path=link.pathname.replace(/^\/en(?=\/|$)/,"") || "/";
    const target=path==="/guide" ? "language" : path==="/" ? "home" :
      path==="/sheet-music" ? "library" : path==="/repertoire-finder" ? "finder" :
      path.startsWith("/sheet-music/") ? "score" : path.startsWith("/categories/") ? "category" : "";
    if(target && link.pathname !== location.pathname) measure("guide_link_click",{
      guide_section:link.closest<HTMLElement>("[data-chapter]")?.dataset.chapter || "navigation",
      guide_destination:target,
      guide_target:link.dataset.guideTarget || target,
    });
  }
  if(link.dataset.category) measure("category_card_click",{category_id:link.dataset.category,category_source:link.dataset.source || "categories"});
  const host = link.hostname.replace(/^www\./,"");
  if (host === "youtube.com") measure("youtube_click");
  else if (stores[host] && !link.closest(".awards-list")) measure("sheet_store_click",{store_name:stores[host]});
  else if (link.closest(".hero-level-links")) {
    const value = new URL(link.href).searchParams.get("level");
    if (value && ["beginner","intermediate","advanced"].includes(value)) measure("difficulty_select",{difficulty:value});
  }
}
