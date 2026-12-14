import { memo, useId } from "react";
import { leaf } from "@/lib/gilding";
import { ease, mix } from "@/lib/math";

// All four cuts share one register. Only the two upper corners change
// curvature; the paper and the bottom edge remain under the photograph.
export const AlbumRim=memo(function AlbumRim(){
  const id="arch-"+useId().replace(/:/g,"");
  const metal="url(#"+id+")";
  return <svg className="album-rim" fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={id} x1="0%" y1="76%" x2="100%" y2="21%">
        {leaf.map(([offset,col])=><stop key={offset} offset={offset} stopColor={col}/>)}
      </linearGradient>
    </defs>
    <g stroke={metal}>
      <path pathLength={1} opacity=".16" strokeWidth="4.3"/>
      <path pathLength={1} strokeWidth="1.55"/>
      <path pathLength={1} strokeWidth=".66" stroke="#80400e" opacity=".77"/>
      <path pathLength={1} strokeWidth=".85" stroke="#ebac50" opacity=".86"/>
    </g>
    <path pathLength={1} stroke={metal} strokeWidth=".92"/>
    <path pathLength={1} stroke="#ffe0a2" strokeWidth="1.55" strokeDasharray=".115 1.15"/>
  </svg>;
});

const f=(n:number)=>Math.round(n*100)/100;
const k=.55228475;

// The local dimensions of the photograph are stable even at the seam in the
// cyclic gallery. Use the same radii for the clip and the engraved perimeter.
export function bindRim(el:HTMLElement){
  const paths=el.querySelectorAll<SVGPathElement>(".album-rim path");
  const outline=el.querySelector<SVGGElement>(".album-rim g")!;
  let previous="",lastDraw=-1,lastU=-1,lastScale=0;
  const photo=el.querySelector("picture")!;
  const image=photo.querySelector("img")!;
  return (bw:number,bh:number,w:number,h:number,arch:number,offset:number,radius:number,halo:number,draw:number,scale:number)=>{
    const l=f((bw-w)/2),t=f((bh-h)/2);
    const rx=f(arch*w/2),ry=f(arch*radius);
    const key=[l,t,rx,ry,bw,bh,halo].join();
    if(previous!==key){
      previous=key;
      photo.style.setProperty("--focal",arch.toFixed(4));
      photo.style.clipPath="inset("+t+"px "+l+"px round "+rx+"px "+rx+"px 0 0 / "+ry+"px "+ry+"px 0 0)";
      // Two very slightly different shoulders follow the same ellipse.
      const trace=(distance:number,bow:number)=>{
        const x=f(l-distance),y=f(t-distance),R=f(bw-x),B=f(bh-t+distance);
        const a=f(rx+distance),b=f(ry+distance);
        const Y=f(y+b),left=f(x+a),right=f(R-a);
        return "M"+x+" "+B+" Q"+f(x-bow)+" "+f(B-h*.24)+" "+x+" "+Y+
          " C"+x+" "+f(Y-b*k)+" "+f(left-a*k)+" "+f(y-bow)+" "+left+" "+y+
          " H"+right+" C"+f(right+a*k)+" "+f(y+bow)+" "+R+" "+f(Y-b*k)+" "+R+" "+Y+
          " Q"+f(R+bow)+" "+f(B-h*.33)+" "+R+" "+B;
      };
      const d=mix(3.2,halo,arch),ink=trace(d,0);
      paths[0].setAttribute("d",ink);paths[1].setAttribute("d",ink);
      paths[2].setAttribute("d",trace(d+1.6,.58+1.55*arch));
      paths[3].setAttribute("d",trace(d-1.42,-.75-1.16*arch));
      // A perfectly horizontal SVG line has an empty object bounding box
      // and the gold gradient would vanish. Give the nib a very slight bow.
      const sill=f(bh-t+d),span=f(w+2*d);
      paths[4].setAttribute("d","M"+f(l-d)+" "+sill+"c"+f(span*.29)+" .94 "+f(span*.72)+" -.78 "+span+" 0");
      paths[5].setAttribute("d",ink);
    }
    const p=Math.round(draw*1000)/1000;
    if(p!==lastDraw){
      outline.setAttribute("stroke-dasharray",p===1?"none":p+" 1.01");
      paths[4].style.opacity=String(.88*ease(.62,1,draw));
    }
    // The bright edge rolls from one foot over the keystone to the other.
    // The underlying bronze contour never disappears at a change of focus.
    const u=ease(-1,1,offset);
    if(u!==lastU||p!==lastDraw){
      paths[5].style.opacity=String(Math.sin(Math.PI*u)*.94*draw);
      paths[5].setAttribute("stroke-dashoffset",String(.115-1.115*u));
      lastU=u;lastDraw=p;
    }
    if(scale!==lastScale){
      image.style.transform="scale("+scale+")";
      lastScale=scale;
    }
  };
}
