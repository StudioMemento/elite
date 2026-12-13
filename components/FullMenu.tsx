import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLenis } from "lenis/react";

import { category, dataSet, dishDescription, dishName, local, type Language } from "@/lib/locale";
import { wrap } from "@/lib/scene";
import { layoutY } from "@/lib/continuity";
import { PlatePrint } from "@/components/ui/PlatePrint";
import { Sprig } from "@/components/ui/Reveal";
import { PrintOutline } from "@/components/ui/Ink";
import { PaperArt } from "@/components/ui/PaperArt";

const ids=["antipasti","primi","secondi","dolci"];
const groups=dataSet.menu;
type Selection={group:number;dish:number};
export function cartaSelection(hash:string):Selection|undefined {
  const id=hash.replace(/^#/,"");
  if(id==="carta")return {group:0,dish:0};
  const categoryId=id.replace(/^carta-/,"");
  const group=ids.indexOf(categoryId);
  if(group>=0)return {group,dish:0};
  if(id.startsWith("carta-")){
    for(const [g,menu] of groups.entries()){
      const dish=menu.items.findIndex(d=>d.id===categoryId);
      if(dish>=0)return {group:g,dish};
    }
  }
}

export function FullMenu({lang}:{lang:Language}){
  const [selection,setSelection]=useState<Selection>(()=>cartaSelection(location.hash)??{group:0,dish:0});
  const [turn,setTurn]=useState<{from:Selection;dir:number;serial:number}|null>(null);
  const tabs=useRef<Array<HTMLButtonElement|null>>([]);
  const dishRefs=useRef<Array<HTMLButtonElement|null>>([]);
  const touch=useRef<{x:number;y:number;plate:boolean}|null>(null);
  const still=!!useReducedMotion();
  const table=useRef<HTMLElement>(null);
  const {scrollYProgress}=useScroll({target:table,offset:["start end","end start"]});
  const rotate=useTransform(scrollYProgress,[0,.4,.6,1],[-2.2,0,0,1.3]);
  const scale=useTransform(scrollYProgress,[0,.39,.61,1],[.94,1,1,.96]);
  const tilt=useTransform(scrollYProgress,[0,.4,.61,1],[6,0,0,-4]);
  const t=(it:string,en:string)=>local(lang,it,en);
  const {group,dish}=selection,items=groups[group].items;

  const lenis=useLenis();
  const near=useInView(table,{margin:"450px 0px"});
  useEffect(()=>{
    if(!near)return;
    for(const item of items){
      const img=new Image();
      img.decoding="async";img.src=item.photo;void img.decode().catch(()=>{});
    }
  },[items,near]);
  const frameBook=()=>{
    const el=table.current;
    if(!el)return;
    const rect=el.querySelector(".spine>.folio>.illustrated")!.getBoundingClientRect();
    const head=document.querySelector(".mast")!.clientHeight;
    // Keep an already framed spread still. When a selection was made on a
    // partially visible sheet, bring the picture clear of the fixed header.
    const visible=Math.min(innerHeight-18,rect.bottom)-Math.max(head,rect.top);
    if(visible>=Math.min(rect.height,innerHeight-head)*.72)return;
    if(lenis)lenis.scrollTo(layoutY(el),{immediate:still,duration:.46});
    else window.scrollTo({top:layoutY(el),behavior:still?"instant":"smooth"});
  };
  const choose=(g:number,n:number,dir=1,categoryLink=false)=>{
    frameBook();
    if(g===group&&n===dish)return;
    setTurn(!still&&g!==group?{from:selection,dir,serial:performance.now()}:null);
    setSelection({group:g,dish:n});
    history.replaceState(history.state,"","#"+(categoryLink?ids[g]:"carta-"+groups[g].items[n].id));
  };
  const page=(dir:number)=>choose(wrap(group+dir,groups.length),0,dir,true);
  const nextDish=(dir:number)=>choose(group,wrap(dish+dir,items.length),dir);
  useEffect(()=>{
    const sync=()=>{const sel=cartaSelection(location.hash);if(sel){setTurn(null);setSelection(sel)}};
    window.addEventListener("hashchange",sync);window.addEventListener("elite:navigate",sync);
    return()=>{window.removeEventListener("hashchange",sync);window.removeEventListener("elite:navigate",sync)};
  },[]);
  const keyTab=(event:KeyboardEvent,i:number)=>{
    const dest:Record<string,number>={ArrowRight:wrap(i+1,groups.length),ArrowLeft:wrap(i-1,groups.length),Home:0,End:groups.length-1};
    if(!(event.key in dest))return;
    const g=dest[event.key];event.preventDefault();choose(g,0,g<i?-1:1,true);tabs.current[g]?.focus({preventScroll:true});
  };
  const keyDish=(event:KeyboardEvent,i:number)=>{
    const dest:Record<string,number>={ArrowDown:wrap(i+1,items.length),ArrowUp:wrap(i-1,items.length),Home:0,End:items.length-1};
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      event.preventDefault();page(event.key==="ArrowLeft"?-1:1);requestAnimationFrame(()=>dishRefs.current[0]?.focus({preventScroll:true}));return;
    }
    if(!(event.key in dest))return;
    const n=dest[event.key];event.preventDefault();choose(group,n);dishRefs.current[n]?.focus({preventScroll:true});
  };

  // The turning sheet is decorative only. The live spread retains keyboard
  // focus, tab state, and the single polite announcement of a dish change.
  const spread=(sel:Selection,copy=false)=>{
    const g=sel.group,n=sel.dish,groupItems=groups[g].items,current=groupItems[n];
    const label=dishName(lang,current.name);
    return <div className="folio">
      <div className="dishes">
        <div className="menu-heading">
          <Sprig/><h2 id={copy?undefined:"carta-title"}>{t("La carta","À la carte")}</h2><Sprig/>
        </div>
        <div className="carta-tabs" role="tablist" aria-label={t("Categorie della carta","Menu categories")}>
          {groups.map((course,i)=><button type="button" role="tab" id={copy?undefined:"tab-"+ids[i]} key={course.group} ref={el=>{if(!copy)tabs.current[i]=el}}
            aria-selected={i===g} aria-controls="carta-panel" tabIndex={i===g?0:-1}
            onClick={()=>i!==g?choose(i,0,i<g?-1:1,true):frameBook()} onKeyDown={e=>keyTab(e,i)}><span>{category(lang,course.group)}</span></button>)}
        </div>
        <div className="dish-index" role="tabpanel" id={copy?undefined:"carta-panel"} aria-labelledby={"tab-"+ids[g]}>
          <ul>{groupItems.map((item,k)=><li key={item.id}>
            <button type="button" ref={el=>{if(!copy)dishRefs.current[k]=el}} className="dish-row" aria-pressed={k===n} onClick={()=>choose(g,k)}
              onKeyDown={e=>keyDish(e,k)} aria-controls="dish-view">
              <em>{dishName(lang,item.name)}</em>
              <span>{dishDescription(lang,item.name,item.description)}</span>
            </button>
          </li>)}</ul>
        </div>
      </div>
      <figure className="illustrated" id={copy?undefined:"dish-view"}>
        <div className="plate-stage">
          <PlatePrint dish={current} alt={label}/>
        </div>
        <figcaption aria-live={copy?"off":"polite"} aria-atomic="true">
          <h3 key={current.id}>{label}</h3>
          <p>{dishDescription(lang,current.name,current.description)}</p>
        </figcaption>
        <div className="folio-ornament" aria-hidden="true"><PaperArt kind="rosette" className="rosette"/></div>
      </figure>
    </div>;
  };
  return <section ref={table} className="full-carta" data-chapter="book" id="carta" tabIndex={-1} aria-labelledby="carta-title">
    <motion.div className="book" data-form="book" data-lustre="" style={still?undefined:{rotate,scale,rotateX:tilt,transformPerspective:1500}} onTouchStart={e=>{touch.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,plate:!!(e.target as Element).closest(".illustrated")}:null}}
        onTouchCancel={()=>{touch.current=null}}
        onTouchEnd={e=>{const origin=touch.current;touch.current=null;if(!origin || !e.changedTouches.length)return;
          const dx=e.changedTouches[0].clientX-origin.x,dy=e.changedTouches[0].clientY-origin.y;
          if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5)(origin.plate?nextDish:page)(dx<0?1:-1);}}>
      <div className="spine">
        {spread(selection)}
        {turn&&!still&&<div className={"turning"+(turn.dir<0?" back":"")} key={turn.serial} inert aria-hidden="true">
          <div className="waiting">{spread(turn.from,true)}</div>
          <div className="sheet" onAnimationEnd={e=>{if(e.target===e.currentTarget)setTurn(null)}}>
            <div className="recto">{spread(turn.from,true)}</div><div className="verso">{spread(selection,true)}</div>
          </div>
        </div>}
      </div>
      <PrintOutline shape="print"/>
    </motion.div>
  </section>;
}
