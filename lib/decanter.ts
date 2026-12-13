import {HEIGHT, WIDTH, styles, FOOT, CX, LOW, type Pour, type Vintage} from "./service";

// Lower power path. Two transparent renders of the very same optical material
// supply the wall highlights. The trajectory and volume are computed live.
const atlas=new Map<string,Promise<HTMLImageElement>>();
function plate(name:string){
  let pending=atlas.get(name);
  if(!pending){
    const img=new Image();
    img.src="/media/art/vetro-"+name+".webp";
    pending=img.decode().then(()=>img);
    atlas.set(name,pending);
  }
  return pending;
}
export async function decanter(canvas:HTMLCanvasElement,family:Vintage){
  const c=canvas.getContext("2d")!;
  const [empty,filled]=await Promise.all([plate("vuoto"),plate(family.toLowerCase())]);
  const colours=styles[family];
  const oval=(x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{
    c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
  };
  return (f:Pour,label:HTMLImageElement)=>{
    c.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
    c.clearRect(0,0,WIDTH,HEIGHT);
    c.imageSmoothingQuality="high";
    const settled=f.amount>=.9999&&f.wake<.002;
    c.drawImage(settled?filled:empty,273,270,384,498);
    const y=f.level,level=LOW-y;
    if(level>0&&!settled){
      const r=103*Math.sqrt(Math.max(0,1-Math.max(0,(76-level)/76)**2));
      const slosh=1.35*f.wake*Math.cos(f.t*11);
      // Respect the volume of the bowl even on the lightweight renderer.
      // The clip follows its inner wall and returns along the meniscus.
      c.save();c.beginPath();
      c.moveTo(CX-r,y+slosh);
      if(y<439)c.lineTo(CX-103,439);
      const arc=Math.asin(Math.max(0,Math.min(1,(y+slosh-439)/76)));
      c.ellipse(CX,439,103,76,0,Math.PI-arc,arc,true);
      if(y<439)c.lineTo(CX+r,y+slosh);
      c.closePath();c.clip();
      c.drawImage(filled,273,270,384,498);c.restore();
      const juice=c.createLinearGradient(CX-r,0,CX+r,0);
      [colours[2],colours[1],colours[0],colours[0],colours[1],colours[2]].forEach((v,i)=>juice.addColorStop(i/5,v));
      oval(CX,y+slosh,r,r*.111,juice);
      c.strokeStyle=colours[3]+"9c";c.lineWidth=1.4;c.stroke();
      if(f.family==="Brut"){
        for(let i=0;i<32;i++){
          const u=(f.t*.32+i*.618)%1,dx=r*.77*Math.sin(4.87*i)*Math.sqrt(1-u);
          oval(CX+dx,y+u*level*.92,.66+(i%3)*.28,1.08,colours[3]+"9e");
        }
      }
      if(f.wake>.01){
        const x=Math.max(CX-r*.74,Math.min(f.hit,CX+r*.74));
        oval(x,y+slosh,Math.min(7,r*.31),1.93*f.wake,colours[0]);
        for(let j=0;j<3;j++){
          const phase=(f.t*2.7+j/3)%1;
          const radius=Math.min(.46*r,8+phase*29);
          c.beginPath();c.ellipse(x,y+slosh,radius,radius*.14,.028,0,Math.PI*2);
          c.strokeStyle=colours[3];c.lineWidth=.92;c.globalAlpha=(1-phase)*f.wake*.72;c.stroke();
        }
        c.globalAlpha=1;
      }
    }
    if(f.lift<.32){
      c.save();c.translate(728,FOOT-1.6);c.scale(1,.11);
      const sd=c.createRadialGradient(0,0,0,0,0,f.heel*1.6);
      sd.addColorStop(0,"#2b1003");sd.addColorStop(.58,"#321500b5");sd.addColorStop(1,"#31140300");
      c.globalAlpha=1-f.lift/.32;oval(0,0,f.heel*1.6,f.heel*1.6,sd);c.restore();
    }
    c.save();c.translate(f.x,f.y);c.rotate(f.a);
    c.drawImage(label,0,f.cut,540,1368-f.cut,-270*f.scale,13.4,540*f.scale,(1368-f.cut)*f.scale+.6);
    const r=f.radius;
    const foil=c.createLinearGradient(-r,0,r,0);
    ["#381508","#ecc081","#543615","#6f4921","#fff3bb","#532711"].forEach((v,i)=>foil.addColorStop(i/5,v));
    c.fillStyle=foil;c.fillRect(-r,0,2*r,16);
    oval(0,0,r+1.6,8.35,foil);oval(0,0,r-2,6,"#211208");
    if(f.lift>.7)oval(0,0,r-3,4.7,colours[0]);
    c.restore();
    if(f.head<=f.tail)return;
    const jet=new Path2D(),glint=new Path2D();
    for(let n=0;n<2;n++){
      for(let j=0;j<=42;j++){
        const u=f.tail+(f.head-f.tail)*(n?1-j/42:j/42);
        const x=f.sx+u*(f.hit-f.sx)+.69*u*Math.sin(f.t*27-20*u);
        const py=f.sy+(y-f.sy)*(.22*u+.78*u*u);
        const w=f.flow*(5.65-u*2.37);
        jet.lineTo(x+(n?-w:w),py);
        if(n===0)glint.lineTo(x+.4*w,py);
      }
    }
    jet.closePath();
    const flow=c.createLinearGradient(0,f.sy,0,y);
    flow.addColorStop(0,colours[0]);flow.addColorStop(.59,colours[2]);flow.addColorStop(1,colours[1]);
    c.fillStyle=flow;c.fill(jet);
    const cap=(u:number)=>{const a=f.flow*(5.65-u*2.37);
      oval(f.sx+u*(f.hit-f.sx)+.69*u*Math.sin(f.t*27-20*u),f.sy+(y-f.sy)*(.22*u+.78*u*u),a,a,flow)};
    cap(f.tail);cap(f.head);c.strokeStyle=colours[3]+"aa";c.lineWidth=1.35*f.flow;c.stroke(glint);
  };
}
