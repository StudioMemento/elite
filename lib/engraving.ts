import { band, colours, cubic, sample, seedOf, type Curve, type Dye } from "./pigment";
import { clamp,ease } from "./math";
export type Pen=CanvasRenderingContext2D;
export type XY=[number,number];
export const {PI,cos,sin,abs,min,max,sqrt,pow}=Math;
export const tau=PI*2;
export const pt=(x:number,y:number)=>({x,y});
export const curve=(x:number,y:number,a:number,b:number,c:number,d:number,u:number,v:number)=>
  cubic(pt(x,y),pt(a,b),pt(c,d),pt(u,v));
export function ellipse(x:number,y:number,rx:number,ry:number,start=0,arc=tau,roll=0):Curve{
  const c=cos(roll),s=sin(roll);
  return t=>{const a=start+t*arc,u=cos(a)*rx,v=sin(a)*ry;return pt(x+u*c-v*s,y+u*s+v*c)};
}
export function foil(c:Pen,x:number,y:number,u:number,v:number,dye:Dye="ochre"){
  const [ink,earth,rust,amber,light]=colours[dye];
  const g=c.createLinearGradient(x,y,u,v);
  [ink,earth,rust,light,amber,earth,ink,rust,"#ffdd9b",rust,earth].forEach((col,i)=>g.addColorStop(i/10,col));
  return g;
}
export function dot(c:Pen,x:number,y:number,r:number,col:string,alpha=1,ry=r,tilt=0){
  if(r<=0||ry<=0||alpha<=0)return;
  const a=c.globalAlpha;
  c.beginPath();c.ellipse(x,y,r,ry,tilt,0,tau);c.fillStyle=col;c.globalAlpha=a*clamp(alpha);c.fill();c.globalAlpha=a;
}
export function glint(c:Pen,x:number,y:number,r:number,alpha:number){
  if(r<.1||alpha<=0)return;
  c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,"#fffde6");g.addColorStop(.14,"#fff2bfe6");g.addColorStop(.4,"#ffc54d68");g.addColorStop(1,"#e17e1c00");
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
  dot(c,0,0,r*.3,"#ffffed",.96,r*.077,-.13);c.restore();
}
// The same ink and bristles as the tasting path, in the finer gauges used
// in the margins. Coordinates are local to the paper or a single miniature.
export function nib(c:Pen,path:Curve,p:number,width:number,seed:number,dye:Dye="ochre",alpha=1,wet=true){
  if(p<=0||alpha<=0||width<=0)return;
  const k=clamp(p),scale=width/7,random=seedOf(seed*718+43);
  const {rows,length}=sample(path,{kind:"rim",seed,scale,dye},min(3.2,max(.62,width*.93)));
  if(length<.1)return;
  const last=rows.length-1,stop=min(last,Math.round(k*last));
  if(!stop)return;
  const [ink,earth,rust,amber,light]=colours[dye];
  const p0=rows[0],p1=rows[Math.floor(.78*last)];
  const metal=foil(c,p0.x,p0.y,p1.x,p1.y,dye);
  const a=c.globalAlpha*alpha;
  const soften=min(.085*length,8*width,(1-k)*length*2);
  if(soften>0)for(let i=stop;i>=0&&rows[stop].phase-rows[i].phase<soften;i--){
    const t=ease(0,soften,rows[stop].phase-rows[i].phase);
    rows[i].radius*=t;rows[i].fan*=t;rows[i].lift*=t;
  }
  c.save();
  for(let n=0;n<3;n++)band(c,rows,0,stop,v=>v.fan*.58,
    v=>v.radius*(1.55+n)+width*(.36+.44*n)*v.lift,amber,a*(.125-n*.029));
  band(c,rows,0,stop,v=>v.fan*.09,v=>v.radius*.79+width*.112,earth,a*.76);
  band(c,rows,0,stop,v=>v.fan*.07-v.radius*.17,v=>v.radius*.68+width*.105,metal,a);
  band(c,rows,0,stop,v=>v.fan*.09+v.radius*.52,v=>v.radius*.124+width*.046,ink,a*.86);
  band(c,rows,0,stop,v=>v.fan*.08-v.radius*.34,v=>v.radius*.16+width*.054,"#ffe4a0",a*.95);
  for(let i=0;i<9;i++){
    const start=Math.floor(random()*.67*last),end=min(last,start+Math.floor((.14+random()*.68)*last));
    const s=i%2?1:-1,offset=.13+random()*.75,d=width*(.36+random()**2*1.98);
    band(c,rows,start,min(end,stop),v=>v.fan*offset+s*(v.radius+d*v.lift)*(.83+.25*sin(seed+v.phase*.12)),
      (_,t)=>width*(i===0?.12:.066)*sin(PI*t),i%3===0?light:i%2?rust:earth,a*(i<2?.7:.42));
  }
  for(let i=0;i<min(length*.7,410);i++){
    const j=Math.floor(random()*last),v=rows[j],b=(random()-.5)*width*10,r=width*(.04+random()**4*.25);
    if(j>=stop||abs(b)<width||v.lift<.48)continue;
    c.globalAlpha=a;
    dot(c,v.x+v.nx*b,v.y+v.ny*b,r,i%3?earth:"#fff0bc",.65,r*.74,i);
  }
  if(wet&&k<1){
    const v=rows[stop];
    c.globalAlpha=a;
    glint(c,v.x,v.y,width*4.8,min(1,k*14,(1-k)*14));
  }
  c.restore();
}
// Engraved details use a single tapered hair. The profile follows the
// normal at each point, so the vein can flex with the leaf as it unfurls.
export function hair(c:Pen,path:Curve,w:number,colour:string|CanvasGradient,alpha=1,p=1,n=14){
  if(p<=0||alpha<=0)return;
  const a=c.globalAlpha;
  c.beginPath();
  for(const s of [1,-1])for(let i=0;i<=n;i++){
    const t=(s>0?i:n-i)/n,u=t*p,q=path(u),v=path(u+.001);
    const x=q.y-v.y,y=v.x-q.x,d=w*(.073+.52*sin(PI*t))/max(.000001,Math.hypot(x,y));
    c.lineTo(q.x+x*d*s,q.y+y*d*s);
  }
  c.closePath();c.fillStyle=colour;c.globalAlpha=a*clamp(alpha);c.fill();c.globalAlpha=a;
}

export function prepare(canvas:HTMLCanvasElement,w:number,h:number,budget=1500){
  const dpi=min(2.25,max(w>400?1.08:1.55,devicePixelRatio),budget/max(1,w,h));
  const W=max(1,Math.round(w*dpi)),H=max(1,Math.round(h*dpi));
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const c=canvas.getContext("2d")!;
  c.setTransform(W/w,0,0,H/h,0,0);c.clearRect(0,0,w,h);
  return c;
}
