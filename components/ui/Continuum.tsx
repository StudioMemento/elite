import {followScroll} from "@/lib/timeline";
import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { pagePosition } from "@/lib/continuity";
import { clamp,ease } from "@/lib/scene";
import { brush, cubic, type Brush, type Dye } from "@/lib/pigment";
import { CopperTrail } from "./Atelier";
import { lettering } from "@/lib/lettering";
import { daylight } from "@/lib/daylight";

// From one physical object to the next. Two handles describe the hand's
// direction as it leaves the first object and approaches the next one.
const ribbons:[string,string,number,number,Dye][]=[
  [".album-tools",".house-copy",-.95,.53,"ochre"],
  [".house-copy",".chair",1.33,-.91,"straw"],
  [".chair",".brigade-title",-.22,-1.27,"copper"],
  [".brigade-note",".dining-photo",-.81,.69,"honey"],
  [".dining-photo",".section-lead .chapter-art",.52,-.96,"straw"],
  [".course-road",".book",.24,1.06,"honey"],
  [".book",".cellar-window",-.52,.80,"copper"],
  [".cellar-copy",".event-picture",.87,-.66,"wine"],
  [".event-picture",".guest-stage",-.25,-1.13,"wine"],
  [".guest-stage",".studio .phrasing",.96,-.66,"copper"],
  [".social-reel",".villa-mark",-.69,1.18,"ochre"]
];
function gesture(x:number,to:number,h:number,left:number,right:number){
  const dx=to-x,range=Math.min(70,h*.37);
  const a={x,y:0},b={x:to,y:h};
  if(Math.abs(dx)>60){
    const l=.16+Math.abs(left)*.13,r=.18+Math.abs(right)*.12;
    return cubic(a,{x:x+dx*l,y:h*(.66+left*.33)},
      {x:to-dx*r,y:h*(.29+right*.29)},b);
  }
  return cubic(a,{x:x+left*range,y:h*.24},{x:to+right*range,y:h*.73},b);
}

