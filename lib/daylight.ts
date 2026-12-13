import {pagePosition} from "./continuity";
import {ease, mix} from "./scene";

// Each colour study is attached to a physical point on the page.
// The three inks are paper, left-hand reflected light and right-hand shade.
const studies=[
  [".prologue-stage",.72,0xffefd0,0xce9049,0xc58244],
  [".villa-album",.52,0xf9eed6,0xc89873,0xde984d],
  [".history",.47,0xf9f0d9,0xcca258,0xd39870],
  [".chef-stage",.45,0xf9edd7,0xb67558,0xd5a650],
  [".brigade-note",.5,0xf5e6d0,0xd89165,0xac7751],
  [".philosophy",.42,0xffefd3,0xe8a854,0xb97453],
  [".section-lead",.49,0xfaecd3,0xe6a45c,0xcc9468],
  ["#piatto-capesante",.54,0xffeed3,0xe2a451,0xd79163],
  ["#piatto-risotto",.52,0xffefd3,0xc99a5c,0xdb9d39],
  ["#piatto-trota",.54,0xf9efdd,0xb98466,0xe4b381],
  ["#piatto-cervo",.55,0xf6e6d2,0xd99b7c,0xad6c61],
  ["#piatto-gubana",.55,0xfbead2,0xd28a4b,0xc18852],
  [".book",.5,0xf1dfc7,0xaa6745,0x996145],
  [".wine-browser",.52,0xf9e6d2,0xca823a,0xb46e69],
  [".private-events",.48,0xf9e5d1,0xc06857,0xcc8441],
  [".guest-stage",.48,0xfbe9d2,0xd29b54,0xab6664],
  [".social-reel",.48,0xf6e8d6,0xac7762,0xcd914f],
  [".contacts",.72,0xffedc9,0xe39c4f,0xae663a]
] as const;
const cellar=studies.findIndex(s=>s[0]===".wine-browser");
// Compress just the darkest part of the coloured edge, without a hard stop.
const density=(w:number)=>w<=.42?w:.42+.32*(w-.42)/(w-.10);
const rgb=(hex:number)=>[hex>>16,(hex>>8)&255,hex&255];
const inks=studies.map(([, ,ivory,left,right])=>[...rgb(ivory),...rgb(left),...rgb(right)]);
const vintages:Record<string,number[]>={
  Brut:[...rgb(0xffedd0),...rgb(0xd29942),...rgb(0xc9895e)],
  White:[...rgb(0xfaf0d9),...rgb(0xda9d46),...rgb(0xb78a52)],
  Amber:[...rgb(0xfbe8cf),...rgb(0xc47830),...rgb(0xc86d40)],
  Red:[...rgb(0xffefd6),...rgb(0xc68a54),...rgb(0xb67853)],
  Sweet:[...rgb(0xffebc8),...rgb(0xd38428),...rgb(0xc67233)]
};

