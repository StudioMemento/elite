// A pressure-sensitive brush in CSS pixels. All marks are seeded in the
// coordinates of the sheet, so they never crawl as the scroll reverses.
export type Point={x:number;y:number};
export type Curve=(t:number)=>Point;
export type Dye="ochre"|"straw"|"copper"|"wine"|"honey";
type Stroke={seed:number;scale:number;dye:Dye;kind:"join"|"rim"|"wash"|"bridge"|"wing"};
type Pen=Point & {nx:number;ny:number;radius:number;fan:number;lift:number;phase:number};
type Context=CanvasRenderingContext2D;
const {sin,cos,PI,abs,floor,min,max,hypot}=Math;
const sat=(x:number)=>max(0,min(1,x));
const smooth=(t:number)=>sat(t)**2*(3-2*sat(t));
const blend=(a:number,b:number,t:number)=>a+(b-a)*t;
export const seedOf=(seed:number)=>()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
};
export const colours={
  ochre:["#4c2416","#89421c","#bc692b","#df9e4a","#f6c575"],
  straw:["#592e14","#995924","#bf7f29","#dfaa45","#ffdb83"],
  copper:["#572014","#8d391d","#c36534","#db934b","#f1b56c"],
  wine:["#3d1617","#712828","#9b4533","#c07b4c","#e9ac6a"],
  honey:["#502215","#91431d","#c4782d","#e69b39","#f9cb78"]
};
export function cubic(a:Point,b:Point,c:Point,d:Point):Curve {
  return t=>{
    const v=1-t,l=v*v*v,m=3*t*v*v,n=3*t*t*v,r=t*t*t;
    return {x:l*a.x+m*b.x+n*c.x+r*d.x,y:l*a.y+m*b.y+n*c.y+r*d.y};
  };
}
// Even distances make the brush move at the same speed on straight runs
// and very tight bends. The normals also steer the wet edge and the flecks.
export function sample(path:Curve,style:Stroke,precision=1.95) {
  const {kind,scale,seed}=style;
  const raw=[path(0)],distance=[0];
  for(let i=1;i<=128;i++){
    const p=path(i/128),q=raw[i-1];
    raw.push(p);distance.push(distance[i-1]+hypot(p.x-q.x,p.y-q.y));
  }
  const length=distance[128],count=max(28,Math.ceil(length/precision));
  const points:Point[]=[];
  let j=1;
  for(let i=0;i<=count;i++){
    const s=i*length/count;
    while(j<128&&distance[j]<s)j++;
    const t=sat((s-distance[j-1])/max(.00001,distance[j]-distance[j-1]));
    points.push({x:blend(raw[j-1].x,raw[j].x,t),y:blend(raw[j-1].y,raw[j].y,t)});
  }
  const phase=seed*1.737,sg=seed%2?1:-1;
  const rows:Pen[]=points.map(({x,y},i)=>{
    const t=i/count,p=points[max(0,i-1)],q=points[min(count,i+1)];
    const nx=p.y-q.y,ny=q.x-p.x,size=max(.001,hypot(nx,ny));
    const a=sin(t*PI),u=t*length;
    const lift=smooth(t*8)*smooth((1-t)*8);
    const fold=.5+.5*cos(t*PI*2.52+phase);
    const weight=(.13+.82*fold**1.6+.15*sin(t*PI*3.1+phase*.6))*(.85+.17*cos(u*.039+phase));
    const pressure=max(.08,weight)*a**.64;
    const grain=.13*sin(u*.42)+.11*sin(u*.99-phase)+.08*cos(u*1.2);
    const nib=kind==="wash"?2.9:kind==="rim"?9.7:kind==="bridge"?8.1:7.3;
    const radius=scale*max(.15,.43+lift*(nib*pressure+grain));
    const fan=sg*scale*lift*a**.53*(3.3+6.6*cos(phase+t*PI*2)+7.1*sin(t*PI+phase)*fold);
    return {x,y,nx:nx/size,ny:ny/size,radius,fan,lift,phase:u};
  });
  return {rows,length};
}
// A filled band is made of two independently tapered edges, like bristles
// separating as a brush changes direction. All widths are physical pixels.
export function band(ctx:Context,rows:Pen[],a:number,b:number,offset:(p:Pen,t:number)=>number,
  radius:(p:Pen,t:number)=>number,paint:string|CanvasGradient,alpha:number){
  if(b<=a||alpha<=0)return;
  ctx.beginPath();
  const inv=1/(b-a);
  for(let i=a;i<=b;i++){
    const p=rows[i],t=(i-a)*inv,k=offset(p,t)+radius(p,t);
    ctx.lineTo(p.x+p.nx*k,p.y+p.ny*k);
  }
  for(let i=b;i>=a;i--){
    const p=rows[i],t=(i-a)*inv,k=offset(p,t)-radius(p,t);
    ctx.lineTo(p.x+p.nx*k,p.y+p.ny*k);
  }
  ctx.closePath();ctx.fillStyle=paint;ctx.globalAlpha=sat(alpha);ctx.fill();
}
const taper=(t:number)=>sin(PI*t);
const middle=()=>0;
function deposit(ctx:Context,rows:Pen[],s:Stroke){
  const {scale,seed,dye,kind}=s,random=seedOf(seed*7817+41);
  const end=rows.length-1,span=rows[end].phase;
  const [ink,earth,rust,amber,light]=colours[dye];
  const sg=seed%2?1:-1;
  const foil=ctx.createLinearGradient(rows[0].x,rows[0].y,rows[end].x,rows[end].y);
  const metals=[earth,amber,"#f7d387",rust,ink,amber,"#ffe9ae",rust,earth,light,earth];
  metals.forEach((v,i)=>foil.addColorStop(i/(metals.length-1),v));
  // Capillary spread and translucent pools of pigment along one bank.
  for(let i=0;i<8;i++){
    const f=i/7,phi=random()*PI*2;
    band(ctx,rows,0,end,p=>p.fan*(.42+.54*f)+p.radius*.42*sg,
      p=>(.7+f*2.7)*p.radius+p.lift*scale*(2+3*f+.8*sin(p.phase*.19+phi)+.38*sin(p.phase*.7-phi)),
      i<4?rust:amber,.079-.007*i);
  }
  band(ctx,rows,0,end,p=>p.fan*.1,p=>p.radius*1.1,earth,.20);
  // Fine, broken tracks of the dry hairs at the edges of the wash.
  for(let i=0;i<44;i++){
    const a=floor(random()*.67*end),b=min(end,a+max(3,floor((.08+random()*.51)*end)));
    const side=random()*2-1,spread=random()*1.7-.58;
    const wobble=.4+random()*.97,phase=random()*6,weight=(.08+random()**3*.71)*scale;
    band(ctx,rows,a,b,(p,t)=>p.fan*spread+side*(p.radius*1.53+scale*1.1)+scale*taper(t)*wobble*sin(p.phase*.08+phase),
      (_,t)=>weight*taper(t)**.6,i%5===0?light:i%3===0?rust:earth,.13+.39*random());
  }
  // Body, shaded lip and the narrow metal vein. Pressure and gilding drift
  // independently so their edges only occasionally touch each other.
  band(ctx,rows,0,end,p=>-.28*p.radius*sg,p=>p.radius*.77,earth,.47);
  band(ctx,rows,0,end,p=>-.55*p.radius*sg,p=>p.radius*.39,ink,.5);
  band(ctx,rows,0,end,p=>p.fan*.117,p=>.64*p.radius,foil,.89);
  band(ctx,rows,0,end,p=>.68*p.radius*sg+p.fan*.12,p=>scale*.29+p.radius*.09,ink,.68);
  band(ctx,rows,0,end,p=>.35*p.radius*sg+p.fan*.13,p=>.12*scale+p.radius*.12,"#ffdf95",.87);
  for(let i=0;i<22;i++){
    const a=floor(random()*.88*end),b=min(end,a+max(3,floor(end*(.09+random()*.53))));
    const k=random()*1.94-.97,drift=random()*.34,w=scale*(.18+random()*.29);
    band(ctx,rows,a,b,p=>k*p.radius+p.fan*drift,(_,t)=>taper(t)*w,
      [light,ink,earth,amber,"#fff4c9"][i%5],.3+random()*.48);
  }
  // Detached filaments on a slower curve. They taper to nothing.
  const echoes=kind==="wash"?1:3;
  for(let i=0;i<echoes;i++){
    const a=floor((.04+i*.08)*end),b=floor((.99-.085*i)*end);
    const out=(i===1?-1:1)*sg;
    const distance=scale*[14,12,22][i]*(.7+random()*.65);
    band(ctx,rows,a,b,(p,t)=>p.fan*.65+out*(p.radius+distance*taper(t)*(.36+.66*sin(PI*t+seed*.8))),
      (_,t)=>(i===2?.35:.64)*scale*taper(t)**.58,i===1?earth:foil,i===2?.61:.75);
  }
  // Gold leaf catches in the raised grain. Small irregular flecks collect
  // in short patches, rather than at regularly spaced positions.
  const cells=min(1750,floor(span*scale*3.3));
  for(let i=0;i<cells;i++){
    const p=rows[floor(random()*end)];
    if(p.lift<random()||random()>.43+.35*sin(p.phase*.065+seed)+.15*cos(p.phase*.114))continue;
    const wide=i%4===0,c=(random()*2-1);
    const d=p.fan*.35+c*(wide?(7+random()**2*32)*scale:p.radius*1.16+1.6*scale);
    const x=p.x+p.nx*d,y=p.y+p.ny*d;
    const r=(wide?.25+random()**4*1.55:.21+random()**3*1.03)*scale;
    ctx.fillStyle=[ink,amber,earth,rust,"#ffedb3","#ffefca",light][floor(random()*(wide?4:7))];
    ctx.globalAlpha=.31+random()*.56;
    ctx.beginPath();ctx.moveTo(x-r,y-r*.27);ctx.lineTo(x+r*.36,y-r);
    ctx.lineTo(x+r*1.31,y+r*.24);ctx.lineTo(x-r*.21,y+r*.83);ctx.fill();
  }
  ctx.globalAlpha=1;
}
function reflection(ctx:Context,rows:Pen[],end:number,amount:number,s:Stroke,heat:number,age:number){
  if(end<2||amount>=1||heat<=0)return;
  const {scale,seed}=s;
  const i=floor(end),p=rows[i],q=rows[min(i+1,rows.length-1)],frac=end-i;
  const x=blend(p.x,q.x,frac),y=blend(p.y,q.y,frac);
  const f=heat*min(1,p.phase/15,(rows[rows.length-1].phase-p.phase)/14);
  const back=max(0,i-Math.round(46*scale));
  band(ctx,rows,back,i,(v,t)=>.24*v.radius*sin(PI*t*1.66),
    (v,t)=>t*(v.radius*.68+scale*1.4)*smooth((1-t)*4),"#ffbc4c",f*.78);
  band(ctx,rows,back,i,(v,t)=>v.fan*.07+taper(t)*scale*1.67,
    (v,t)=>scale*t*(1.15+.18*v.radius)*smooth((1-t)*7),"#fff5bf",f*.98);
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-p.nx,p.ny));
  ctx.scale(scale,scale);
  const bloom=ctx.createRadialGradient(0,0,0,0,0,43);
  bloom.addColorStop(0,"#fffbd7");bloom.addColorStop(.12,"#ffea9ce8");bloom.addColorStop(.35,"#fbb54192");bloom.addColorStop(1,"#e7861400");
  ctx.globalAlpha=f;ctx.fillStyle=bloom;ctx.fillRect(-43,-43,86,86);
  ctx.scale(1.48,.5);ctx.fillStyle=bloom;ctx.fillRect(-43,-43,86,86);
  ctx.fillStyle="#fffbe2";ctx.beginPath();ctx.ellipse(0,0,11,3.8,0,0,2*PI);ctx.fill();
  ctx.restore();
  // The sparks take their direction from the local tangent. The same
  // specks detach in reverse when the reader moves back up the page.
  for(let k=0;k<32;k++){
    const t=(k*.618034+amount*5+age*.48)%1;
    const at=max(0,min(i,floor(end+3-37*scale*t)));
    const v=rows[at],angle=seed+k*2.4;
    const d=scale*((5+t*39)*sin(angle)+9*t*sin(t*4+angle*.3));
    const r=scale*(1-t)*(.66+abs(sin(k*17))**6*1.64);
    const a=v.x+v.nx*d+v.ny*6*t,b=v.y+v.ny*d-v.nx*6*t-14*t*t;
    ctx.globalAlpha=f*(1-t)*.94;
    ctx.fillStyle=k%3?"#fffae1":"#aa5920";
    ctx.beginPath();ctx.arc(a,b,r,0,2*PI);ctx.fill();
  }
  ctx.globalAlpha=1;
}
export function brush(canvas:HTMLCanvasElement,curve:Curve,style:Stroke) {
  const {rows,length}=sample(curve,style),last=rows.length-1;
  const pad=Math.ceil(55*style.scale)+4;
  let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
  for(const p of rows){l=min(l,p.x);r=max(r,p.x);a=min(a,p.y);b=max(b,p.y)}
  const x=floor(l)-pad,y=floor(a)-pad,w=Math.ceil(r)-x+pad,h=Math.ceil(b)-y+pad;
  // Keep the backing store close to the paint, including at ultrawide ratios.
  const dpi=min(2,max(1.15,window.devicePixelRatio||1),1480/max(w,h));
  const W=Math.ceil(w*dpi),H=Math.ceil(h*dpi);
  Object.assign(canvas.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
  const ctx=canvas.getContext("2d")!;
  const strength=style.kind==="wash"?.55:style.kind==="join"?.84:1;
  let cache:HTMLCanvasElement|null=null,previous=-1,frame=0,stamp=0,lastCooling=0;
  function prepare(){
    cache=document.createElement("canvas");
    cache.width=W;cache.height=H;
    const ink=cache.getContext("2d")!;
    if(previous===1){ink.drawImage(canvas,0,0);return}
    ink.setTransform(W/w,0,0,H/h,-x*W/w,-y*H/h);
    deposit(ink,rows,style);
  }
  // Build just the next strip in an idle slice. The leading edge is still
  // drawn synchronously at the exact position reached by the wheel.
  let pending=0;
  function anticipate(near:boolean){
    if(!near){
      if(pending){cancelIdleCallback(pending);pending=0}
      if(previous===0)cache=null;
      return;
    }
    if(!ctx||cache||previous!==0||pending||!window.requestIdleCallback)return;
    pending=requestIdleCallback(slot=>{
      pending=0;
      if(slot.timeRemaining()>5&&!cache&&previous===0)prepare();
    });
  }
  const render=(now:number)=>{
    const k=previous*last;
    const elapsed=sat((now-stamp)/680);
    ctx.resetTransform();ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
    ctx.save();ctx.setTransform(W/w,0,0,H/h,-x*W/w,-y*H/h);
    if(previous>=1){
      ctx.resetTransform();ctx.drawImage(cache!,0,0);ctx.restore();
      return;
    }
    // Bristles separate before leaving the paper. Shorten the tuft as it
    // meets the next stroke, where the original texture is already tapered.
    const tip=floor(k),p=rows[tip],q=rows[min(tip+1,last)],f=k-tip;
    const ex=blend(p.x,q.x,f),ey=blend(p.y,q.y,f);
    const span=min(58*style.scale,length*.29,(1-previous)*length*1.9);
    const step=length/last;
    const edge=(i:number,side:number)=>{
      const v=rows[i],reach=smooth((k-i)*step/max(.01,span));
      const d=side*pad*reach;
      ctx.lineTo(v.x+v.nx*d,v.y+v.ny*d);
    };
    ctx.save();ctx.beginPath();
    for(let i=0;i<tip;i+=2)edge(i,1);
    edge(tip,1);ctx.lineTo(ex,ey);edge(tip,-1);
    for(let i=tip-1;i>0;i-=2)edge(i,-1);
    edge(0,-1);
    ctx.clip();ctx.resetTransform();ctx.drawImage(cache!,0,0);ctx.restore();
    // Soften the wet edge along its own tangent, exclusively on this stroke.
    if(span>1){
      ctx.save();ctx.translate(ex,ey);
      ctx.rotate(Math.atan2(-blend(p.nx,q.nx,f),blend(p.ny,q.ny,f)));
      const fall=ctx.createLinearGradient(-span,0,0,0);
      fall.addColorStop(0,"#0000");fall.addColorStop(.38,"#0001");
      fall.addColorStop(.74,"#0009");fall.addColorStop(1,"#000");
      ctx.globalCompositeOperation="destination-out";ctx.fillStyle=fall;
      ctx.fillRect(-span,-pad,span+2,2*pad);ctx.restore();
      const start=max(0,tip-Math.round(span/step));
      const lift=smooth(span/16)*smooth(k/7);
      const [ink,earth,,gold]=colours[style.dye];
      band(ctx,rows,start,tip,(v,t)=>.17*v.fan*(1-t),
        (_,t)=>style.scale*.88*taper(t),earth,.74*lift);
      band(ctx,rows,start,tip,(v,t)=>(.28*v.fan+.74*v.radius)*taper(t),
        (_,t)=>style.scale*.47*taper(t),gold,.86*lift);
      band(ctx,rows,start,tip-3,(v,t)=>-(.44*v.fan+.63*v.radius)*taper(t),
        (_,t)=>style.scale*.34*taper(t),ink,.61*lift);
    }
    if(style.kind!=="wash"){
      reflection(ctx,rows,k,previous,style,1-.75*smooth(elapsed),elapsed);
    }
    ctx.restore();
  };
  const cool=(now:number)=>{
    frame=0;if(!cache)return;
    if(now-stamp>=48&&now-lastCooling>=40){render(now);lastCooling=now}
    if(now-stamp<680)frame=requestAnimationFrame(cool);
  };
  const paint=(v:number,still=false)=>{
    const amount=sat(v);
    if(previous===amount)return;
    canvas.style.opacity=String(amount===0?0:strength);
    if(amount===0||!ctx){
      cancelAnimationFrame(frame);frame=0;cache=null;
      if(canvas.width!==1)canvas.width=canvas.height=1;
      previous=0;return;
    }
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    if(!cache)prepare();
    previous=amount;stamp=performance.now()-(still?700:0);
    render(performance.now());
    if(amount===1){cancelAnimationFrame(frame);frame=0;cache=null}
    else if(!still&&!frame&&style.kind!=="wash")frame=requestAnimationFrame(cool);
  };
  return {paint,anticipate,dispose(){
    cancelAnimationFrame(frame);
    if(pending)cancelIdleCallback(pending);
    cache=null;
  }};
}
export type Brush=ReturnType<typeof brush>;
