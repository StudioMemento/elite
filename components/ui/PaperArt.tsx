import {useLayoutEffect,useRef} from "react";
import {useReducedMotion} from "framer-motion";
import {impression,impressions,type Print} from "@/lib/impression";
import type {Nature} from "@/lib/nature";
import {workshop} from "@/lib/workshop";
import {followScroll} from "@/lib/timeline";
import {clamp,ease} from "@/lib/math";
import { pagePosition, pageHeight, watchViewport } from "@/lib/continuity";

type Study=Exclude<Print,"portal">|Nature;
const frames=new Set<Study>(["dinner","cellar","oval","print","film"]);
const stills=new Set<Study>(["chair","sprig","seal","rosette","flourish"]);

export function PaperArt({kind,className=""}:{kind:Study;className?:string}){
  const ref=useRef<HTMLCanvasElement>(null),reduced=!!useReducedMotion();
  useLayoutEffect(()=>{
    const canvas=ref.current!;
    const press=impressions.has(kind)?impression(canvas):null;
    const art=workshop(canvas);
    const flight=kind==="dawn"||kind==="dusk"||kind==="hills";
    const opening=kind==="dawn"||kind==="vine"||kind==="flourish";
    const intro=kind==="flourish"||kind==="vine";
    const frame=frames.has(kind);
    const anchor=(kind==="wheel"?canvas.closest<HTMLElement>(".guest-stage"):
      opening?canvas.closest<HTMLElement>(".prologue-stage"):kind==="dusk"?canvas.closest<HTMLElement>(".contacts"):null)??canvas;
    let top=0,w=0,h=0,height=0,view=0,previous="",inside=false,raf=0,last=0;
    let y=0,detach:(()=>void)|undefined;
    const began=performance.now();
    function draw(now=performance.now()){
      if(!w||!h||!inside)return;
      const passed=y+view-top;
      const u=clamp(passed/(view+height)),hero=clamp(y/view);
      const age=Math.max(0,(now-began)/1000);
      const entry=frame?Math.min(view*.638,height*.73+view*.19):
        kind==="rosette"?Math.min(view*.08,54):Math.min(view*.5,view*.225+height*.81);
      let p=ease(.01,1,passed/entry),t=u;
      if(opening){
        p=kind==="vine"?(.765+.235*ease(.02,.46,hero))*(.46+.54*ease(0,1.42,age)):
          kind==="flourish"?ease(.27,1.74,age):hero;
        t=hero;
      }
      if(kind==="orbit"||kind==="wheel")p=ease(.075,.46,u);
      if(kind==="dusk")t=ease(0,1,passed/height);
      if(kind==="events"||kind==="dish")p=ease(.03,.41,u);
      if(reduced){p=1;t=.54}
      if(press||stills.has(kind))t=0;
      const clock=flight&&!reduced&&!document.hidden?Math.floor(age*30)/30:0;
      const key=Math.round(p*640)+"/"+Math.round(t*122)+"/"+clock;
      if(key===previous)return;
      previous=key;
      if(press)press.show(kind as Print,w,h,p);
      else art.paint(kind as Nature,w,h,p,t,clock,reduced);
    }
    function tick(now:number){
      raf=0;if(!inside||reduced||document.hidden)return;
      // Stop repainting the birds while only the bottom of the hills is visible.
      if(kind==="dawn"&&y>view*.69)return;
      if(now-last>31){draw(now);last=now}
      if(flight||intro&&now-began<1860)raf=requestAnimationFrame(tick);
    }
    function wake(){
      if(inside&&(flight||intro)&&!reduced&&!raf&&!document.hidden)raf=requestAnimationFrame(tick);
    }
    const measure=()=>{
      if(!inside)return;
      const box=pagePosition(anchor);
      if(previous&&w===canvas.offsetWidth&&h===canvas.offsetHeight&&top===box.top&&height===box.height&&view===pageHeight())return;
      w=canvas.offsetWidth;h=canvas.offsetHeight;
      top=box.top;height=box.height;view=pageHeight();y=window.scrollY;
      previous="";draw();
    };
    const ro=new ResizeObserver(measure);
    let unwatch=()=>{};
    const sleep=()=>{
      cancelAnimationFrame(raf);raf=0;detach?.();detach=undefined;
      ro.disconnect();art.stop();press?.release();previous="";
      unwatch();
      document.removeEventListener("visibilitychange",wake);
    };
    const vis=new IntersectionObserver(([entry])=>{
      inside=entry.isIntersecting;
      if(!inside){sleep();return}
      measure();ro.observe(canvas);ro.observe(document.body);
      document.addEventListener("visibilitychange",wake);
      unwatch=watchViewport(measure);
      detach=followScroll(pos=>{y=pos;if(!flight)draw();else if(kind==="dawn"&&y<=view*.69)wake()});
      wake();
    },{rootMargin:"14% 0px"});
    vis.observe(canvas);
    return ()=>{sleep();vis.disconnect()};
  },[kind,reduced]);
  return <canvas width="1" height="1" data-study={kind} aria-hidden="true" ref={ref} className={"paper-art "+className}/>;
}
