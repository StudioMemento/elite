import {curve,glint,hair,nib,type Pen} from "./engraving";
import {ease} from "./math";

// The white field of the plate carries no ink. Develop the two narrow margins
// on a transparent surface, once per layout. Leave the site's paper exposed.
export function engrave(c:Pen,plate:HTMLImageElement,w:number,h:number,phone:boolean){
  c.clearRect(0,0,w,h);
  const W=plate.naturalWidth||plate.width,H=plate.naturalHeight||plate.height;
  const artH=phone?Math.min(h*.78,w*1.04):h;
  const artW=Math.max(w*.83,Math.min(w*1.08,artH*3.1));
  const span=phone?artH*.79:artW*.28;
  const bleed=phone?span-w*.292:Math.min(span*.092,w*.023);
  const rim=phone?Math.min(w*1.22,h*1.19):Math.min(h*1.32,w*1.18);
  const ground=h*(phone?.88:.93)-rim*87/1200;
  const top=Math.max(0,ground-artH*.843);
  for(const s of [-1,1]){
    const x=Math.round(s<0?-bleed:w+bleed-span);
    c.drawImage(plate,s<0?0:W*.72,0,W*.28,H,x,top,span,artH);
    const left=Math.max(x,0),width=Math.min(w-left,Math.ceil(span+x-left));
    const pixels=c.getImageData(left,0,width,h);
    const rgba=pixels.data;
    const curve=new Float32Array(256);
    for(let i=0;i<256;i++)curve[i]=Math.pow(Math.max(0,(246-i)/246),.82);
    for(let j=0;j<h;j++){
      const v=(j-top)/artH;
      const weight=ease(0,.067,v)*(1-ease(.89,1,v))*(phone?.58:.94);
      for(let i=0;i<width;i++){
        const a=(i+j*width)*4;
        if(!rgba[a+3])continue;
        const u=(s<0?i+left:w-i-left)/w;
        const fade=1-ease(phone?.124:.182,phone?.283:.285,u);
        rgba[a+3]*=weight*fade*curve[rgba[a+1]];
      }
    }
    c.putImageData(pixels,left,0);
  }
  c.save();
  c.globalCompositeOperation="source-in";
  const ink=c.createLinearGradient(0,0,w,h*.43);
  const colours=["#603312","#99541b","#c58431","#672e0a","#8e531f","#d29840","#67371a",
    "#99541b","#67371a","#ba7b31","#6c3511","#a76627","#562b12"];
  colours.forEach((v,i)=>ink.addColorStop(i/(colours.length-1),v));
  c.fillStyle=ink;c.fillRect(0,0,w,h);c.restore();
  // Irregular, converging strokes under the foot give the glass and the
  // engravings a common horizon without adding a solid countertop.
  const k=Math.max(.56,Math.min(1.7,w/1320));
  for (const sign of [-1,1]){
    c.save();c.translate(w*.5,ground);c.scale(sign,1);
    nib(c,curve(.35*w,-h*.048,.28*w,h*.008,.22*w,0,w*.016,h*.004),1,1.9*k,117+sign,"ochre",.81);
    hair(c,curve(.37*w,-.069*h,.32*w,-.024*h,w*.29,0,w*.16,0),1.04*k,"#924915",.69,1,90);
    for(let i=0;i<18;i++){
      const y=h*(.0011+i*.0017),x=(.016+i*.011)*w;
      const l=w*(.045+.08*Math.abs(Math.sin(i*37+sign)));
      hair(c,curve(x-l,y,x,y*1.22,x+.7*l,y*1.11,x+l,y*.61),k*.92,i%2?"#733313":"#b07532",.47-i*.017,1,18);
    }
    glint(c,w*.241,-h*.003,k*8,.58);
    c.restore();
  }
}
