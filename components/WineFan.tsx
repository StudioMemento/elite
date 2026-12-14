import { ChevronLeft, ChevronRight } from "@/components/ui/Chisels";
import { Dust } from "@/components/ui/Atelier";
import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { dataSet, local, type Language } from "@/lib/locale";
import { ease, useScene, wrap } from "@/lib/scene";
import { serviceFrame, vintage, serviceDuration, HEIGHT, WIDTH } from "@/lib/service";
import { engrave } from "@/lib/etching";
import { crystal } from "@/lib/refraction";
import { intent, snap } from "@/lib/gestures";
import { useSwipe } from "@/lib/useSwipe";
import { decanter } from "@/lib/decanter";

const wines=dataSet.wines,count=wines.length;
const delta=(x:number)=>wrap(x+count/2,count)-count/2;
type Selection={i:number;turn:number;replay?:boolean};
function usePour(selection:Selection){
  const root=useRef<HTMLElement>(null);
  const lens=useRef<ReturnType<typeof crystal>|undefined>(undefined);
  useLayoutEffect(()=>{
    const canvas=root.current!.querySelector<HTMLCanvasElement>(".pour")!;
    const lost=(e:Event)=>{e.preventDefault();lens.current=null;canvas.dispatchEvent(new Event("replate"))};
    canvas.addEventListener("webglcontextlost",lost);
    return ()=>{canvas.removeEventListener("webglcontextlost",lost);lens.current?.dispose();lens.current=undefined};
  },[]);
  const setup=useCallback((el:HTMLElement,reduced:boolean)=>{
    const gpu=el.querySelector<HTMLCanvasElement>(".pour")!,cpu=el.querySelector<HTMLCanvasElement>(".decant")!;
    const art=el.querySelector<HTMLImageElement>(".vault img")!;
    const img=el.querySelectorAll<HTMLImageElement>(".bottle-slot img")[selection.i];
    const {id}=wines[selection.i];
    const duration=serviceDuration(id);
    const print=el.querySelector<HTMLCanvasElement>(".etching")!;
    const portrait=matchMedia("(max-aspect-ratio:1/1)");
    const press=()=>{
      if(!art.naturalWidth||!art.offsetWidth)return;
      const scale=Math.min(devicePixelRatio*1.28,portrait.matches?1.8:2.1,2210/art.offsetWidth);
      const w=Math.round(art.offsetWidth*scale),h=Math.round(art.offsetHeight*scale);
      if(!h||print.width===w&&print.height===h)return;
      print.width=w;print.height=h;
      const ctx=print.getContext("2d",{willReadFrequently:true});
      if(ctx)engrave(ctx,art,w,h,portrait.matches);
    };
    let canvas=gpu,fallback:Awaited<ReturnType<typeof decanter>>|undefined;
    let frame=0,previous=0,started=false,ready=false,near=false,disposed=false,prepared=false;
    let t=reduced&&!selection.replay?duration:0,progress=0,painted=-1;
    const render=()=>{
      if(!ready||disposed||t===painted||!near)return;
      painted=t;
      const f=serviceFrame(id,t);
      // A quieter push-in between servings on portrait screens. The pivot
      // is the projection of the foot and stays in contact with the ink.
      canvas.style.setProperty("--lift",String(f.lift));
      if(fallback)fallback(f,img);else lens.current?.draw(f,art,img);
    };
    const tick=(now:number)=>{
      frame=0;
      if(!near||disposed||document.hidden||!ready)return;
      const dt=previous?Math.min(now-previous,75):0;
      if(!previous||dt>=15){
        previous=now;t=Math.min(duration,t+dt/1000);render();
      }
      if(t<duration)frame=requestAnimationFrame(tick);
    };
    const wake=()=>{
      if(!near||!ready||disposed||document.hidden||t>=duration)return;
      if(!started&&(selection.turn||progress>.325))started=true;
      if(started&&!frame)frame=requestAnimationFrame(tick);
    };
    const resize=()=>{
      press();
      const compact=portrait.matches&&canvas.offsetWidth<800;
      const width=Math.min(compact?960:1230,Math.round(canvas.offsetWidth*Math.min(devicePixelRatio*1.7,compact?2:2.4)));
      if(width>0&&canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*HEIGHT/WIDTH)}
      if(ready&&!fallback)lens.current?.calibrate(art);
      painted=-1;render();
    };
    const prepare=async()=>{
      if(disposed||prepared)return;
      prepared=true;img.loading="eager";art.loading="eager";
      await Promise.allSettled([art.decode(),img.decode()]);
      if(disposed||!img.naturalWidth)return;
      if(lens.current===undefined)lens.current=art.naturalWidth?crystal(gpu):null;
      if(!lens.current){
        fallback=await decanter(cpu,vintage(id));
        if(disposed)return;
        canvas=cpu;
      }
      gpu.hidden=canvas!==gpu;cpu.hidden=canvas!==cpu;
      gpu.dataset.renderer=fallback?"canvas":"webgl2";
      ready=true;resize();wake();
    };
    const restore=()=>{prepared=ready=false;void prepare()};
    const visibility=()=>{previous=0;wake()};
    gpu.addEventListener("replate",restore);
    art.addEventListener("load",resize);
    document.addEventListener("visibilitychange",visibility);
    // Prepare the texture uploads and engraving ahead of the visible frame.
    // The animation clock itself only runs while the glass is in view.
    const warm=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      warm.disconnect();void prepare();
    },{rootMargin:"320px 0px"});
    warm.observe(print);
    let lastSize="";
    return {paint(p:number,w:number,h:number){
      progress=p;near=p>0&&p<1;
      if(!near){
        cancelAnimationFrame(frame);frame=0;previous=0;
        if(p===0&&!reduced){started=false;t=0;painted=-1}
        return;
      }
      if(!prepared)void prepare();
      if(lastSize!==w+":"+h){lastSize=w+":"+h;resize()}
      render();wake();
    },dispose(){
      disposed=true;warm.disconnect();cancelAnimationFrame(frame);gpu.removeEventListener("replate",restore);
      art.removeEventListener("load",resize);document.removeEventListener("visibilitychange",visibility);
    }};
  },[selection]);
  useScene(root,setup);
  return root;
}

