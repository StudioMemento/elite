import {PaperArt} from "@/components/ui/PaperArt";
import {studio} from "@/data/studio";
import {Evening} from "@/components/Evening";
import {Rosette} from "@/components/ui/Atelier";
import { PrintOutline } from "@/components/ui/Ink";
import { usePageSwipe } from "@/lib/useSwipe";
import { useEffect, useLayoutEffect, useState, useRef, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { Directory, telephone } from "@/components/Directory";
import { Continuum } from "@/components/ui/Continuum";
import { layoutY } from "@/lib/continuity";
import { Studio } from "@/components/Studio";
import { Header } from "@/components/Header";
import { FullMenu, cartaSelection } from "@/components/FullMenu";
import { ChefStory } from "@/components/ChefStory";
import { ChapterArt } from "@/components/ui/ChapterArt";
import { Reveal } from "@/components/ui/Reveal";
import { Guestbook } from "@/components/Guestbook";
import { House } from "@/components/House";
import { MenuJourney } from "@/components/MenuJourney";
import { WineFan } from "@/components/WineFan";
import { dataSet, eventEnglish, local, type Language } from "@/lib/locale";
import {Signature} from "@/components/ui/Signature";

const EVENTS_IT=["Arrivo in villa","Servizio alla finestra","Il brindisi"];
function getLanguage():Language {
  const given=new URLSearchParams(location.search).get("lang");if(given==="it"||given==="en")return given;
  try{return localStorage.getItem("elite-language")==="en"?"en":"it"}catch{return "it"}
}
function PrivateEvents({lang}:{lang:Language}){
  const [active,setActive]=useState(2);
  const album=useRef<HTMLDivElement>(null);
  const reduce=useReducedMotion();
  usePageSwipe(album,dir=>setActive(i=>(i+dir+EVENTS_IT.length)%EVENTS_IT.length),(_,node)=>node,!!reduce);
  const t=(it:string,en:string)=>local(lang,it,en);
  return <section id="eventi" tabIndex={-1} data-chapter="events" className="private-events">
    <div ref={album} className="event-picture" data-form="print" data-lustre="">
      <PrintOutline shape="oval"/>
      <div className="event-album">
        {dataSet.events.slice(0,2).map((v,i)=><motion.img draggable={false} key={v.id} width="1450" height="622" src={v.photo} alt={t(v.alt,eventEnglish[i])} loading="lazy" decoding="async"
          aria-hidden={i!==active} initial={false} animate={{opacity:i===active?1:0}}
          transition={{duration:reduce?0:.52,ease:[.22,.72,.24,1]}}/>)}
        <Evening lang={lang} active={active===2}/>
      </div>
      {active!==2&&<div key={active} className="toast-light" aria-hidden="true"/>}
    </div>
    <div className="events-inner">
      <Reveal className="events-copy"><ChapterArt motif="events"/><h2>{t("Eventi","Private")} <i>{t("privati","events")}</i></h2>
        <p>{t("Per un pranzo di famiglia o una cena privata, concordiamo con voi il menù, i vini e la disposizione dei tavoli.","For a family lunch or a private dinner, we plan the menu, wines and seating with you.")}</p>
        <a className="rule-link" href={telephone?"tel:"+telephone:"#contatti"}>{telephone?t("Chiama per un evento","Call about an event"):t("Contatta lo studio","Contact the studio")}</a>
      </Reveal>
      <div className="event-tabs" aria-label={t("Momenti della serata","Moments from the evening")}>{dataSet.events.map((v,i)=>
        <button key={v.id} aria-pressed={i===active} onClick={()=>setActive(i)}>{t(EVENTS_IT[i],["Arrival","Table service","The toast"][i])}</button>)}</div>
    </div>
  </section>;
}
function Contacts({lang}:{lang:Language}){
  const t=(it:string,en:string)=>local(lang,it,en);
  return <footer id="contatti" tabIndex={-1} className="contacts" data-chapter="contacts">
    <Reveal className="villa-mark">
      <a href="#inizio" aria-label="Memento Elite Restaurant"><Signature footer/></a>
    </Reveal>
    <div className="contacts-top" data-form="type">
      <Directory lang={lang}/>
    </div>
    <div className="footbar">
      <Rosette/>
      <p className="demo-invite">
        {t("Grazie per aver visitato la demo, ","Thank you for visiting the demo. ")}
        <a href={"mailto:"+studio.email+"?subject="+encodeURIComponent(t("Informazioni sul sito Memento Elite","Memento Elite website enquiry"))}>{t("contattaci","Get in touch")}</a>
        {t(" se sei interessato a questo sito per la tua attività!"," if you’re interested in this website for your business!")}
      </p>
      <a className="rule-link" href="#inizio">{t("Torna all’inizio","Back to top")}</a>
    </div>
    <div className="final-hills" aria-hidden="true" data-form="landscape">
      <div className="last-sun"/>
      <div className="far-hills"/>
      <div className="near-hills"/>
      <PaperArt kind="dusk" className="evening-flight"/>
    </div>
  </footer>;
}
const targetFor=(hash:string)=>document.getElementById(cartaSelection(hash)?"carta":/^#(?:chef|ricordo-[123])$/.test(hash)?"team":hash.slice(1));
export default function App() {
  const [lang,setLang] = useState<Language>(getLanguage);

  // Lenis has already moved the page in this frame. Align the ink and the
  // signature before paint instead of waiting for the next native event.
  const lenis=useLenis(instance=>{
    if(instance.isScrolling==="smooth") window.dispatchEvent(new Event("elite:scroll"));
  },[]);
  const reduced=useReducedMotion();
  useEffect(()=>{
    document.documentElement.lang=lang;
    try{localStorage.setItem("elite-language",lang)}catch{/* private storage */}
    const url=new URL(location.href);
    if(url.searchParams.has("lang")){url.searchParams.set("lang",lang);history.replaceState(null,"",url);}
  },[lang]);
  useLayoutEffect(()=>{
    const url=new URL(location.href);
    if(/^\/carta(?:\/index.html|\/)?$/.test(url.pathname)){
      url.pathname="/";
      if(!url.hash || url.hash==="#inizio")url.hash="carta";
      history.replaceState(null,"",url);
    }
    const landing=()=>{
      const dest=targetFor(location.hash);
      if(!dest)return;
      window.scrollTo({top:layoutY(dest),behavior:"instant"});
      window.dispatchEvent(new Event("elite:scroll"));
    };
    landing();
    const hash=location.hash;
    const initialY=window.scrollY;
    document.fonts.ready.then(()=>{if(hash===location.hash&&Math.abs(initialY-window.scrollY)<4)landing()});
    window.addEventListener("hashchange",landing);
    return ()=>window.removeEventListener("hashchange",landing);
  },[]);
  const follow=(event:MouseEvent)=>{
    if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
    const link=(event.target as Element).closest<HTMLAnchorElement>("a[href^='#']");
    if(!link)return;
    const hash=link.hash;
    const dest=targetFor(hash);if(!dest)return;
    event.preventDefault();
    if(location.hash!==hash)history.pushState(null,"",hash);
    window.dispatchEvent(new Event("elite:navigate"));
    const distance=layoutY(dest)-scrollY;
    const jump=Math.abs(distance)>innerHeight*3;
    const move=()=>{
      if(location.hash!==hash)return;
      const pos=layoutY(dest);
      const instant=!!reduced||jump;
      if(lenis){
        lenis.resize();
        lenis.scrollTo(pos,{duration:.78+Math.min(.5,Math.abs(distance)/4300),immediate:instant,force:true,easing:(x:number)=>x*x*(3-2*x)});
      }else window.scrollTo({top:pos,behavior:instant?"instant":"smooth"});
      if(instant)window.dispatchEvent(new Event("elite:scroll"));
      dest.focus({preventScroll:true});
    };
    requestAnimationFrame(move);
  };
  return <div onClick={follow}>
    <div id="inizio" tabIndex={-1}/>
    <a className="skip" href="#main">{local(lang,"Vai al contenuto","Skip to content")}</a>
    <Header lang={lang} setLang={setLang}/>
    <Continuum/>
    <main id="main" tabIndex={-1}>
      <House lang={lang}/><ChefStory lang={lang}/>
      <MenuJourney lang={lang}/>
      <FullMenu lang={lang}/><WineFan lang={lang}/><PrivateEvents lang={lang}/>
      <Guestbook lang={lang}/><Studio lang={lang}/>
    </main>
    <Contacts lang={lang}/>
  </div>;
}
