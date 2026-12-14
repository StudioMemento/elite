import { useCallback, useRef } from "react";
import { PaperArt } from "@/components/ui/PaperArt";
import { Dust, StillLife } from "@/components/ui/Atelier";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { PrintOutline } from "@/components/ui/Ink";
import { dataSet, local, narrativeEn, type Language } from "@/lib/locale";
import { Reveal, Sprig } from "@/components/ui/Reveal";
import { bindSwipe, snap } from "@/lib/gestures";
import { ease, useScene, wrap } from "@/lib/scene";

const moments=[
  ["chef2","Passiamo il brodo di mela al colino","Straining the apple broth"],
  ["chef3","L’assaggio in cucina","Tasting together in the kitchen"],
  ["chef1","Matteo raccoglie l’acetosella nell’orto","Matteo picking wood sorrel in the garden"],
  ["acetosella","L’ultima foglia sulla trota","The last leaf on the trout"],
  ["evento2","La trota arriva in sala","The trout is served"],
  ["tavola-gubana","La gubana a fine pranzo","Gubana to finish lunch"]
];

// A single strip, registered on the walnut front. Moving vertically and
// dragging along the counter both change a distance measured in prints.
function Brigade({lang}:{lang:Language}){
  const root=useRef<HTMLElement>(null);
  const t=(a:string,b:string)=>local(lang,a,b);
  const setup=useCallback((el:HTMLElement,reduced:boolean)=>{
    const reel=el.querySelector<HTMLElement>(".counter")!;
    const photos=Array.from(reel.querySelectorAll<HTMLElement>("figure"));
    let manual=0,position=0,step=1,target=0,from=0,raf=0,dragging=false,stamp=0;
    const place=()=>{
      photos.forEach((card,i)=>{
        const x=wrap(i+manual-position+1,photos.length)-1;
        card.style.transform="translate3d("+(x*step).toFixed(2)+"px,0,0)";
      });
    };
    const draw=(time:number)=>{
      raf=0;
      if(!dragging){
        const dt=Math.max(0,Math.min(time-stamp,72));stamp=time;
        manual+=(target-manual)*(1-Math.exp(-dt/82));
        if(Math.abs(target-manual)<.0006||reduced)manual=target;
        else raf=requestAnimationFrame(draw);
      }
      place();
    };
    const wake=()=>{
      if(!raf){stamp=performance.now();raf=requestAnimationFrame(draw)}
    };
    const shift=(dir:number)=>{target-=dir;wake()};
    const detach=bindSwipe(reel,()=>({
      step:shift,
      start(){from=manual;dragging=true},
      drag(dx){manual=from-dx/step;wake()},
      end(dx,v,cancelled){
        dragging=false;
        if(!cancelled)target=-snap(-from,dx,v,step,-target);
        wake();
      }
    }));
    const keys=(e:KeyboardEvent)=>{
      if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
      e.preventDefault();shift(e.key==="ArrowLeft"?-1:1);
    };
    reel.addEventListener("keydown",keys);
    return {paint(p:number,w:number){
      const narrow=matchMedia("(max-width:845px)").matches;
      step=w*(narrow?.457:.207);
      position=reduced?(narrow?1:.085):(narrow?-.94:.085)+ease(.19,.92,p)*(narrow?4.65:2.72);
      place();
    },dispose(){
      detach();cancelAnimationFrame(raf);reel.removeEventListener("keydown",keys);
    }};
  },[]);
  useScene(root,setup);
  return <section id="team" className="chef-chapter" ref={root} data-chapter="chef" tabIndex={-1} aria-labelledby="team-name">
    <Reveal className="brigade-title">
      <h2 id="team-name"><Sprig/>{t("Il","The")} <i>team</i><Sprig/></h2>
    </Reveal>
    <div className="chef-stage" data-stage="brigata" data-form="print" data-lustre="">
      <PrintOutline shape="print"/>
      <div className="kitchen">
        <img className="brigade-photo" alt={t("La brigata di Memento Elite e Matteo al banco della cucina","Matteo and the kitchen brigade at the pass")} width="1942" height="809"
          src="/media/brigata.webp" srcSet="/media/dettagli/brigata.webp 1080w, /media/brigata.webp 1942w"
          sizes="(max-width:760px) 94vw, 90vw" loading="lazy" decoding="async" draggable={false}/>
        <div className="counter" role="region" aria-label={t("Fotografie della brigata, dall’orto alla sala","Kitchen photographs, from the garden to the dining room")} tabIndex={0}>
          {moments.map(([photo,it,en])=><figure key={photo}>
            <div className="mounted"><img src={"/media/dettagli/"+photo+".webp"} alt={t(it,en)} width="520" height="347" loading="lazy" draggable={false} decoding="async"/><PrintOutline shape="print"/></div>
          </figure>)}
        </div>
      </div>
    </div>
    <Reveal className="brigade-note">
      <p>{t("Prima del servizio, Matteo posa le forbici dell’orto e prende due cucchiai. Il primo lo passa a chi ha preparato il brodo. Poi assaggiamo insieme.","Before service, Matteo puts down his garden shears and picks up two spoons. He hands the first to whoever made the broth. Then we taste it together.")}</p>
    </Reveal>
  </section>;
}
export function ChefStory({lang}:{lang:Language}){
  const t=(it:string,en:string)=>local(lang,it,en);
  const [history]=lang==="it"?dataSet.texts:narrativeEn;
  return <>
    <section className="history paper" data-chapter="history" aria-label={t("La storia della casa","The story of the house")}>
      <Reveal><h3><ScrollText>1912</ScrollText></h3><p>{history[0]}</p></Reveal>
      <div className="chair" data-form="chair"><PaperArt kind="chair"/></div>
      <Reveal delay={.1}><h3><ScrollText>2018</ScrollText></h3><p>{history[1]}</p></Reveal>
      <StillLife art="platano"/>
      <StillLife art="filari"/>
    </section>
    <Brigade lang={lang}/>
    <div className="table-light" data-chapter="table">
      <div className="philosophy">
        <div className="dining-photo" data-form="print" data-lustre="">
          <PrintOutline shape="dinner"/>
          <div className="dining-light"><img src="/media/evento2.webp" width="1450" height="623" loading="lazy" alt={t("La cloche si solleva sulla trota al tavolo vicino alla finestra","The cloche is lifted from the trout at the window table")}/></div>
          <Dust count={9}/>
        </div>
        <Reveal>
          <h3>{t("La prova","The window")} <i>{t("in sala","table")}</i></h3>
          <p>{t("Per provare un piatto apparecchiamo vicino alla finestra. Uno di noi si siede, un altro serve. È lì che abbiamo deciso di versare il brodo di mela accanto alla trota, per lasciare la pelle croccante.","We set a place by the window to test each dish. One of us sits down, another serves. That’s where we decided to pour the apple broth beside the trout to keep the skin crisp.")}</p>
        </Reveal>
      </div>
    </div>
  </>;
}
