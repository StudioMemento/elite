import {ease} from "./math";
import {curve,ellipse,nib,hair,glint,dot,foil,sin,cos,min,PI,tau,type Pen} from "./engraving";
import type {Dye} from "./pigment";
export type Miniature="events"|"dish"|"chair"|"flourish"|"rosette"|"seal";

function glass(c:Pen,side:number,p:number,t:number){
  const dye=side>0?"wine":"straw",pour=ease(.31,.77,p);
  // Rotation is about the foot. The wine surface tilts in the other direction
  // with a short overshoot as the two rims touch.
  const touch=ease(.36,.74,p)-.24*ease(.76,.985,p);
  const tilt=-side*(.04+touch*.244);
  const slosh=-tilt*14+side*(4.2*sin(PI*2.7*t)-1.9)*sin(PI*p);
  c.save();c.translate(150+side*40,100);c.rotate(tilt);
  const stem=ease(0,.37,p),bowl=ease(.12,.69,p);
  const gold=foil(c,-25,-76,24,-15,dye);
  nib(c,ellipse(0,0,20,3.8,.29,5.98),stem,1.98,33,dye);
  hair(c,ellipse(0,-1.7,14,1.6),.96,gold,.78,stem);
  nib(c,curve(-7,0,3,-.88,-1,-18,0,-38),stem,2.4,71,dye);
  hair(c,curve(9,-.3,1,-1,2,-20,1,-39),1.85,gold,1,stem);
  const body=new Path2D("M-18 -81 C-20 -66 -34 -44 -1 -36 C32 -42 21 -63 18 -81 Z");
  if(bowl>0){
    c.save();c.globalAlpha=bowl;c.clip(body);
    const crystal=c.createLinearGradient(-24,0,24,0);
    ["#532611a1","#d28b4848","#fff4c6cc","#e7ad641f","#fff0c736","#ce894662","#fffce3a6","#71421ab8"].forEach((v,i)=>crystal.addColorStop(i/7,v));
    c.fillStyle=crystal;c.fillRect(-28,-87,56,60);
    if(pour>0){
      const lvl=-36-21*pour;
      const wine=c.createLinearGradient(-24,0,24,0);
      (side>0?["#4a1f17","#792323","#af5034","#641e1c","#411612"]:["#9f4f14","#d68421","#ffe59a","#ecac41","#904713"]).forEach((col,i)=>wine.addColorStop(i*.25,col));
      c.fillStyle=wine;c.globalAlpha=pour*.95;
      c.beginPath();c.moveTo(-26,lvl-slosh*1.25);
      c.bezierCurveTo(-11,lvl+1.6,14,lvl-2,26,lvl+slosh*1.25);
      c.lineTo(26,-29);c.lineTo(-26,-29);c.fill();
      c.save();c.translate(0,lvl);c.rotate(slosh/21);
      dot(c,0,0,22,side>0?"#bc6040":"#ffda79",.78,3.3);
      hair(c,ellipse(0,0,21,3.3,.05,PI*.95),1.44,"#ffe0a0",.94);
      c.restore();
      for(let i=0;i<17;i++){
        const y=-37-((i*3.47+t*18)%20);
        dot(c,sin(i*2.19)*15,y,.3+i%3*.244,"#ffdda0",.76*ease(lvl,lvl+4,y));
      }
    }
    for(let i=0;i<19;i++){
      const d=(i-9)/9;
      hair(c,curve(d*17,-80,d*20,-69,d*25,-53,d*8,-37),i%4?1:1.75,i%3?"#ffedb9":"#532314",i%4?.18:.53);
    }
    hair(c,curve(-13,-78,-17,-64,-23,-51,-9,-43),3.7,"#fffae5",.94);
    hair(c,curve(14,-78,18,-62,21,-53,13,-46),1.43,"#fff8cd",.9);
    c.restore();
  }
  for(const s of [-1,1]){
    nib(c,curve(.35*s,-36,33*s,-43,20*s,-64,18*s,-81),bowl,2.37,63+side*3+s*5,dye);
    hair(c,curve(1*s,-38,30*s,-45,17*s,-67,16*s,-79),1.31,gold,.97,bowl);
  }
  nib(c,ellipse(0,-81,18.3,3.14,-PI,2*PI),ease(.39,.75,p),1.64,15,dye);
  glint(c,side*18,-82,8,.7*ease(.68,.86,p));c.restore();
}
function wings(c:Pen,p:number,y:number,dye:Dye="ochre"){
  for(const s of [-1,1]){
    c.save();c.translate(150,y);c.scale(-s,s>0?.75:1);
    nib(c,curve(-145,6,-116,15,-97,-16,-56,-6),ease(.18,.84,p),2.65,s>0?51:83,dye);
    hair(c,curve(-143,8,-95,17,-96,-19,-64,-11),1.05,"#88532e",.95,ease(.28,.99,p));
    hair(c,curve(-112,3,-98,1,-94,8,-84,1),2.7,foil(c,-112,2,-83,2),1,ease(.48,.96,p));c.restore();
  }
}
function toast(c:Pen,p:number,t:number){
  wings(c,p,94,"wine");
  glass(c,-1,p,t);glass(c,1,ease(.08,.99,p),t);
  const light=ease(.51,.8,p);
  glint(c,150,22,18,light*(.67+.27*sin(t*16)));
  for(let i=0;i<15;i++){
    const a=PI+(i+1)*.188,r=(9+i%4*3.55)*ease(.54,.91,p);
    dot(c,150+r*cos(a),21+sin(a)*r,.6+i%3*.39,i%3?"#a7591c":"#ffe6a5",light,.65,i);
  }
}
function bowl(c:Pen,p:number,t:number){
  const shade=c.createLinearGradient(0,66,0,100);
  shade.addColorStop(0,"#91512833");shade.addColorStop(.64,"#a35724b3");shade.addColorStop(1,"#5a281cc7");
  dot(c,150,98,57,"#6e3d19",.15*p,5);
  wings(c,p,89,"copper");
  c.save();c.globalAlpha=ease(.08,.5,p);
  c.beginPath();c.moveTo(69,66);c.bezierCurveTo(89,106,210,106,231,66);
  c.closePath();c.fillStyle=shade;c.fill();c.restore();
  nib(c,curve(68,66,88,106,212,106,232,66),ease(0,.49,p),3.15,27);
  nib(c,ellipse(150,66,82,10,-PI,2*PI),ease(.09,.69,p),2.75,22,"straw");
  hair(c,ellipse(150,67,69,6.6),1.6,"#99602d",.9,p);
  for(let i=0;i<31;i++){
    const x=(i-15)/15;
    hair(c,curve(150+x*75,76-5*x*x,150+x*70,83-6*x*x,150+x*56,90-10*x*x,150+x*44,95-11*x*x),
      i%3?1.12:2.26,i%2?"#ffe69c":"#5f2d10",.62,ease(.29,.91,p));
  }
  nib(c,curve(119,94,124,101,176,101,181,94),p,2.6,15);
  for(let i=0;i<3;i++){
    const x=132+i*19,a=14*sin(t*8+i),v=ease(.26+i*.08,.92+i*.04,p);
    nib(c,curve(x,66,x-34+a,43,x+31+a,39,x+a,18-i*5),v,2.6,i*17+2,"honey",.66,false);
  }
}
function chair(c:Pen,p:number){
  const wood=(a:number,b:number,x:number,y:number,d:number,w=4)=>{
    const line=curve(a,b,a+(x-a)*.36+.8,b+(y-b)*.42,a+(x-a)*.74-.8,b+(y-b)*.68,x,y);
    nib(c,line,ease(d,d+.29,p),w,Math.round(a+b),"ochre");
    hair(c,t=>{const v=line(t);return {x:v.x+1.74,y:v.y+.65}},1.3,"#693513",.94,ease(d+.1,d+.33,p));
  };
  dot(c,113,154,66,"#9c6722",p*.18,5);
  nib(c,curve(3,146,26,153,49,139,77,145),p,2.28,27);
  wood(74,146,84,82,.08);wood(84,82,76,19,.1);
  wood(138,133,141,16,.22);wood(89,39,94,81,.25,3);wood(107,38,111,78,.28,2.63);wood(128,36,128,76,.32,3.2);
  for(let i=0;i<11;i++)hair(c,curve(77,20+i,90,25+i,122,17+i,142,15+i),1.8,i%3?"#a36531":"#e6a14a",.8,ease(.21,.56,p));
  nib(c,curve(75,19,90,25,120,18,143,14),ease(.18,.49,p),4,58,"copper");
  nib(c,curve(76,33,90,38,120,33,142,28),ease(.25,.55,p),3.54,37,"straw");
  wood(84,82,139,76,.34,4);wood(139,76,164,95,.43);wood(159,96,164,147,.6);
  wood(116,107,110,161,.55,5);wood(84,81,116,106,.49);wood(116,106,164,96,.5,4.7);
  for(let i=0;i<18;i++)hair(c,curve(83+i*1.8,84+i*1.32,95,83+i*1.4,132,81+i*1.23,139+i*1.4,76+i*1.18),
    1.84,i%2?"#86471c":"#ecb965",.91,ease(.44,.8,p));
  wood(82,108,113,134,.61,2.97);wood(114,134,160,119,.63,2.94);
  nib(c,curve(109,161,152,152,188,141,227,150),ease(.59,1,p),2.61,81,"straw");
}
export function vignette(c:Pen,w:number,h:number,p:number,t:number,name:Miniature){
  c.save();
  if(name==="chair"){c.scale(w/230,h/180);chair(c,p)}
  else if(name==="dish"||name==="events"){
    c.scale(w/300,h/115);
    if(name==="events")toast(c,p,t);else bowl(c,p,t);
  }else if(name==="seal"){
    c.scale(w/120,h/120);
    nib(c,ellipse(60,60,36,36,-PI/2,tau),p,2.54,41,"wine");
    nib(c,curve(36,73,53,70,62,20,55,69),p,3.9,42,"copper");
    nib(c,curve(55,69,90,12,56,87,86,66),p,4.1,14,"copper");
  }else{
    c.scale(w/300,h/52);
    c.translate(0,-69);
    wings(c,p,94);
    for(let i=0;i<8;i++){
      const a=i*PI/4,r=(i%2?7:13)*ease(0,.81,p);
      nib(c,ellipse(150+cos(a)*r,94+sin(a)*r,r*.75,r*.19,0,tau,a),p,1.82,17+i*3,"straw",.91,false);
    }
    glint(c,150,94,12,p*(.61+.28*cos(t*25)));
    for(const s of [-1,1])nib(c,curve(150+s*54,88,150+s*44,91,150+s*44,101,150+s*22,94),p,2.3,22+s*7);
  }
  c.restore();
}
