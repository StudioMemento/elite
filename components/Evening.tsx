import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "@/components/ui/Chisels";
import { local, type Language } from "@/lib/locale";

export function Evening({lang,active}:{lang:Language;active:boolean}){
  const reduced=useReducedMotion();
  const film=useRef<HTMLVideoElement>(null);
  const [manual,setManual]=useState<boolean|null>(null);
  const [broken,setBroken]=useState(false);
  const [visible,setVisible]=useState(false);
  const [near,setNear]=useState(false);
  const t=(it:string,en:string)=>local(lang,it,en);
  const play=manual??!reduced;

  useEffect(()=>{
    const video=film.current!;
    const warm=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){setNear(true);warm.disconnect()}
    },{rootMargin:"340px"});
    let onStage=false;
    const update=()=>setVisible(onStage&&!document.hidden);
    const check=new IntersectionObserver(([entry])=>{
      onStage=entry.isIntersecting&&entry.intersectionRatio>.18;update();
    },{threshold:[0,.18,.2,.6]});
    warm.observe(video);check.observe(video);
    document.addEventListener("visibilitychange",update);
    return ()=>{warm.disconnect();check.disconnect();document.removeEventListener("visibilitychange",update)};
  },[]);
  useEffect(()=>setManual(null),[reduced]);
  useEffect(()=>{
    const el=film.current!;
    if(!play||!active||!near||!visible||broken){el.pause();return}
    let current=true;
    el.muted=true;
    el.play().catch(()=>{if(current)setManual(false)});
    return ()=>{current=false;el.pause()};
  },[active,near,play,visible,broken]);
  return <>
    <div className="evening" aria-hidden={!active}>
      <video ref={film} playsInline muted loop preload="none" disablePictureInPicture
        src={near?"/media/serata.mp4":undefined} poster="/media/serata.webp"
        aria-label={t("Un brindisi a lume di candela nella sala della villa","A candlelit toast in the villa dining room")}
        onError={()=>setBroken(true)}/>
    </div>
    {active&&!broken&&<button type="button" className="circle evening-control"
       aria-label={play?t("Pausa brindisi","Pause the toast"):t("Riproduci brindisi","Play the toast")}
       onClick={()=>setManual(!play)}>{play?<Pause/>:<Play/>}</button>}
  </>;
}
