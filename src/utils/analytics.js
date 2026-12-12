// Basic consent mode: no Google tag before explicit opt-in.
export const MEASUREMENT_ID = "G-6YTMWB445";
const KEY = "portfolio.analytics.consent.v1";
const TTL = 180 * 86400;
const SITE = "https://arjunkurapati.com";
const PROJECTS = {"yokai-tales-fox":"Yokai Tales: Fox","metro-descent":"Echoes of Stella","sushi-2-go":"Sushi 2 Go","just-my-duck":"Just My Duck","puddle-whispers":"Puddle Whispers","sabershot-jack-of-all-blades":"Sabershot – Jack of All Blades","the-light-remains":"The Light Remains","the-lost-underworld":"The Lost Underworld","let-me-forget":"Let Me Forget"};
const VIDEOS = new Set(["/videos/Silkroad_Fishing_Village.mp4","/videos/blockout-walkthrough.mp4","/videos/challenge-level-gameplay.mp4","/videos/challenge-level-gameplay2.mp4","/videos/echo-stella-gameplay.mp4","/videos/echo-stella-production-process.mp4","/videos/hero-background.mp4","/videos/just-my-duck-process.mp4","/videos/just-my-duck-walkthrough.mp4","/videos/lost-underworld-gameplay.mp4","/videos/puddle-whispers-process.mp4","/videos/puddle-whispers-walkthrough.mp4","/videos/sabershot-gameplay.mp4","/videos/sabershot-production-process.mp4","/videos/sushi-2-go-gameplay.mp4","/videos/the-light-remains-gameplay.mp4"]);
export function pageContext(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const id = path.startsWith("/projects/") ? path.slice(10) : "";
  if (Object.prototype.hasOwnProperty.call(PROJECTS,id)) return {page_location:SITE+"/projects/"+id,page_title:PROJECTS[id],project_id:id};
  return {page_location:SITE+(path==="/" ? "/" : "/not-found"),page_title:path==="/"?"Portfolio homepage":"Page not found",project_id:"none"};
}
export function safeReferrer(value) {
  try {
    const u = new URL(value);
    if (!["http:","https:"].includes(u.protocol)) return "";
    if (["arjunkurapati.com","www.arjunkurapati.com"].includes(u.hostname)) return SITE+"/";
    const known = ["google.com","google.co.in","linkedin.com","bing.com","duckduckgo.com","yahoo.com","reddit.com","youtube.com","facebook.com","instagram.com","x.com","twitter.com","artstation.com","steampowered.com","itch.io","github.com","chatgpt.com","t.co"];
    const host = known.find(d=>u.hostname===d||u.hostname.endsWith("."+d));
    return host ? "https://"+host+"/" : "https://other-referral.invalid/";
  } catch { return ""; }
}
export function classifyLink(href,base) {
  try {
    const u = new URL(href,base);
    const internal = u.origin===new URL(base).origin;
    if(internal&&u.pathname==="/Arjun_Resume.pdf") return ["resume_download",{asset:"resume_pdf"}];
    if(internal&&u.hash==="#contact") return ["contact_click",{contact_method:"section"}];
    if(u.hostname==="store.steampowered.com") return ["steam_click",{target_project:u.pathname.startsWith("/app/2817760/")?"yokai-tales-fox":u.pathname.startsWith("/app/4573570/")?"metro-descent":"none"}];
    if(u.hostname.endsWith(".itch.io")) return ["itchio_click",{target_project:({"/sushi-2-go":"sushi-2-go","/justmyduck":"just-my-duck","/puddle-whispers":"puddle-whispers"})[u.pathname.replace(/\/$/,"")]||"none"}];
    if(["www.linkedin.com","linkedin.com"].includes(u.hostname)) return ["linkedin_click",{}];
    if(u.protocol==="mailto:"||(u.hostname==="mail.google.com"&&u.pathname.startsWith("/mail/"))) return ["contact_click",{contact_method:"email"}];
  } catch { /* invalid link */ }
  return null;
}
export function readConsent() {
  try {
    const v=JSON.parse(localStorage.getItem(KEY)||"null");
    return v&&["granted","denied"].includes(v.choice)&&Date.now()-v.savedAt<TTL*1000?v.choice:null;
  } catch { return null; }
}
let allowed=false,initialized=false,installed=false,lastPage="",previousPage="",referrer="",timer;
const consent=choice=>({analytics_storage:choice,ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
const tag=(...args)=>{if(typeof window.gtag==="function")window.gtag(...args);};
const context=()=>pageContext(window.location.pathname);
function pageView() {
  if(!allowed)return;
  const next=context();
  if(next.page_location===lastPage)return;
  previousPage=lastPage||referrer;
  lastPage=next.page_location;
  const params={...next,page_referrer:previousPage};
  tag("config",MEASUREMENT_ID,{update:true,send_page_view:false,...params});
  tag("event","page_view",params);
}
function schedulePageView() {
  if(!allowed)return;
  window.clearTimeout(timer);
  // Coalesce the temporary homepage URL between project modals and same-path entries.
  timer=window.setTimeout(pageView,220);
}
export function trackEvent(name,params={}) {
  if(!allowed)return;
  const current=context();
  tag("event",name,{...params,...current,page_referrer:current.page_location===lastPage?previousPage:lastPage||referrer});
}
export function trackVideoInteraction(video) {
  if(!allowed)return;
  try {
    const u=new URL(video.currentSrc||video.getAttribute("src")||video.querySelector("source")?.getAttribute("src")||"",window.location.origin);
    const path=decodeURIComponent(u.pathname);
    if(u.origin!==window.location.origin||!VIDEOS.has(path))return;
    trackEvent("gameplay_video_interaction",{video_name:path.split("/").pop(),video_action:video.paused?"play":"pause"});
  } catch { /* unavailable source */ }
}
function handleClick(e) {
  if(!allowed||!(e.target instanceof Element))return;
  if((e.type==="auxclick"&&e.button!==1)||(e.type==="click"&&e.button!==0))return;
  const level=e.target.closest("[data-analytics-level]");
  if(level){
    const id=level.getAttribute("data-analytics-level");
    if(e.type==="click"&&level.getAttribute("aria-pressed")!=="true"&&context().project_id==="yokai-tales-fox"&&["fishing-village","challenge-level"].includes(id))trackEvent("level_select",{level_id:id});
    return;
  }
  const link=e.target.closest("a[href]");
  if(!link)return;
  const result=classifyLink(link.href,window.location.href);
  if(result)trackEvent(...result);
}
function initializeTag() {
  if(initialized)return;
  initialized=true;
  // Preview environments record local commands only; no test traffic in production.
  window.dataLayer=window.dataLayer||[];
  if(!window.gtag)window.gtag=function(){window.dataLayer.push(arguments);};
  tag("consent","default",consent("denied"));
  tag("consent","update",consent("granted"));
  tag("js",new Date());
  tag("set",{...context(),page_referrer:referrer});
  tag("config",MEASUREMENT_ID,{send_page_view:false,page_location:context().page_location,page_title:context().page_title,page_referrer:referrer,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:TTL,cookie_update:false,cookie_flags:"SameSite=Lax;Secure"});
  if(["arjunkurapati.com","www.arjunkurapati.com"].includes(window.location.hostname)){
    const s=document.createElement("script");
    s.id="portfolio-ga4";s.async=true;s.referrerPolicy="origin";s.src="https://www.googletagmanager.com/gtag/js?id="+MEASUREMENT_ID;
    document.head.appendChild(s);
  }
}
export function setConsent(choice,persist=true) {
  if(!["granted","denied"].includes(choice))return;
  if(persist){try{localStorage.setItem(KEY,JSON.stringify({choice,savedAt:Date.now()}));}catch{/* session only */}}
  if(choice==="granted"){
    if(allowed)return;
    allowed=true;window["ga-disable-"+MEASUREMENT_ID]=false;
    referrer=safeReferrer(document.referrer);
    if(!initialized)initializeTag();else tag("consent","update",consent("granted"));
    pageView();
  }else{
    allowed=false;window.clearTimeout(timer);lastPage="";previousPage="";
    window["ga-disable-"+MEASUREMENT_ID]=true;
    if(initialized)tag("consent","update",consent("denied"));
    document.cookie.split(";").map(p=>p.split("=")[0].trim()).filter(n=>/^_ga(?:_|$)/.test(n)).forEach(n=>{
      document.cookie=n+"=; Max-Age=0; path=/; SameSite=Lax";
      if(["arjunkurapati.com","www.arjunkurapati.com"].includes(window.location.hostname))document.cookie=n+"=; Max-Age=0; path=/; domain=arjunkurapati.com; SameSite=Lax";
    });
  }
}
export function installAnalytics(){
  if(installed)return;installed=true;
  for(const method of ["pushState","replaceState"]){
    const original=window.history[method];
    window.history[method]=function(...args){const result=original.apply(this,args);schedulePageView();return result;};
  }
  window.addEventListener("popstate",schedulePageView);
  document.addEventListener("click",handleClick,true);
  document.addEventListener("auxclick",handleClick,true);
  const existing=readConsent();
  if(existing)setConsent(existing,false);else window["ga-disable-"+MEASUREMENT_ID]=true;
}
