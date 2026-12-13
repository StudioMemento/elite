import {scriptLeaf as gold,reverseLeaf} from "@/lib/gilding";
import source from "@/assets/firma.svg?raw";
import { ease, mix } from "@/lib/scene";
import {tendril} from "@/lib/botany";
import {prepare} from "@/lib/engraving";
import { brush,cubic,type Brush } from "@/lib/pigment";

const [script,caption]=Array.from(source.matchAll(/<path[^>]+ d="([^"]+)"/g),m=>m[1]);

// The single header mark is also the title in the opening. Its final position
// follows the actual header padding, including after a change of orientation.
export function Signature({compact=false,footer=false}:{compact?:boolean;footer?:boolean}){
  const id=compact?"menu-gilt":footer?"end-gilt":"name-gilt";
  const fill="url(#"+id+")";
  return <svg className={compact?"mark short-signature":footer?"footer-mark":"mark signature"}
    viewBox={compact?"94 54 612 88":"94 55 612 120"} aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0%" x2="100%" y1="0%" y2="15%">
        {(compact?reverseLeaf:gold).map(([offset,col])=><stop key={offset} offset={offset} stopColor={col}/>)}
      </linearGradient>
    </defs>
    <g className={!compact&&!footer?"script":undefined} transform="translate(100 169.9726) scale(1 -1)">
      <path d={script} fill={fill}/>
      {!compact&&<path className="restaurant" d={caption} fill={fill}/>}
    </g>
  </svg>;
}
export function Portal(){
  return <>
    <div className="portal-paint" aria-hidden="true"><canvas width="1" height="1"/></div>
    <div className="portal-paint" aria-hidden="true"><canvas width="1" height="1"/></div>
    {[0,1].map(side=><canvas key={side} width="1" height="1" aria-hidden="true" className="arch-vine"/>) }
  </>;
}
export function signatureMotion(root:HTMLElement,still:boolean){
  const home=document.querySelector<HTMLElement>(".mast .back-home")!;
  const restaurant=home.querySelector<SVGPathElement>(".restaurant")!;
  const name=home.querySelector<SVGGElement>(".script")!;
  const leaf=home.querySelector<SVGLinearGradientElement>("#name-gilt")!;
  const stems=Array.from(root.querySelectorAll<HTMLCanvasElement>(".arch-vine"),el=>({el,phase:-1}));
  const wings=Array.from(root.querySelectorAll<HTMLElement>(".portal-paint"),el=>({
    el,line:null as Brush|null
  }));
  let oldW=0,oldH=0,left=0,top=0,base=0;
  const dispose=()=>{wings.forEach(side=>side.line?.dispose())};
  function draw(p:number,w:number,h:number,fw:number,yTop:number,r:number){
    if(oldW!==w||oldH!==h){
      dispose();oldW=w;oldH=h;base=home.offsetWidth;
      const length=w*.34,k=Math.min(1.25,Math.max(.69,w/1120));
      wings.forEach((side,i)=>{
        const left={x:-28,y:-Math.min(h*.26,w*.22)},end={x:length,y:0};
        const line=i===0?cubic(left,{x:length*.44,y:left.y*.98},{x:length*.52,y:-left.y*.18},end)
          :cubic(end,{x:length*.87,y:-left.y*.14},{x:length*.56,y:left.y*1.1},{x:-28,y:left.y*.76});
        side.line=brush(side.el.querySelector("canvas")!,line,{kind:"wing",seed:15+i*8,dye:i?"honey":"ochre",scale:k});
      });
      left=home.offsetLeft+base*.5;top=home.offsetTop+home.offsetHeight*.5;
    }
    const mobile=w/h<1;
    const size=Math.min(w*(mobile?.846:.526),h*(mobile?.92:1.04),1120)*1.02;
    const dock=ease(.004,.485,p);
    const x=(w/2-left)*(1-dock);
    const y=(h*(mobile?.361:.338)-top)*(1-ease(.004,.455,p));
    const markWidth=mix(size,base,1-Math.pow(1-dock,1.35));
    home.style.transform=dock<1?"translate3d("+x+"px,"+y+"px,0) scale("+markWidth/base+")":"none";
    const lock=still?(p>.08?1:0):ease(.019,.245,p);
    restaurant.style.opacity=String(1-lock);
    restaurant.style.visibility=lock===1?"hidden":"visible";
    name.setAttribute("transform","translate(100 "+(169.9726+17.4*lock)+") scale(1 -1)");
    leaf.setAttribute("gradientTransform","translate("+(still?0:.174*Math.sin(2*Math.PI*ease(.009,.481,p)))+" 0)");
    home.style.opacity="1";
    home.style.pointerEvents=dock<.94?"none":"auto";
    home.tabIndex=dock<.94?-1:0;

    const alpha=ease(.052,.165,p);
    for(const side of wings)side.el.style.opacity=String(alpha*(.94-ease(.68,1,p)*.41));
    const blush=still?0:ease(.092,.235,p)*(1.-ease(.452,.711,p));
    for(const {el} of stems)el.style.opacity=String(blush);
    if(!alpha)return;
    const halo=mobile?5:9;
    const l=w/2-fw/2-halo;
    if(blush>0)stems.forEach((v,i)=>{
      // Grow the leaves as a function of distance. After the whole branch
      // has opened only the composited transform follows the sill.
      const k=ease(.104+i*.024,.474+i*.032,p);
      const phase=Math.round(62*k);
      if(v.phase!==phase){
        const c=prepare(v.el,332,236,600);
        tendril(c,phase/62,i===1);
        v.phase=phase;
      }
      const zoom=Math.min(l/322,h/645,mobile?.59:1.28);
      const x=i?w-l:l, y=yTop+r-146*zoom;
      v.el.style.transform="translate3d("+x+"px,"+y+"px,0) scale("+((i?1:-1)*zoom)+","+zoom+")";
    });
    wings.forEach(({line},i)=>line?.paint(still?1:(i?ease(.108,.38,p):ease(.044,.27,p)),still));
  }
  // Each tendril stays attached to the sill as the new opening takes shape.
  function connect(xLeft:number,xRight:number,y:number){
    for(let i=0;i<2;i++){
      const length=i?xRight-oldW:xLeft;
      wings[i].el.style.transform="translate3d("+(i?oldW:0)+"px,"+y+"px,0) scaleX("+length/(oldW*.34)+")";
    }
  }
  return {draw,connect,dispose};
}