// All distances come from normal flow. No section is moved, covered, frozen or
// hidden by the controller. Reverse scrolling uses the same local coordinates.
export function Continuum(){
  const root=useRef<HTMLDivElement>(null);
  const reduced=!!useReducedMotion();
  useLayoutEffect(()=>{
    const plane=root.current!;
    const paper=daylight(plane,reduced);
    const script=lettering(reduced);
    const mast=document.querySelector<HTMLElement>(".mast")!;
    let underInk:{from:number;to:number}[]=[];
    const ink=Array.from(document.querySelectorAll<HTMLCanvasElement>(".vine-link"));
    const forms=Array.from(document.querySelectorAll<HTMLElement>("[data-form]"),node=>({
      node,top:0,height:0,last:NaN,delay:Number(node.dataset.delay)||0,
      long:["print","book","card","cellar","chair"].includes(node.dataset.form!)
    }));
    const strokes=ink.map((node,i)=>({node,line:null as Brush|null,
      route:ribbons[i],top:0,length:0,key:"",last:NaN}));
    let h=0,width=0,previous=NaN;
    const paint=(y=window.scrollY)=>{
      if(previous===y||!h)return;
      previous=y;
      paper.paint(y);script.paint(y);
      mast.classList.toggle("over-dark",underInk.some(({from,to})=>y>from&&y<to));
      for(const obj of forms){
        const {node,top,height,delay,long}=obj;
        const passed=y+h-top;
        const portion=clamp(passed/(h+height));
        if(portion===obj.last)continue;
        obj.last=portion;
        const duration=long?Math.min(h*.63,height*.68+h*.16):Math.min(h*.39,height*.64+h*.16);
        const first=delay*h*.68;
        const joined=reduced?1:ease(first,first+duration,passed);
        const settled=reduced?1:ease(first+h*.058,first+duration+h*.067,passed);
        const departure=reduced?0:ease(h+height*.56,h+height,passed);
        const style=node.style;
        style.setProperty("--draw",joined.toFixed(4));
        style.setProperty("--rise",(1-joined).toFixed(4));
        style.setProperty("--late",(1-settled).toFixed(4));
        style.setProperty("--leave",departure.toFixed(4));
        if(!reduced&&node.dataset.form!=="type")style.setProperty("--drift",(portion*2-1).toFixed(3));
      }
      for(const s of strokes){
        const amount=reduced?1:ease(0,s.length+Math.min(144,h*.175),y+h*.88-s.top);
        if(amount===0)s.line?.anticipate(s.top<y+h*1.7);
        if(amount===s.last||s.length<23)continue;
        s.last=amount;
        s.line?.paint(amount,reduced);
      }
    };
    const measure=()=>{
      h=window.innerHeight;width=document.documentElement.clientWidth;
      const mid=mast.offsetHeight*.5;
      underInk=Array.from(document.querySelectorAll<HTMLElement>(".panorama,.villa-album,.chef-stage"),el=>{
        const {top,height}=pagePosition(el);
        const [start,end]=el.matches(".panorama")?[.66,.97]:
          el.matches(".villa-album")?[.22,.70]:[.015,.985];
        return {from:top+height*start-mid,to:top+height*end-mid};
      });
      const narrow=width<821||width/h<.85;
      paper.measure(width,h);script.measure();
      const measured=forms.map(obj=>pagePosition(obj.node));
      forms.forEach((obj,i)=>{
        const {top,height}=measured[i];
        obj.top=top;obj.height=height;obj.last=NaN;
      });
      const bounds=(selector:string)=>pagePosition(document.querySelector<HTMLElement>(selector)!);
      // Target the real edge of the print. Its companion text column can be
      // taller on desktop, while on a phone the copy follows the print.
      const narrowExit:Record<string,string>={
        ".chair":".history .chair+.phrasing",".dining-photo":".philosophy>.phrasing",
        ".event-picture":".events-inner",
      };
      const coords=strokes.map(({route:[from,to]})=>{
        const a=bounds(narrow&&narrowExit[from]||from);
        const b=bounds(narrow&&to===".chair"?".history .phrasing:first-child":to);
        const x=Math.round(a.left+.5*a.width),finish=Math.round(b.left+.5*b.width);
        const top=a.top+a.height+(from===".course-road"?0:12);
        const length=b.top-top-(to===".book"?5:12);
        return {top,length,x,finish};
      });
      coords.forEach(({top,length,x,finish},i)=>{
        const s=strokes[i];
        const stamp=[top,length,x,finish,width,devicePixelRatio].join("-");
        if(s.key===stamp)return;
        s.line?.dispose();s.line=null;
        s.key=stamp;s.top=top;s.length=length;s.last=NaN;
        s.node.style.display=length<23?"none":"block";
        if(length<23)return;
        const [,,left,right,dye]=s.route;
        const curve=gesture(x,finish,length,left,right);
        const scale=Math.min(1.02,Math.max(.58,width/1360),.43+Math.hypot(finish-x,length)/340);
        s.line=brush(s.node,t=>{const p=curve(t);return {x:p.x,y:top+p.y}},
          {seed:17+i*11,kind:"join",dye,scale});
      });
      previous=NaN;paint();
    };
    const proximity=new IntersectionObserver(entries=>{
      for(const e of entries)e.target.classList.toggle("in-view",e.isIntersecting);
    },{rootMargin:"12% 0px"});
    document.querySelectorAll(".wine-browser,.private-events,.chef-stage,.guest-stage,.villa-album,.contacts,.philosophy").forEach(s=>proximity.observe(s));
    const observer=new ResizeObserver(measure);
    document.querySelectorAll("[data-chapter],.villa-album,.brigade-note,.course-road,.social-reel").forEach(s=>observer.observe(s));
    observer.observe(document.body);
    measure();
    const detach=followScroll(paint);
    window.addEventListener("resize",measure);
    window.addEventListener("pageshow",measure);
    return ()=>{
      observer.disconnect();proximity.disconnect();paper.dispose();script.release();
      strokes.forEach(s=>s.line?.dispose());
      detach();
      window.removeEventListener("resize",measure);
      window.removeEventListener("pageshow",measure);
    };
  },[reduced]);
  return <>
    <div ref={root} className="continuum" aria-hidden="true">
      <canvas className="paper-light"/>
      <div className="paper-fibre"/>
    </div>
    <CopperTrail/>
    <div className="vine-links" aria-hidden="true">
      {ribbons.map((_,i)=><canvas key={i} width="1" height="1" className="vine-link"/>)}
    </div>
  </>;
}
