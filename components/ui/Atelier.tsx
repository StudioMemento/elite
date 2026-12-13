import {PaperArt} from "@/components/ui/PaperArt";
import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { clamp } from "@/lib/scene";

// These specks belong to the window or photograph, never to the page.
export function Dust({count=13}:{count?:number}){
  return <div className="window-dust" aria-hidden="true">
    {Array.from({length:count},(_,i)=><i key={i} style={{
      left:(7+i*47%85)+"%",top:(14+i*31%79)+"%",
      width:(1.3+(i*41%11)*.19)+"px",
      animationDuration:(5.6+i%7*.92)+"s",animationDelay:-(i*3.86)+"s",
      "--dx":(i%2?1:-1)*(8+i%6*5)+"px"
    } as CSSProperties}/>)}
  </div>;
}

export function StillLife({art}:{art:"noce"|"uva"|"platano"|"filari"}){
  return <div aria-hidden="true" className={"still-life "+art} data-form="botany">
    {art==="filari"&&<img alt="" src="/media/art/filari.webp" loading="lazy" decoding="async" draggable={false}/>}
    <PaperArt kind={art}/>
    {art==="filari"&&<PaperArt kind="hills" className="over-hills"/>}
  </div>;
}
export function Rosette(){
  return <PaperArt kind="rosette" className="rosette"/>;
}

type Speck={x:number;y:number;vx:number;vy:number;born:number;size:number;spin:number};

// Fine pointer only. A 320px swatch follows the tip of the pen and clears
// when the last particle falls. The native pointer remains fully visible.
export function CopperTrail(){
  const ref=useRef<HTMLCanvasElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const canvas=ref.current!;
    const fine=window.matchMedia("(any-hover:hover) and (any-pointer:fine)");
    if(reduced||!fine.matches)return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const ratio=Math.min(1.5,devicePixelRatio||1);
    canvas.width=canvas.height=320*ratio;
    ctx.scale(ratio,ratio);
    let x=0,y=0,lastX=0,lastY=0,last=0,frame=0,count=0;
    let surface:HTMLElement|null=null,lit:HTMLElement|null=null,pending=false;
    const dust:Speck[]=[];
    const glow=ctx.createRadialGradient(0,0,0,0,0,24);
    glow.addColorStop(0,"#ce813371");glow.addColorStop(.36,"#ebb97458");glow.addColorStop(1,"#d3b28e00");
    const release=()=>{lit?.style.removeProperty("--pointer-x");lit?.style.removeProperty("--pointer-y");lit=null};
    const draw=(now:number)=>{
      frame=0;
      if(pending&&surface!==lit)release();
      pending=false;
      if(surface){
        const r=surface.getBoundingClientRect();
        lit=surface;
        lit.style.setProperty("--pointer-x",clamp((x-r.left)/r.width).toFixed(3));
        lit.style.setProperty("--pointer-y",clamp((y-r.top)/r.height).toFixed(3));
        surface=null;
      }
      const dx=x-lastX,dy=y-lastY,len=Math.hypot(dx,dy);
      if(len>2&&len<220&&now-last<180){
        const steps=Math.min(7,Math.ceil(len/9));
        for(let i=0;i<steps;i++){
          const k=(i+.5)/steps,a=++count*2.39996;
          dust.push({x:lastX+dx*k,y:lastY+dy*k,vx:Math.cos(a)*16,vy:Math.sin(a)*11-6,
            born:now,size:.85+.48*(count%5),spin:a});
        }
      }
      lastX=x;lastY=y;
      canvas.style.transform="translate3d("+Math.round(x-160)+"px,"+Math.round(y-160)+"px,0)";
      ctx.clearRect(0,0,320,320);
      while(dust.length&&(dust.length>48||now-dust[0].born>635))dust.shift();
      for(const dot of dust){
        const t=clamp((now-dot.born)/635),age=1-t;
        const px=160+dot.x-x+t*(dot.vx+Math.sin(7*t+dot.spin)*11);
        const py=160+dot.y-y+t*(dot.vy+Math.cos(6*t+dot.spin)*14)+t*t*19;
        const alpha=age*clamp((145-Math.hypot(px-160,py-160))/35);
        if(alpha<=0)continue;
        ctx.save();ctx.translate(px,py);
        ctx.globalAlpha=alpha*.26;ctx.fillStyle=glow;
        ctx.fillRect(-24,-24,48,48);
        ctx.globalAlpha=alpha*.86;ctx.fillStyle=dot.size>2.42?"#fff1c0":"#b07537";
        ctx.rotate(dot.spin+t*3);ctx.beginPath();
        ctx.ellipse(0,0,dot.size*age*.59,dot.size*age*1.17,0,0,Math.PI*2);ctx.fill();
        ctx.restore();
      }
      if(dust.length)frame=requestAnimationFrame(draw);
    };
    const point=(e:PointerEvent)=>{
      if(e.pointerType!=="mouse"||!fine.matches||document.querySelector("dialog[open]"))return;
      x=e.clientX;y=e.clientY;
      const now=performance.now();
      if(now-last>180){lastX=x;lastY=y}
      last=now;
      pending=true;surface=(e.target as Element)?.closest<HTMLElement>("[data-lustre]")??null;
      if(!frame)frame=requestAnimationFrame(draw);
    };
    const stop=()=>{surface=null;release();dust.length=0;last=0;cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,320,320)};
    window.addEventListener("pointermove",point,{passive:true});
    document.addEventListener("pointerleave",stop);
    document.addEventListener("visibilitychange",stop);
    window.addEventListener("scroll",release,{passive:true});
    return ()=>{
      stop();window.removeEventListener("pointermove",point);
      document.removeEventListener("pointerleave",stop);
      document.removeEventListener("visibilitychange",stop);
      window.removeEventListener("scroll",release);
    };
  },[reduced]);
  return <canvas className="copper-trail" ref={ref} aria-hidden="true"/>;
}
