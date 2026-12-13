import {type Pen,curve,hair,dot,PI,sin,cos,min,max} from "./engraving";
import {ease} from "./math";

// A banking swallow. Shoulder, wrist and primaries turn with a phase lag.
// The body pitches through the downstroke and the fork of the tail opens
// in a glide. Distances are expressed in the bird's own wingspan.
function swallow(c:Pen,x:number,y:number,size:number,beat:number,bank:number,glide:number,dy:number){
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.rotate(dy);
  const a=sin(beat),b=sin(beat-.74);
  const pigment=c.createLinearGradient(-40,-20,19,13);
  pigment.addColorStop(0,"#814b28");pigment.addColorStop(.54,"#452716");pigment.addColorStop(.83,"#7f4826");pigment.addColorStop(1,"#b06a36");
  const wing=(side:number)=>{
    const flex=(1-glide)*a+glide*.36;
    const feather=(1-glide)*b+glide*.46;
    const foreshorten=(1-bank*side*.17)*(1-.18*flex*flex);
    const wrist=side*foreshorten*24-4, tip=side*foreshorten*49+5;
    const level=side*bank*16;
    const mid=-19*flex+level*.53-5,end=-28*feather+level-6;
    c.beginPath();c.moveTo(-2,1);
    c.quadraticCurveTo(wrist*.53,mid-3,wrist,mid);
    c.quadraticCurveTo(wrist+side*15,end-4,tip,end);
    c.bezierCurveTo(tip-side*18,end+2,wrist+side*6,mid+11,wrist+3,mid+9.5);
    c.quadraticCurveTo(wrist*.61,mid+6,-1,7);c.closePath();
    c.fillStyle=pigment;c.fill();
    for(let i=0;i<4;i++){
      const v=i/4;
      hair(c,curve(wrist*.82,mid+v*7,wrist+side*8,mid+2+v*5,tip-side*11,end-3+v*6,tip-side*11*v,end+5*v),1.04,"#e8ae60",.73);
    }
    hair(c,curve(-4,1,wrist*.24,mid+1,wrist*.72,mid-1,wrist,mid),1.3,"#f8c074",.92);
  };
  wing(-1);
  const fork=7+5*glide;
  c.beginPath();c.moveTo(-12,-2);c.quadraticCurveTo(-5,-4,0,1);
  c.lineTo(13-fork,20);c.lineTo(8,10);c.lineTo(16+fork,17);
  c.quadraticCurveTo(13,10,9,7);c.quadraticCurveTo(-1,-5,-9,-5);c.closePath();
  c.fillStyle="#5c3019";c.fill();
  dot(c,-3,1,11,"#422412",1,4.42,.49);
  dot(c,-10,-3,4,"#462817",1,3.98);
  hair(c,curve(-18,-4,-16,-4,-13,-5,-9,-3),2.72,"#492313");
  hair(c,curve(-12,-1,-9,4,-1,6,6,6),2.4,"#f7bd78");
  wing(1);
  c.restore();
}
export function birds(c:Pen,w:number,h:number,progress:number,seconds:number,scene:"dawn"|"hills"|"dusk"){
  const dawn=scene==="dawn",far=scene==="hills",compact=w<640;
  const guide=dawn?ease(0,.82,progress):progress;
  const t=seconds+guide*(dawn?2.36:1.75);
  const start=(dawn?.805:far?.61:.56);
  const bend=sin(t*.19);
  const centreX=w*(start-guide*(dawn?.47:far?.39:.35)-.092*bend);
  const centreY=h*(dawn?.46+.13*guide:far?.4:.52-.11*guide);
  const spread=min(w*.24,346)*(compact?1.31:1);
  const size=min(54,max(22,w*.034))*(far?.58:dawn?1:.91);
  for(const [i,dx,dy,k] of [[0,-.39,.06,.94],[1,-.115,-.09,.73],[2,.06,.077,.51],[3,.24,-.064,.82],[4,.45,.036,.46]]){
    const flight=t*(.35+.028*i)+i*4.2;
    const bank=sin(flight)*.83;
    const glide=ease(.03,.72,cos(t*1.17+i*2.7));
    const beat=2*PI*(1.68+.086*i)*t+4.16*i;
    const x=centreX+spread*(dx+.044*cos(flight*1.8))+guide*spread*.21*sin(i);
    const y=centreY+spread*dy+sin(flight+.3)*min(21,h*.095)+h*.11*sin(t*.4)+size*.044*sin(beat-.28);
    c.save();c.globalAlpha=(.46+.47*k)*(far?.72:1)*(dawn?1-ease(.57,.84,progress):1);
    swallow(c,x,y,size*k*(1+.12*bank),beat,bank,glide,.14*sin(flight*1.4)+.09);
    c.restore();
  }
}
