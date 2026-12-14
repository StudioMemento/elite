import { useLayoutEffect, type RefObject } from "react";
import { pagePosition, pageHeight, watchViewport } from "./continuity";
import { useReducedMotion } from "framer-motion";

import {followScroll} from "./timeline";
import {clamp} from "./math";
export * from "./math";

// Every picture has its own travel, from its first appearance at the
// bottom of the window until it leaves the top. No chapter holds the page.
export function useScene<T extends HTMLElement>(
  ref: RefObject<T|null>,
  setup: (el:T,reduced:boolean) => {
    paint:(p:number,w:number,h:number)=>void;
    dispose?:()=>void;
  },
) {
  const reduced = !!useReducedMotion();
  useLayoutEffect(()=>{
    const section=ref.current, stage=section?.querySelector<HTMLElement>("[data-stage]");
    if(!section || !stage) return;
    const scene=setup(section,reduced);
    let start=0, range=1, w=0, h=0, previous=-1;
    const draw=(y=window.scrollY)=>{
      const p=clamp((y-start)/range);
      if(previous!==p) {scene.paint(p,w,h); previous=p;}
    };
    const update=(scrollY:number)=>{
      if((previous===1 && scrollY>=start+range) || (previous===0 && scrollY<=start))return;
      draw(scrollY);
    };
    const measure=()=>{
      const box=pagePosition(stage);
      const view=pageHeight();
      const opening=stage.dataset.stage==="opening";
      const nextStart=opening?box.top:box.top-view;
      const nextRange=Math.max(1,opening?2*box.height:box.height+view);
      if(previous>=0&&w===box.width&&h===box.height&&nextStart===start&&nextRange===range)return;
      h=box.height;w=box.width;start=nextStart;range=nextRange;
      previous=-1;draw();
    };
    const ro=new ResizeObserver(measure);
    ro.observe(section);ro.observe(stage);ro.observe(document.body);
    measure();
    const detach=followScroll(update);
    const unwatch=watchViewport(measure);
    return ()=>{ro.disconnect();detach();unwatch();scene.dispose?.()};
  },[ref,setup,reduced]);
}
