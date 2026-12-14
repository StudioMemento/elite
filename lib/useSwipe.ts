import { useLayoutEffect, useRef, type RefObject } from "react";
import { bindSwipe, intent, type Swipe } from "./gestures";

// Retain the same listeners and trackpad history across React renders.
// A selection must not reset the inertia gate or rebind mid-drag.
export function useSwipe(ref:RefObject<HTMLElement|null>,actions:Swipe){
  const latest=useRef(actions);
  useLayoutEffect(()=>{latest.current=actions});
  useLayoutEffect(()=>{
    const node=ref.current;
    if(node)return bindSwipe(node,()=>latest.current);
  },[ref]);
}

// Give a single-page surface a small, reversible amount of movement. Only
// the selected layer follows the finger. A tap never creates a new layer.
export function usePageSwipe(ref:RefObject<HTMLElement|null>,step:Swipe["step"],
    layer:(origin:Element,node:HTMLElement)=>HTMLElement|null,still:boolean){
  const gesture=useRef<{el:HTMLElement|null;raf:number;dx:number;width:number;origin:Element|null}>({el:null,raf:0,dx:0,width:0,origin:null});
  const g=gesture.current;
  const settle=useRef(0);
  const reset=()=>{
    cancelAnimationFrame(g.raf);g.raf=0;
    g.el?.style.removeProperty("--pull");g.el?.removeAttribute("data-drag");
    g.el=null;
  };
  useSwipe(ref,{
    step,
    start(origin){
      g.width=ref.current!.clientWidth;
      reset();g.origin=origin;
      clearTimeout(settle.current);
      ref.current?.removeAttribute("data-return");
      if(still)return;
      g.el=layer(origin,ref.current!);
      g.el?.setAttribute("data-drag","");
    },
    drag(dx){
      if(!g.el)return;
      g.dx=dx;
      if(!g.raf)g.raf=requestAnimationFrame(()=>{
        g.raf=0;
        g.el?.style.setProperty("--pull",(-22*Math.tanh(g.dx/104)).toFixed(2)+"px");
      });
    },
    end(dx,v,cancelled){
      const el=g.el;
      if(el&&el===ref.current){
        el.setAttribute("data-return","");
        settle.current=window.setTimeout(()=>el.removeAttribute("data-return"),320);
      }
      reset();
      const direction=intent(dx,v,g.width);
      if(!cancelled&&direction&&g.origin)step(direction,g.origin);
      g.origin=null;
    }
  });
  useLayoutEffect(()=>()=>{clearTimeout(settle.current);reset()},[]);
}
