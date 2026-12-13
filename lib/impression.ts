import {border,orbit,profile,portico,type Frame} from "./borders";
import {prepare,glint,PI,tau,sin,cos,min,max} from "./engraving";
import {emblem,polish,type Channel} from "./social";
import {ease} from "./scene";

export type Print=Frame|Channel|"orbit"|"wheel"|"portal";
export const impressions = new Set<string>(["oval","dinner","print","film","cellar","facebook","instagram","maps","orbit","wheel"]);

// Engrave the paper ONCE per size. The progress of each half is evaluated
// on the exact curve of the engraving. Only the wet tips are painted afresh.
export function impression(output:HTMLCanvasElement){
  let plate:HTMLCanvasElement|null=null,stamp="";
  function release(){if(plate)plate.width=plate.height=1;plate=null;stamp=""}
  function show(kind:Print,w:number,h:number,p:number,small=false,r=0){
    const channel=kind==="facebook"||kind==="instagram"||kind==="maps";
    const ring=kind==="wheel"||kind==="orbit",gate=kind==="portal";
    const c=prepare(output,w,h,channel?888:gate?1380:1260);
    if(p===0)return;
    const k=min(w,h)/240;
    const x=w*.5,y=h*(kind==="orbit"?.532:.5);
    const key=[kind,w,h,r,output.width,output.height].join("/");
    if(!plate||stamp!==key){
      release();stamp=key;
      plate=document.createElement("canvas");
      plate.width=output.width;plate.height=output.height;
      const press=plate.getContext("2d")!;
      press.scale(plate.width/w,plate.height/h);
      if(channel){press.translate(x,y);press.scale(k,k);emblem(press,kind)}
      else if(gate)portico(plate,w-38,h-38,r,1,small);
      else if(ring)orbit(press,w,h,1,kind==="wheel");
      else border(press,w,h,1,kind);
    }
    const ink=plate;
    const copy=()=>c.drawImage(ink,0,0,w,h);
    if(p>=1){copy();return}
    const rad=Math.hypot(w,h),sparks:{x:number;y:number}[]=[];
    c.save();c.beginPath();
    if(gate){
      // Left foot, shoulder, arch and right foot of the villa.
      const u=w-38,v=h-38,side=v-r,arc=PI*(u*.5+r)*.5;
      const distance=p*(side*2+arc),a=PI+PI*(distance-side)/arc;
      if(distance<side){
        const b=h-19-distance;
        c.rect(0,b,w*.5,h-b);sparks.push({x:19,y:b});
      }else if(distance<side+arc){
        c.rect(0,19+r,w*.5,h-19-r);
        c.moveTo(x,19+r);c.arc(x,19+r,rad,PI,Math.atan2(r*sin(a),.5*u*cos(a))+tau);c.closePath();
        sparks.push({x:x+.5*u*cos(a),y:19+r+r*sin(a)});
      }else{
        const b=19+r+distance-side-arc;
        c.rect(0,0,x,h);c.rect(x,0,x,b);sparks.push({x:w-19,y:b});
      }
    }else if(channel){
      // The highlight moves down the engraved mark on a curved front.
      const d=(p*264-132)*k;
      c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,y+d-12*k);
      c.bezierCurveTo(.68*w,y+d-31*k,.35*w,y+d+32*k,0,y+d+14*k);c.closePath();
      const f=PI*p;
      for(const s of [-1,1])sparks.push({x:x+s*sin(f)*86*k,y:y-86*k*cos(f)});
    }else for(const side of [-1,1]){
      let hit,amount;
      if(ring){
        const wheel=kind==="wheel";
        const a=p*PI,rx=w*(wheel?.459:.415),ry=wheel?rx:h*.207;
        const tilt=wheel?0:.051,dx=side*rx*sin(a),dy=-ry*cos(a);
        hit={x:x+dx*cos(tilt)-dy*sin(tilt),y:y+dy*cos(tilt)+dx*sin(tilt)};
        amount=a;
      }else{
        const {path,d}=profile(w,h,p,kind,side);
        hit=path(d);
        amount=Math.atan2(max(0,(hit.x-x)*side),y-hit.y);
      }
      const top=-PI/2+(kind==="orbit"?.051:0);
      if(ring)amount=Math.atan2((kind==="wheel"?1:w*.415/(h*.207))*sin(amount),cos(amount));
      if(amount<=0)continue;
      c.moveTo(x,y);c.arc(x,y,rad,top,top+side*amount,side<0);c.closePath();
      sparks.push(hit);
    }
    c.clip();copy();c.restore();
    for(const a of sparks)glint(c,a.x,a.y,channel?k*14:12,min(1,p*12,(1-p)*15));
    if(channel){c.save();c.translate(x,y);c.scale(k,k);polish(c,kind,p);c.restore()}
  }
  return {show,release};
}
