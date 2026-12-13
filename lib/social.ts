import {dot,ellipse,glint,hair,nib,curve,PI,tau,cos,sin,foil,type Pen} from "./engraving";
import {leaf} from "./gilding";
import {seedOf} from "./pigment";
import {ease} from "./scene";
export type Channel="instagram"|"facebook"|"maps";

// Draw the negative spaces as part of the engraving. The same cut is used
// to clip the burnishing, not just for a flat perimeter.
function die(channel:Channel){
  if(channel==="facebook")return new Path2D("M-12 55 L-12 5 L-28 5 L-28 -14 L-12 -14 L-12 -26 C-12 -48 -1 -58 19 -58 Q28 -58 36 -56 L36 -39 Q29 -40 24 -40 Q10 -40 10 -27 L10 -14 L34 -14 L30 5 L10 5 L10 55 Q-1 58 -12 55 Z");
  if(channel==="maps")return new Path2D("M0 62 C-9 37 -45 11 -45 -16 A45 45 0 1 1 45 -16 C45 11 9 37 0 62 Z M0 -36 A20 20 0 1 0 0 4 A20 20 0 1 0 0 -36 Z");
  const q=new Path2D();
  q.roundRect(-53,-53,106,106,31);
  q.roundRect(-42,-42,84,84,21);
  for(const [x,y,r] of [[0,0,27],[0,0,16],[28,-28,6.6]]){
    q.moveTo(x+r,y);q.arc(x,y,r,0,tau);q.closePath();
  }
  return q;
}
function floret(c:Pen,x:number,y:number,r:number){
  c.save();c.translate(x,y);
  c.fillStyle=foil(c,-r,0,r,r*.44,"straw");
  for(let i=0;i<4;i++){
    c.rotate(PI*.5);
    c.beginPath();c.moveTo(0,-r);
    c.bezierCurveTo(.12*r,-r*.2,r*.18,-r*.18,r,0);
    c.lineTo(0,r*.04);c.closePath();c.fill();
  }
  glint(c,0,0,r*.95,.71);c.restore();
}
function burnish(c:Pen,channel:Channel) {
  const shape=die(channel),r=seedOf(2087);
  const gold=c.createLinearGradient(-51,-56,53,43);
  leaf.forEach(([n,color])=>gold.addColorStop(n,color));
  c.save();
  c.save();c.translate(1,2.4);c.fillStyle="#703614d9";c.fill(shape,"evenodd");c.restore();
  c.fillStyle=gold;c.fill(shape,"evenodd");
  c.strokeStyle="#6a3013";c.lineWidth=1.6;c.stroke(shape);
  c.save();c.clip(shape,"evenodd");
  c.save();c.translate(.8,1.8);c.strokeStyle="#ffe29a";c.lineWidth=1.65;c.stroke(shape);c.restore();
  c.save();c.translate(-1.5,-1.7);c.strokeStyle="#592606";c.lineWidth=1.65;c.stroke(shape);c.restore();
  for(let i=0;i<125;i++){
    const y=-78+1.26*i;
    hair(c,curve(-72,y+31,-15,y+18,10,y+3*r(),70,y-26),.45+r()*.45,i%4?"#69300f":"#ffefb5",.24+r()*.3,1,7);
  }
  for(let i=0;i<380;i++)dot(c,117*r()-60,122*r()-61,.16+r()**4*.99,i%3?"#ffedab":"#4d1f0a",.78,.23,-.49);
  c.restore();
  if(channel==="instagram"){
    nib(c,ellipse(0,0,27.2,27.2,-1.34,4.76),1,2.6,13,"honey");
    nib(c,ellipse(28,-28,5.7,5.7,-PI,5.5),1,2,34,"straw");
  }else if(channel==="maps"){
    nib(c,ellipse(0,-16,19,19,-2.9,5.4),1,2.65,33,"honey");
    nib(c,curve(0,62,7,38,47,10,46,-18),1,2.2,34,"ochre");
    hair(c,ellipse(0,62,18,3),1.5,"#7e3b18",.68,1,48);
  }else if(channel==="facebook"){
    nib(c,curve(-12,-14,-13,-57,0,-61,36,-56),1,2.43,83,"ochre");
    nib(c,curve(10,55,12,39,9,25,11,6),1,2.09,45,"honey");
  }
  c.restore();
}
// The tendrils are a continuation of the two outer strokes. The little
// leaves follow the tangents of the lower curve of each medallion.
function sprout(c:Pen,s:number){
  c.save();c.scale(s,1);
  const stem=curve(6,87,56,94,86,80,99,36);
  nib(c,stem,1,2.4,s+13,"straw");
  for(let i=0;i<7;i++){
    const t=.28+i*.1,base=stem(t),direction=i%2?-1:1;
    const length=19-i*.85;
    c.save();c.translate(base.x,base.y);c.rotate(-.97*t+.47*direction+.17);
    c.scale(length/22,direction*(.85+.29*sin(4*t)));
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(9,-1,12,-7,22,-1.2);
    c.bezierCurveTo(14,.2,9,5,0,0);c.closePath();
    c.fillStyle=foil(c,0,0,21,4,"straw");c.fill();
    hair(c,curve(.5,0,6,0,13,-3,20,-1.3),.92,"#ffdf8d",.93);
    for(let n=0;n<5;n++)hair(c,curve(4+n*2.35,.04,5+n*2,-.25,10+n*1.55,-1,12+n*1.6,-2),.36,"#48210c",.91);
    c.restore();
  }
  c.restore();
}
export function emblem(c:Pen,channel:Channel){
  const n=channel==="instagram"?9:channel==="facebook"?3:7;
  const r=seedOf(n*78);
  const soft=c.createRadialGradient(0,-14,3,0,-6,111);
  soft.addColorStop(0,"#ffefb540");soft.addColorStop(.71,"#e0ab3721");soft.addColorStop(.94,"#d6922d00");
  c.fillStyle=soft;c.fillRect(-120,-120,240,240);
  for(const s of [-1,1]){
    nib(c,ellipse(0,0,86,86,-PI*.461-.039*PI*(1-s),s*PI*.943),1,s<0?2.36:3.37,58+n+s,"ochre");
    hair(c,ellipse(0,0,79,79,-PI*.5+.091*s,s*2.89),1.23,"#8e491e",.92,1,108);
    hair(c,ellipse(0,0,92,92,-PI*.5+.18*s,s*1.48),.98,"#834421",.7,1,96);
    for(let i=0;i<76;i++){
      const a=s*(.25+2.55*r())-PI*.5,radius=83+13*r()**2;
      dot(c,radius*cos(a),radius*sin(a),.19+r()**4*1.22,i%3?"#ab601d":"#f6c369",.81);
    }
    sprout(c,s);
  }
  floret(c,0,-86,10);
  floret(c,0,88,7);
  burnish(c,channel);
}
export function polish(c:Pen,channel:Channel,p:number){
  // The travelling light cannot spill onto the paper around the logo.
  const k=ease(.17,.95,p);
  if(k<=0||k>=1)return;
  c.save();c.clip(die(channel),"evenodd");
  const x=-104+208*k;
  const g=c.createLinearGradient(x-27,0,x+27,15);
  g.addColorStop(0,"#ef9b2100");g.addColorStop(.39,"#ffcf587d");g.addColorStop(.5,"#fffbd5");
  g.addColorStop(.61,"#ffdf7469");g.addColorStop(1,"#e7971500");
  c.fillStyle=g;c.fillRect(-64,-72,128,144);c.restore();
}