export function WineFan({lang}:{lang:Language}){
  const [selection,set]=useState<Selection>({i:5,turn:0});
  const reduced=useReducedMotion();
  const root=usePour(selection);
  const pane=useRef<HTMLDivElement>(null);
  const slots=useRef<HTMLButtonElement[]>([]);
  const offset=useRef(5),tween=useRef(0);
  const hand=useRef({pitch:1,from:5,pos:5,rail:false,dragging:false});
  useLayoutEffect(()=>{
    slots.current=Array.from(pane.current!.querySelectorAll<HTMLButtonElement>(".bottle-slot"));
  },[]);
  const t=(it:string,en:string)=>local(lang,it,en);
  const {i}=selection;
  const wine=wines[i];
  const choose=(n:number,replay=false)=>set(s=>({i:wrap(n,count),turn:s.turn+1,replay}));
  const place=useCallback((pos:number)=>{
    offset.current=pos;
    slots.current.forEach((el,n)=>{
      const step=delta(n-pos),distance=Math.abs(step);
      const faded=ease(3.12,3.85,distance);
      el.style.transform="translateX("+(-50+step*100)+"%) scale("+(1-.245*ease(0,1.05,distance)-.18*ease(.9,3.65,distance))+")";
      el.style.opacity=String((1-.34*ease(0,3.4,distance))*(1-faded));
      el.style.pointerEvents=faded>.97?"none":"";
    });
  },[]);
  const settle=useCallback((n:number)=>{
    cancelAnimationFrame(tween.current);tween.current=0;
    const start=performance.now(),from=offset.current,dist=delta(n-from);
    if(reduced||Math.abs(dist)<.001){place(n);return}
    const step=(now:number)=>{
      const u=Math.max(0,Math.min(1,(now-start)/(320+Math.abs(dist)*48)));
      place(from+dist*(1-(1-u)**3.6));
      if(u<1)tween.current=requestAnimationFrame(step);
      else {tween.current=0;place(n)}
    };
    tween.current=requestAnimationFrame(step);
  },[place,reduced]);
  useLayoutEffect(()=>{settle(i);return ()=>cancelAnimationFrame(tween.current)},[i,settle,selection.turn]);
  const move=(e:KeyboardEvent,focus=false)=>{
    if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
    e.preventDefault();
    const next=e.key==="Home"?0:e.key==="End"?count-1:wrap(i+(e.key==="ArrowLeft"?-1:1),count);
    choose(next);
    if(focus)slots.current[next]?.focus({preventScroll:true});
  };
  useSwipe(pane,{
    step:dir=>set(s=>({i:wrap(s.i+dir,count),turn:s.turn+1})),
    start(origin){
      cancelAnimationFrame(tween.current);tween.current=0;
      const a=hand.current;
      a.rail=!!origin.closest(".wine-rail");
      a.pitch=Math.max(1,slots.current[0]?.offsetWidth||1);
      a.pos=a.from=offset.current;a.dragging=true;
    },
    drag(dx){
      const a=hand.current;
      a.pos=a.from+(a.rail?dx/a.pitch:Math.tanh(dx/Math.max(92,a.pitch*.8)));
      if(!tween.current)tween.current=requestAnimationFrame(()=>{
        tween.current=0;
        if(a.dragging)place(a.pos);
      });
    },
    end(dx,v,cancelled){
      const a=hand.current;a.dragging=false;
      const home=Math.round(a.from+delta(i-a.from));
      const n=a.rail?snap(a.from,dx,v,a.pitch,home):i+intent(dx,v);
      if(cancelled||wrap(n,count)===i)settle(i);
      else choose(n);
    }
  });
  return <section ref={root} className="cellar" data-chapter="cellar" data-vintage={vintage(wine.id)} id="cantina" tabIndex={-1} aria-labelledby="cellar-title">
    <div className="wine-browser" ref={pane}>
      <div className="cellar-window" data-form="cellar" data-stage="pour">
        <div className="vault" aria-hidden="true">
          <img alt="" width="2172" height="724" src="/media/art/incisione.webp" loading="lazy" decoding="async" draggable={false}/>
          <canvas width="1" height="1" className="etching"/>
        </div>
        <Dust count={16}/>
        <h2 id="cellar-title">{t("La","The")} <i>{t("cantina","cellar")}</i></h2>
        <canvas width="1" height="1" aria-hidden="true" className="pour"/>
        <canvas width="1" height="1" aria-hidden="true" className="decant" hidden/>
        <button type="button" className="circle wine-step wine-prev" aria-controls="cellar-selection"
          aria-label={t("Vino precedente","Previous wine")} onKeyDown={e=>move(e)} onClick={()=>choose(i-1)}><ChevronLeft/></button>
        <button type="button" className="wine-gesture" aria-label={t("Versa nel calice","Pour into the glass")+" · "+wine.name} onKeyDown={e=>move(e)}
          onClick={()=>choose(i,true)}/>
        <button type="button" className="circle wine-step wine-next" aria-controls="cellar-selection"
          aria-label={t("Vino successivo","Next wine")} onKeyDown={e=>move(e)} onClick={()=>choose(i+1)}><ChevronRight/></button>
      </div>
      <div className="cellar-copy" data-form="type" data-delay="-0.46">
        <div id="cellar-selection" className="bottle-caption" aria-live="polite" aria-atomic="true">
          {wines.map((w,index)=><div key={w.id} aria-hidden={i!==index}>
            <h3>{w.name}</h3><p className="maker">{w.maker}</p>
          </div>)}
        </div>
        <div className="wine-rail" role="group" aria-label={t("Vini della casa","Wine selection")} onKeyDown={e=>move(e,true)}>
          {wines.map((w,n)=><button type="button" className="bottle-slot" key={w.id} aria-label={w.name+" · "+w.maker}
            tabIndex={i===n?0:-1} onClick={()=>choose(n)} aria-pressed={i===n}>
            <img src={w.picture} alt="" draggable="false" width={540} height={1400} loading="lazy" decoding="async"/>
          </button>)}
        </div>
      </div>
    </div>
  </section>;
}
