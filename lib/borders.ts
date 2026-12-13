import type {Curve} from "./pigment";
import {curve,ellipse,pt,nib,hair,glint,PI,sin,cos,min,max,abs,prepare,type Pen} from "./engraving";
import {ease} from "./scene";
export type Frame="dinner"|"cellar"|"oval"|"print"|"film";
const segment=(x:number,y:number,u:number,v:number):Curve=>t=>pt(x+(u-x)*t,y+(v-y)*t);
const join=(runs:[number,Curve][]):Curve=>{
  const total=runs.reduce((a,[n])=>a+n,0);
  return t=>{
    let s=t*total;
    for(const [size,path] of runs){
      if(s<=size)return path(s/Math.max(.0001,size));
      s-=size;
    }
    return runs[runs.length-1][1](1);
  };
};
// Each half begins and ends where the brush connecting the chapters lands.
// Corners retain a dry outer edge. The gold pools at the shoulders.
export function profile(w:number,h:number,p:number,kind:Frame,s:number){
  const film=kind==="film",card=kind==="print",oval=kind==="oval";
  const pad=card?13:film?14:22,space=card?3.9:film?5:8;
  const x=pad-space,y=x,W=w-2*x,H=h-2*y,a=w/2;
  const R=W/2,ry=oval?H/2:kind==="cellar"?H*.38:H*.41;
  const k=min(1.16,max(.55,W/490))*(card?.82:film?.76:1);
    const path:Curve=oval?ellipse(a,h/2,R,ry,-PI/2,s*PI):
      card?join([[R,segment(a,y,a+s*R,y)],[H,segment(a+s*R,y,a+s*R,y+H)],[R,segment(a+s*R,y+H,a,y+H)]]):
      join([[PI*(R+ry)*.25,ellipse(a,y+ry,R,ry,-PI/2,s*PI/2)],
      [H-ry,segment(a+s*R,y+ry,a+s*R,y+H)],[R,segment(a+s*R,y+H,a,y+H)]]);
    const d=ease(s>0?.045:0,s>0?1:.965,p);
    return {path,d,k,card,W,R,a,H,y};
}
export function border(c:Pen,w:number,h:number,p:number,kind:Frame){
  for(const s of [-1,1]){
    const {path,d,k,card,W,R,a,H,y}=profile(w,h,p,kind,s);
    nib(c,path,d,k*(s>0?2.58:2.05),s>0?15:88,kind==="cellar"?"wine":"ochre",.94);
    const echo:Curve=t=>{
      const v=path(t),q=path(t+.0001),dx=q.x-v.x,dy=q.y-v.y;
      const shift=k*(4.4+sin(t*19+2*s)*2.5)*sin(t*PI)*s/max(.00001,Math.hypot(dx,dy));
      return pt(v.x+dy*shift,v.y-dx*shift);
    };
    hair(c,echo,.82*k,"#965320",.8,ease(.08,1,d),148);
    if(card){
      const size=W>520?1:.75;
      const outside=(dist:number):Curve=>join([
        [R,segment(a,y-dist,a+s*(R+dist),y-dist)],
        [H,segment(a+s*(R+dist),y-dist,a+s*(R+dist),y+H+dist)],
        [R,segment(a+s*(R+dist),y+H+dist,a,y+H+dist)]
      ]);
      hair(c,outside(3.7*size),1.23*size,"#ae712e",.82,d,384);
      hair(c,outside(-1.45*size),.91*size,"#fbd687",.87,d,384);
    }else{
      // A few separate threads and irregular gold leaf follow the turn.
      for(let i=0;i<3;i++){
        const start=.046+i*.135+(s+1)*.056;
        hair(c,t=>{
          const u=start+t*(.22+i*.021),q=echo(u);
          return pt(q.x+s*k*(2+i)*sin(PI*t),q.y-k*4*sin(PI*t*1.6));
        },k*(i===0?1.12:.82),i===2?"#b5762b":"#f6c371",.83,ease(start,start+.26,d),65);
      }
    }
  }
}

export function portico(canvas:HTMLCanvasElement,w:number,h:number,r:number,p:number,small:boolean){
  // Use one stable buffer. Changes in the zoom move the canvas in CSS pixels.
  const pad=19,W=w+2*pad,H=h+2*pad;
  const c=prepare(canvas,W,H,1376);
  const x=pad+w/2,y=pad+r,d=h-r,arc=PI*(w*.5+r)*.5;
  const half=w*.5,edge=(u:number):Curve=>join([
    [d,segment(pad-u,h+pad,pad-u,y)],
    [arc,ellipse(x,y,half+u,r+u,-PI,PI)],
    [d,segment(pad+w+u,y,pad+w+u,h+pad)]
  ]);
  nib(c,edge(0),p,small?1.88:2.68,27,"ochre");
  const e=edge(small?3.7:5.7);
  hair(c,t=>e(.22+t*.56),.83,"#a67038",.77,ease(.25,.91,p),105);
  hair(c,t=>e(.29+t*.41),1.44,"#eab15c",.62,ease(.32,.85,p),105);
}
export function orbit(c:Pen,w:number,h:number,p:number,ring:boolean){
  const x=w*.5,y=h*(ring?.5:.532),r=ring?w*.459:w*.415,ry=ring?r:h*.207;
  for(const s of [-1,1]){
    const q=ellipse(x,y,r,ry,-PI/2,s*PI,ring?0:.051);
    const e=ellipse(x,y,r*(ring?1.016:1.034),ry*1.066,-PI/2,s*PI,ring?0:.027);
    nib(c,q,p,min(2.94,max(1.28,r*.012)),s<0?39:83,"copper",ring?.8:.66);
    hair(c,e,1.3,"#a5592a",.6,p,136);
    if(!ring)continue;
    nib(c,ellipse(x,y,r*.669,r*.669,-PI/2,s*PI),p,min(1.6,r*.008),s<0?46:17,"straw",.64);
  }
  if(ring)for(let i=0;i<9;i++){
    const a=PI*(i*2+1)/9-PI/2;
    glint(c,x+cos(a)*r,y+sin(a)*ry,min(10,w*.022),ease(.05,.81,p));
  }
}