// A very small, opaque surface. No per-frame textures, DOM reads or full
// resolution shader. The paper grain above it stays at its native resolution.
export function daylight(plane:HTMLElement,reduced:boolean){
  const canvas=plane.querySelector("canvas")!;
  const ctx=canvas.getContext("2d",{alpha:false});
  const cellarSection=document.querySelector<HTMLElement>(".cellar")!;
  const stops=studies.map(([sel,ratio])=>({el:document.querySelector<HTMLElement>(sel)!,ratio,y:0}));
  let w=1,h=1,vh=1,screen=0,frame:ImageData;
  // The leaves are projected into a miniature book of light. Soften their
  // silhouettes once, rather than filtering two viewport-sized surfaces.
  let alive=true;
  const shadows=["platano","noce"].map((branch,index)=>{
    const stamp=document.createElement("canvas");
    stamp.width=88;stamp.height=index?92:50;
    const c=stamp.getContext("2d");
    const picture=new Image();picture.decoding="async";
    picture.onload=()=>{
      if(!alive||!c)return;
      c.filter="brightness(.28) sepia(1) blur(1.7px)";
      c.drawImage(picture,0,0,stamp.width,stamp.height);
      paint(screen);
    };
    picture.src="/media/dettagli/"+branch+".webp";
    return stamp;
  });
  let timer=0,shown=inks[cellar].slice(),mixFrom=shown,started=0;
  let target=vintages[cellarSection.dataset.vintage!]||shown;
  const row=new Float32Array(9);
  const paint=(scroll:number)=>{
    screen=scroll;
    if(!ctx||!frame)return;
    const pixels=frame.data,shift=scroll/vh;
    const phase=reduced?0:shift*.76;
    let s=0,n=0;
    for(let j=0;j<h;j++){
      const v=j/h;
      const at=scroll+vh*(.5+.76*(v-.5));
      while(s<stops.length-2&&at>stops[s+1].y)s++;
      const k=ease(stops[s].y,Math.max(stops[s].y+1,stops[s+1].y),at);
      const a=s===cellar?shown:inks[s], b=s+1===cellar?shown:inks[s+1];
      for(let c=0;c<9;c++)row[c]=mix(a[c],b[c],k);
      const side=.5+.5*Math.sin(phase+v*3.4);
      const edgeA=.34+.29*side,edgeB=.35+.33*(1-side);
      const fold=.08*Math.sin(phase*1.35+v*4.9)+.027*Math.sin(v*9.3-phase);
      const spot=.35+.18*Math.cos(phase*.66)+v*.20;
      const face=v-.5-.22*Math.sin(phase*1.17);
      const pool=.55*face*face;
      for(let i=0;i<w;i++){
        const u=i/w;
        const x=u+fold;
        const l=Math.max(0,1-1.82*x),r=Math.max(0,1.77*x-.76);
        const left=density(l*l*edgeA+.047*side);
        const right=density(r*r*edgeB+.044*(1-side));
        const beam=Math.max(0,1-(u-spot)*(u-spot)*6.7-pool*3);
        const shine=beam*beam;
        const ambient=1-left-right;
        pixels[n++]=row[0]*ambient+row[3]*left+row[6]*right+7*shine;
        pixels[n++]=row[1]*ambient+row[4]*left+row[7]*right+9*shine;
        pixels[n++]=row[2]*ambient+row[5]*left+row[8]*right+8*shine;
        pixels[n++]=255;
      }
    }
    ctx.putImageData(frame,0,0);
    const drift=-Math.sin(phase*.91)*.14,sway=Math.sin(phase)*.28;
    const compact=w/h<1;
    const dx=Math.sin(phase*.72)*.15,dy=Math.cos(phase)*.11;
    ctx.save();ctx.scale(w,h);
    const pool=ctx.createRadialGradient(.425+dx,.44+dy,0,.425+dx,.44+dy,.56);
    pool.addColorStop(0,"#fff8df73");pool.addColorStop(1,"#fff5d900");
    ctx.fillStyle=pool;ctx.fillRect(0,0,1,1);
    ctx.restore();
    for(let i=0;i<2;i++){
      const width=w*(compact?.87:i?.44:.65);
      const height=width*(i?1:.566);
      ctx.save();
      ctx.translate(w*(i?1.026:-.08),h*((i?.39:.289)+(i?-1.15:1)*drift));
      ctx.rotate((i?-.56:-.279)+sway);
      if(i)ctx.scale(-1,1);
      ctx.globalAlpha=compact?.06:i?.073:.092;
      ctx.drawImage(shadows[i],-width*(i?.46:.24),-height*.47,width,height);
      ctx.restore();
    }
  };
  const measure=(width:number,height:number)=>{
    vh=height;
    if(!ctx)return;
    const size=width/height;
    const cw=Math.round(102*Math.min(1,size)),ch=Math.round(102*Math.min(1,1/size));
    if(!frame||w!==Math.max(48,cw)||h!==Math.max(52,ch)){
      w=canvas.width=Math.max(48,cw);h=canvas.height=Math.max(52,ch);
      frame=ctx.createImageData(w,h);
    }
    for(const stop of stops){
      const rect=pagePosition(stop.el);
      stop.y=rect.top+rect.height*stop.ratio;
    }
  };
  const tint=(now:number)=>{
    const k=reduced?1:ease(0,810,now-started);
    shown=target.map((value,i)=>mix(mixFrom[i],value,k));
    paint(screen);
    timer=k<1?requestAnimationFrame(tint):0;
  };
  shown=target.slice();
  const watch=new MutationObserver(()=>{
    const next=vintages[cellarSection.dataset.vintage!];
    if(!next||next===target)return;
    mixFrom=shown;target=next;started=performance.now();
    cancelAnimationFrame(timer);tint(started);
  });
  watch.observe(cellarSection,{attributes:true,attributeFilter:["data-vintage"]});
  return {paint,measure,dispose(){alive=false;cancelAnimationFrame(timer);watch.disconnect()}};
}
