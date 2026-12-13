import {clamp,ease} from "./math";
import {seedOf,type Curve} from "./pigment";
import {type Pen,PI,tau,sin,cos,min,max,curve,ellipse,pt,nib,hair,glint,dot,foil} from "./engraving";

// An unfolding leaf. The two sides turn independently about the midrib.
// Coordinates run along the branch, never in the frame of the viewport.
function blade(c:Pen,x:number,y:number,angle:number,len:number,seed:number,growth:number,wind:number,broad=false){
  if(growth<=.001)return;
  const rand=seedOf(seed*533+91),fold=.22+.78*growth,phase=seed*2.7;
  const lean=wind*sin(phase+wind*3),bend=11*sin(phase)+lean*10;
  c.save();c.translate(x,y);
  c.rotate(angle+lean*.11+.27*(1-growth)*cos(phase));
  c.scale(len*growth/100,len*growth*fold/100);
  const mid=(t:number)=>bend*(sin(PI*t)*.58+t*t*.48)+lean*5*t*t;
  const side=(s:number,t:number)=>{
    const a=sin(PI*clamp(t));
    const scallop=broad?1+.135*cos(t*PI*6+phase*.14)+.08*cos(t*PI*11.7):1;
    const spread=(broad?36:14+5*cos(phase))*a**.82*(1+.23*cos(t*PI))*scallop;
    return mid(t)+s*spread*(1+s*.21*sin(phase+wind*3));
  };
  c.globalAlpha*=.57+.43*growth;
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(0,0);
    for(let i=1;i<=52;i++){
      const t=i/52;
      c.lineTo(t*100,side(s,t)+s*(i%2===0?0:rand()*1.45));
    }
    for(let i=50;i>=0;i--)c.lineTo(i*2,mid(i/50));
    c.closePath();
    const g=c.createLinearGradient(0,0,95,s*12);
    const gold=(s===1)!==(seed%2===0);
    g.addColorStop(0,gold?"#955224b8":"#583014dc");
    g.addColorStop(.35,gold?"#e8ac56b5":"#a15a28be");
    g.addColorStop(.7,gold?"#efb66163":"#c88a44b0");
    g.addColorStop(1,"#a25a24b0");
    c.fillStyle=g;c.fill();
    c.strokeStyle=gold?"#a766339e":"#7f421dca";c.lineWidth=.85;c.stroke();
    c.save();c.clip();
    for(let i=0;i<31;i++){
      const u=.025+.03*i,v=min(1,u+.17+.066*sin(i*.36));
      const top=side(s,v);
      c.beginPath();c.moveTo(100*u,mid(u));
      c.quadraticCurveTo(100*(u+.10),mid(u)+s*(2+rand()*2),100*v,top);
      c.strokeStyle=i%5===1?"#ffdfa1de":i%5===2?"#7a361786":i%2?"#622c1840":"#ffe9a84d";
      c.lineWidth=i%5===1?1.13:.66;c.stroke();
    }
    for(let i=0;i<20;i++){
      const u=rand();dot(c,u*100,side(s,u)*rand(),.32+rand()*.77,i%3?"#673214":"#fff7c0",.39);
    }
    c.restore();
  }
  hair(c,t=>pt(t*100,mid(t)),2.15,"#77401b",.95);
  hair(c,t=>pt(t*100,mid(t)-.82),1.2,"#ffdf87",.98);
  c.restore();
}
// The lateral lobes of a plane leaf unfold from one joint.
function plane(c:Pen,stem:Curve,at:number,r:number,theta:number,seed:number,d:number,wind:number){
  const u=stem(at),a=theta+wind*.18;
  const petiole=curve(u.x,u.y,u.x+4,u.y+6,u.x+r*.17*cos(a),u.y+r*.25,u.x+.51*r*cos(a),u.y+.48*r*sin(a));
  hair(c,petiole,1.9,"#7f4318",.86,ease(0,.27,d));
  const joint=petiole(1);
  for(const i of [-2,2,-1,1,0]){
    const f=Math.abs(i);
    blade(c,joint.x,joint.y,a+i*.696,(1-f*.19)*r,seed+i,ease(.17+.14*f,1,d),wind,true);
  }
  glint(c,joint.x,joint.y,6,.45*d);
}
function grape(c:Pen,x:number,y:number,r:number,k:number,seed:number,phase:number){
  if(k<=0)return;
  c.save();c.translate(x,y);c.rotate(.19*sin(14*seed));c.scale(k,k*(1.15+.09*sin(11*seed)));
  const g=c.createRadialGradient(-r*.36,-r*.54,0,0,0,r);
  const pale=seed%4===0;
  g.addColorStop(0,"#ffd48c");g.addColorStop(.22,pale?"#e2a565":"#ba7455");
  g.addColorStop(.63,pale?"#904021":"#652331");g.addColorStop(.94,"#512319");g.addColorStop(1,"#b86d29");
  c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=g;c.fill();
  for(let i=0;i<6;i++)hair(c,ellipse(0,0,r*(.53+i*.073),r*(.72+i*.046),.08+i*.1,1.9),.67,"#f8bc6f",.59);
  for(let j=0;j<17;j++){
    const a=seed+j*4.54,n=r*(.55+.33*sin(12*j+seed));
    dot(c,cos(a)*n,sin(a)*n,r*(.019+j%3*.008),j%3?"#ffdfa3":"#4e1b12",.49);
  }
  dot(c,-r*.29,-r*.55,r*.18,"#fff1c0",.93,r*.077,-.63);
  if(seed%3===0)glint(c,-.36*r,-r*.54,r*.67,ease(.1,.94,phase));
  c.restore();
}
export type Tree="platano"|"noce"|"uva"|"sprig"|"vine"|"filari";
export function garden(c:Pen,w:number,h:number,p:number,time:number,kind:Tree){
  c.save();
  const calm=sin(4.4*time+.23)*.64;
  if(kind==="filari"){
    // The hills are printed on the page, the contours are pulled out in ink.
    c.scale(w/500,h/180);
    for(let i=0;i<3;i++)hair(c,curve(14,150-i*3,152,45+i*13,211,172-i*41,488,50+i*25),
      i?1.1:2.1,foil(c,14,150,488,55),i?.42:.75,ease(i*.18,1,p));
  }else if(kind==="sprig"){
    c.scale(w/150,h/54);
    const branch=curve(3,38,64,43,78,7,147,17);
    nib(c,branch,p,2.1,1,"honey");
    for(let i=0;i<9;i++){
      const t=.176+i*.083,u=branch(t);
      blade(c,u.x,u.y,i%2?.44:3.92,24+i%3*3,9+i,ease(t*.75,t*.75+.35,p),calm*.38);
    }
  }else if(kind==="platano"||kind==="vine"){
    const sky=kind==="vine";
    c.scale(w/412,h/216);
    const b=curve(-5,17,75,1,153,100+calm*8,305,65+calm*12);
    nib(c,b,ease(0,.68,p),sky?3.7:5,77,"copper");
    const joint=b(.442);
    const more=curve(joint.x,joint.y,193,78,248,14,395,41-7*calm);
    nib(c,more,ease(.28,.99,p),2.1,14,"straw",.93);
    for(const [i,t,a,r] of [[0,.23,1.7,99],[1,.55,1.08,80],[2,.82,.59,60],[3,.46,2.86,56]]){
      const k=ease(.04+t*.51,.51+t*.59,p);
      plane(c,b,t,r,a,i*37+7,k,calm*(.4+t*.6));
    }
    for(let i=0;i<3;i++){
      const v=more(.5+i*.145);
      blade(c,v.x,v.y,i===1?-1:.58,49-i*4,32+i,ease(.51+i*.074,.87+i*.062,p),calm*.74);
    }
    hair(c,curve(258,73,340,65,344,135,397,101),1.25,"#b56b34",.8,ease(.6,1,p));
    hair(c,curve(312,78,349,94,304,108,322,83),1.45,"#905625",.84,ease(.77,1,p));
    if(sky)for(let i=0;i<9;i++){
      const t=.78+i*.023,v=more(t);
      dot(c,v.x,v.y+(i%3-1)*11,i%4===2?1.78:.86,"#b17130",ease(.5,.98,p)*.72);
    }
  }else if(kind==="noce"){
    c.scale(w/240,h/275);
    const b=curve(-10,36,81,31,104,121,199,139+9*calm);
    nib(c,b,ease(0,.72,p),3.7,61,"ochre");
    for(let i=0;i<9;i++){
      const t=.17+i*.096,u=b(t);
      blade(c,u.x,u.y,i%2===0?1.36:-.77,83-i*3,4+i,ease(.6*t,.6*t+.46,p),calm,i===8);
    }
    const a=b(.53);
    for(let i=0;i<2;i++){
      const x=a.x+2+i*38,y=a.y+104+i*23+calm*(3+i);
      hair(c,curve(a.x,a.y,a.x-10,a.y+24,x+14,y-35,x,y),2.8,"#784122",.88,ease(.35,.68,p));
      const q=ease(.53+i*.10,.94+i*.06,p);
      if(!q)continue;
      c.save();c.translate(x,y-22*(1-q));c.rotate(i?.45:-.19);c.scale(q,q);
      const shell=c.createRadialGradient(-13,-12,0,0,0,32);
      shell.addColorStop(0,"#ffdfa1");shell.addColorStop(.52,"#c08449");shell.addColorStop(1,"#77411d");
      c.fillStyle=shell;c.beginPath();c.ellipse(0,0,25,30,0,0,tau);c.fill();
      for(let j=0;j<20;j++){
        const d=(j-10)*.094;
        hair(c,t=>pt((23*d+sin(28*t+j*4)*1.47)*sin(t*PI),-29*cos(PI*t)),
          j===10?3:1.04,j%3===0?"#ffe09c":"#5d2914",.79);
      }
      nib(c,ellipse(0,0,25,30),1,1.64,i+3);c.restore();
    }
  }else{
    c.scale(w/230,h/288);
    const b=curve(245,13,170,17,115,74,89,116+9*calm);
    nib(c,b,ease(0,.55,p),3.9,5,"straw");
    plane(c,b,.35,77,2.98,7,ease(.08,.72,p),calm);
    plane(c,b,.61,64,2.38,34,ease(.18,.76,p),calm*.8);
    const g=b(.61);
    nib(c,curve(g.x,g.y,153,101,135,120,105,159),ease(.25,.68,p),2.39,32,"copper");
    const rng=seedOf(543);
    // Each berry hangs from the same rachis. The far side fills in first.
    let i=0;
    for(const layer of [0,1])for(let row=0;row<6;row++){
      const count=6-row-layer;
      for(let j=0;j<count;j++){
        const x=124+(j-(count-1)*.5)*22-6*row+9*rng()+3*sin(row*1.6);
        const y=113+row*22+layer*11+rng()*10+6*cos(j*2.7);
        const k=.29+.072*row+.07*layer+randStep(i);
        grape(c,x,y,12+rng()*4,ease(k,k+.22,p),i++,(sin(5*time+row+j)+1)/2);
      }
    }
    hair(c,curve(111,77,147,79,222,102,197,174),1.5,"#91531e",.94,ease(.31,.91,p));
  }
  c.restore();
}
const randStep=(i:number)=>(i*31%37)*.001;

