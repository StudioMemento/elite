import { ChevronLeft, ChevronRight } from "@/components/ui/Chisels";
import { Dust } from "@/components/ui/Atelier";
import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { dataSet, local, type Language } from "@/lib/locale";
import { ease, useScene, wrap } from "@/lib/scene";
import { serviceFrame, vintage, serviceDuration, HEIGHT, WIDTH } from "@/lib/service";
import { engrave } from "@/lib/etching";
import { crystal } from "@/lib/refraction";
import { decanter } from "@/lib/decanter";

const wines=dataSet.wines,count=wines.length;
const delta=(x:number)=>wrap(x+count/2,count)-count/2;
type Drag={node:HTMLElement,id:number,x:number,y:number,offset:number,from:number};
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
    const press=()=>{
      if(!art.naturalWidth||!art.offsetWidth)return;
      const scale=Math.min(devicePixelRatio*1.28,2.1,2210/art.offsetWidth);
      const w=Math.round(art.offsetWidth*scale),h=Math.round(art.offsetHeight*scale);
      if(!h||print.width===w&&print.height===h)return;
      print.width=w;print.height=h;
      const ctx=print.getContext("2d",{willReadFrequently:true});
      if(ctx)engrave(ctx,art,w,h,matchMedia("(max-aspect-ratio:1/1)").matches);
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
      const width=Math.min(1230,Math.round(canvas.offsetWidth*Math.min(devicePixelRatio*1.7,2.4)));
      if(width>0&&canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*HEIGHT/WIDTH)}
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
      disposed=true;cancelAnimationFrame(frame);gpu.removeEventListener("replate",restore);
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
  const drag=useRef<Drag|null>(null),offset=useRef(5),tween=useRef(0);
  const suppress=useRef(false);
  const t=(it:string,en:string)=>local(lang,it,en);
  const {i}=selection;
  const wine=wines[i];
  const choose=(n:number,replay=false)=>set(s=>({i:wrap(n,count),turn:s.turn+1,replay}));
  const place=useCallback((pos:number)=>{
    offset.current=pos;
    root.current?.querySelectorAll<HTMLButtonElement>(".bottle-slot").forEach((el,n)=>{
      const step=delta(n-pos),distance=Math.abs(step);
      const faded=ease(3.12,3.85,distance);
      el.style.transform="translateX("+(-50+step*100)+"%) scale("+(1-.245*ease(0,1.05,distance)-.18*ease(.9,3.65,distance))+")";
      el.style.opacity=String((1-.34*ease(0,3.4,distance))*(1-faded));
      el.style.pointerEvents=faded>.97?"none":"";
    });
  },[root]);
  const settle=useCallback((n:number)=>{
    cancelAnimationFrame(tween.current);
    const start=performance.now(),from=offset.current,dist=delta(n-from);
    if(reduced||Math.abs(dist)<.001){place(n);return}
    const step=(now:number)=>{
      const u=Math.min(1,(now-start)/(430+Math.abs(dist)*56));
      place(from+dist*(1-(1-u)**3.6));
      if(u<1)tween.current=requestAnimationFrame(step);
      else place(n);
    };
    tween.current=requestAnimationFrame(step);
  },[place,reduced]);
  useLayoutEffect(()=>{settle(i);return ()=>cancelAnimationFrame(tween.current)},[i,settle,selection.turn]);
  const move=(e:KeyboardEvent,focus=false)=>{
    if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
    e.preventDefault();
    const next=e.key==="Home"?0:e.key==="End"?count-1:wrap(i+(e.key==="ArrowLeft"?-1:1),count);
    choose(next);
    if(focus)root.current?.querySelectorAll<HTMLButtonElement>(".bottle-slot")[next]?.focus({preventScroll:true});
  };
  const handlers={
    onPointerDown(e:PointerEvent<HTMLElement>){
      if(!e.isPrimary||e.button!==0)return;
      suppress.current=false;
      const node=e.currentTarget;
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,node,offset:root.current!.querySelector<HTMLElement>(".bottle-slot")!.offsetWidth,from:offset.current};
    },
    onPointerMove(e:PointerEvent<HTMLElement>){
      const a=drag.current;if(!a||e.pointerId!==a.id)return;
      if(e.buttons===0){drag.current=null;settle(i);return}
      const dx=e.clientX-a.x;
      if(!suppress.current){
        if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-a.y))return;
        a.node.setPointerCapture(e.pointerId);suppress.current=true;cancelAnimationFrame(tween.current);
      }
      place(a.from-dx/a.offset);
    },
    onPointerUp(e:PointerEvent<HTMLElement>){
      const a=drag.current;drag.current=null;if(!a||e.pointerId!==a.id)return;
      const dx=a.x-e.clientX;
      if(Math.abs(dx)>Math.min(a.offset*.31,36)&&Math.abs(dx)>Math.abs(a.y-e.clientY)){
        suppress.current=true;choose(i+Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx)/a.offset)));
      }else if(suppress.current)settle(i);
    },
    onPointerCancel(){drag.current=null;settle(i)}
  };
  return <section ref={root} className="cellar" data-chapter="cellar" data-vintage={vintage(wine.id)} id="cantina" tabIndex={-1} aria-labelledby="cellar-title">
    <div className="wine-browser">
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
          onClick={e=>{if(!suppress.current||e.detail===0)choose(i,true)}} {...handlers}/>
        <button type="button" className="circle wine-step wine-next" aria-controls="cellar-selection"
          aria-label={t("Vino successivo","Next wine")} onKeyDown={e=>move(e)} onClick={()=>choose(i+1)}><ChevronRight/></button>
      </div>
      <div className="cellar-copy" data-form="type" data-delay="-0.46">
        <div id="cellar-selection" className="bottle-caption" aria-live="polite" aria-atomic="true">
          {wines.map((w,index)=><div key={w.id} aria-hidden={i!==index}>
            <h3>{w.name}</h3><p className="maker">{w.maker}</p>
          </div>)}
        </div>
        <div className="wine-rail" role="group" aria-label={t("Vini della casa","Wine selection")} onKeyDown={e=>move(e,true)} {...handlers}>
          {wines.map((w,n)=><button type="button" className="bottle-slot" key={w.id} aria-label={w.name+" · "+w.maker}
            tabIndex={i===n?0:-1} onClick={e=>{if(!suppress.current||e.detail===0)choose(n)}} aria-pressed={i===n}>
            <img src={w.picture} alt="" draggable="false" width={540} height={1400} loading="lazy" decoding="async"/>
          </button>)}
        </div>
      </div>
    </div>
  </section>;
}
