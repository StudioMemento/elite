import { useCallback, useEffect, useRef, useState } from "react";
import {useReducedMotion} from "framer-motion";
import {Pause,Play} from "@/components/ui/Chisels";
import { PrintOutline } from "@/components/ui/Ink";
import { Reveal } from "@/components/ui/Reveal";
import { local, type Language } from "@/lib/locale";
import { usePageSwipe,useSwipe } from "@/lib/useSwipe";
import { wrap } from "@/lib/math";
import guests from "@/data/guests.json";

const intervalMs=5000;
const names=[
 ["Il dolce fra amici","Dessert with friends"],["Il tavolo d’angolo","The corner table"],
 ["La trota","The trout"],["Sul vialetto","Along the path"],
 ["La gubana","The gubana"],["Il servizio in sala","The silver dome"],
 ["La finestra sul giardino","The garden window"],["Il Friulano e la trota","Friulano and trout"],["L’arrivo in villa","Arriving at the villa"]
];
export function Guestbook({lang}:{lang:Language}){
  const [{active,from,change},select]=useState({active:0,from:-1,change:0});
  const reduced=!!useReducedMotion();
  const [override,setOverride]=useState<boolean|null>(null);
  const [inFrame,setInFrame]=useState(false);
  const [holding,hold]=useState(false);
  const stage=useRef<HTMLDivElement>(null);
  const automatic=override??!reduced;

  const t=(it:string,en:string)=>local(lang,it,en);
  const leaf=useRef<HTMLDivElement>(null);
  const [scrolling,setScrolling]=useState(false);
  const strip=useRef<HTMLDivElement>(null);
  const running=automatic&&inFrame&&!holding&&!scrolling;
  const fits=useRef(false);
  useEffect(()=>{
    const reel=strip.current!;
    const size=()=>{
      fits.current=reel.scrollWidth<=reel.clientWidth+1;
      reel.style.touchAction=fits.current?"pan-y pinch-zoom":"auto";
    };
    const observer=new ResizeObserver(size);
    observer.observe(reel);size();
    return ()=>observer.disconnect();
  },[]);
  const seek=useCallback((n:number,focus=false)=>{
    const i=wrap(n,guests.length);
    select(current=>({active:i,from:current.active===i?current.from:current.active,change:current.change+1}));
    const reel=strip.current,button=reel?.querySelectorAll("button")[i];
    if(reel&&button){
      if(focus)button.focus({preventScroll:true});
      const left=button.offsetLeft;
      if(left<reel.scrollLeft||left+button.offsetWidth>reel.clientWidth+reel.scrollLeft)
        reel.scrollTo({left:left-(reel.clientWidth-button.offsetWidth)/2,behavior:reduced?"instant":"smooth"});
    }
  },[reduced]);
  usePageSwipe(leaf,dir=>seek(active+dir),(_,node)=>node.querySelector<HTMLElement>(".guest-print"),reduced);
  useSwipe(strip,{
    enabled:()=>fits.current,
    step:dir=>seek(active+dir)
  });
  // A native thumbnail fling can outlast the pointer. Hold the timer just
  // for manual scrolling, not for the automatic centering of a new photo.
  useEffect(()=>{
    const reel=strip.current!;
    let manual=false,timer=0;
    const release=()=>{manual=false;setScrolling(false)};
    const pause=()=>{
      manual=true;setScrolling(true);
      clearTimeout(timer);timer=window.setTimeout(release,240);
    };
    const onScroll=()=>{if(manual)pause()};
    const wheel=(e:WheelEvent)=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))pause()};
    reel.addEventListener("pointerdown",pause,{passive:true});
    reel.addEventListener("wheel",wheel,{passive:true});
    reel.addEventListener("scroll",onScroll,{passive:true});
    return ()=>{
      clearTimeout(timer);reel.removeEventListener("pointerdown",pause);
      reel.removeEventListener("wheel",wheel);reel.removeEventListener("scroll",onScroll);
    };
  },[]);
  const preference=useRef(reduced);
  useEffect(()=>{
    if(preference.current!==reduced){preference.current=reduced;setOverride(null)}
  },[reduced]);
  // Capture can move from a thumbnail or photo to its parent during an
  // iOS drag. Only an actual release or cancel should restart the timer.
  useEffect(()=>{
    const el=stage.current!;
    const release=()=>{
      window.removeEventListener("pointerup",release,true);
      window.removeEventListener("pointercancel",release,true);
      window.removeEventListener("blur",release);
      document.removeEventListener("visibilitychange",release);
      hold(false);
    };
    const contact=()=>{
      hold(true);
      window.addEventListener("pointerup",release,true);
      window.addEventListener("pointercancel",release,true);
      window.addEventListener("blur",release);
      document.addEventListener("visibilitychange",release);
    };
    el.addEventListener("pointerdown",contact,{capture:true,passive:true});
    return ()=>{el.removeEventListener("pointerdown",contact,true);release()};
  },[]);
  useEffect(()=>{
    const el=stage.current!;
    let inView=false;
    const update=()=>setInFrame(inView&&!document.hidden&&!document.documentElement.classList.contains("navigating"));
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting&&entry.intersectionRatio>=.32;update();
    },{threshold:[0,.32]});
    const navigation=new MutationObserver(update);
    observer.observe(el);
    navigation.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    document.addEventListener("visibilitychange",update);
    return ()=>{navigation.disconnect();observer.disconnect();document.removeEventListener("visibilitychange",update)};
  },[]);
  useEffect(()=>{
    if(!running)return;
    const timeout=window.setTimeout(()=>seek(active+1),intervalMs);
    return ()=>window.clearTimeout(timeout);
  },[active,change,running,seek]);
  return <section className="guest-reel" id="ospiti" data-chapter="guests" tabIndex={-1} aria-labelledby="guestbook-title">
    <div ref={stage} className="guest-stage"
      onKeyDown={e=>{
      if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();seek(e.key==="Home"?0:e.key==="End"?guests.length-1:active+(e.key==="ArrowLeft"?-1:1),true);
    }}>
      <div ref={leaf} className="guest-leaf">
        <Reveal className="guest-heading"><h2 id="guestbook-title">{t("Gli","Our")} <i>{t("ospiti","guests")}</i></h2></Reveal>
        <div className="guest-print" data-lustre="" data-form="print">
          <PrintOutline shape="print"/>
          <div className="guest-window">
            {guests.map((v,i)=><img key={v.photo} src={"/media/"+v.photo+".webp"} data-previous={from===i}
              alt={t(names[i][0],names[i][1])} loading="lazy" decoding="async" draggable={false} aria-hidden={active!==i}/>)}
          </div>
        </div>
        <div className="review-copy" aria-live={automatic?"off":"polite"} aria-atomic="true" data-form="type">
          {guests.map((review,i)=><blockquote key={review.photo} aria-hidden={active!==i}>
            <p>{t("«","“")}{review[lang]}{t("»","”")}</p>
            {review.example&&<cite>{t("Dal libro immaginario della villa","From the villa’s fictional guestbook")}</cite>}
          </blockquote>)}
        </div>
      </div>
      <div className="guest-index">
      <div className="guest-strip" ref={strip} role="group" aria-label={t("Fotografie e racconti degli ospiti","Photographs and guest stories")}>
        {guests.map((v,i)=><button type="button" key={v.photo} aria-label={t(names[i][0],names[i][1])} aria-pressed={i===active} onClick={()=>seek(i)}>
          <img alt="" src={"/media/dettagli/"+v.photo+".webp"} loading="lazy" decoding="async" draggable={false}/></button>)}
      </div>
      <button type="button" className="circle guest-cycle" aria-label={automatic?t("Pausa fotografie","Pause photographs"):t("Avvia le fotografie","Play photographs")}
        onClick={()=>setOverride(!automatic)}>{automatic?<Pause/>:<Play/>}</button>
      </div>
    </div>
  </section>;
}