// Two small branches spring from the shoulders of the villa. Coordinates
// are measured outwards from the photograph, so the ink never covers it.
export function tendril(c:Pen,p:number,right:boolean){
  if(p<=0)return;
  const seed=right?52:21;
  const stem=curve(9,148,80,164,right?172:113,right?42:16,307,70);
  const gold=foil(c,9,119,262,54,"honey");
  hair(c,stem,4.2,"#633519",.52,p,58);
  hair(c,stem,2.88,gold,.99,p,58);
  hair(c,t=>{const a=stem(t);return pt(a.x,a.y+3*sin(6*t))},1.42,"#ffe1a0",.99,p,60);
  const branch=stem(.38);
  const curl=curve(branch.x,branch.y,152,66,167,174,238,125);
  hair(c,curl,2,gold,.96,ease(.38,.92,p),56);
  const vine:Curve=t=>{
    const a=PI*(.305-3.46*t),r=32*(1.-t)+1;
    return pt(218.95+cos(a)*r,98.+sin(a)*r);
  };
  hair(c,vine,1.63,gold,.9,ease(.70,1,p),72);
  for(const [i,t,a,r] of [[1,.15,-1.33,46],[2,.29,.17,42],[3,.48,-1.3,39],[4,.54,.24,41],[5,.685,-1.18,37],[6,.79,.43,30],[7,.86,-.52,31]]){
    const g=ease(t*.84,t*.84+.25,p),v=stem(t);
    blade(c,v.x,v.y,a+(right?.09:-.06),r,seed+i,g,(1.-g)*.83,i===1||i===3||i===6);
  }
  const sprout=stem(.37),k=ease(.38,.57,p);
  hair(c,curve(sprout.x,sprout.y,100,153,110,175,108,194),2.3,"#925326",.88,k);
  for(let i=0;i<9;i++){
    const u=108+(i%3-1)*(i<6?13:7)+sin(i*4.3)*2;
    const v=164+Math.floor(i/3)*14+(i%3===1?7:0);
    const born=.56+.019*i,peel=ease(born,born+.186,p);
    // Keep each berry on its own pedicel at every intermediate fraction.
    hair(c,curve(106,v-14,109,v-7,u,v-13,u,v),1.45,"#945b23",.93,ease(born-.09,born+.03,p));
    grape(c,u,v,8.9-(i>5?1.9:0),peel,seed+i,k);
  }
  const wet=stem(p);
  glint(c,wet.x,wet.y,19,.88*sin(PI*p));
}
