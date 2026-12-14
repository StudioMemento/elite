import {pagePosition, pageHeight} from "./continuity";
import {emblem} from "./social";
import {border} from "./borders";
import {curve,ellipse,nib,hair,PI,prepare,foil,dot} from "./engraving";
import {ease} from "./scene";

// A single printed swatch supplies each small rule. It has the same copper
// ridge and dry margins as a full-size path but no running animation loop.
export function ornaments(){
  const root=document.documentElement;
  if(root.style.getPropertyValue("--ink-rule"))return;
  const stamp=document.createElement("canvas");
  border(prepare(stamp,256,256),256,256,1,"print");
  root.style.setProperty("--ink-mount","url("+stamp.toDataURL()+")");
  const pin=prepare(stamp,260,260);
  pin.translate(130,130);pin.scale(1.15,1.15);emblem(pin,"maps");
  root.style.setProperty("--ink-maps","url("+stamp.toDataURL()+")");
  // Two strokes of the same pen meet below the reservation text.
  const pen=prepare(stamp,244,28);
  for(const s of [-1,1]){
    pen.save();pen.translate(122,14);pen.scale(s,1);
    nib(pen,curve(12,0,45,-4,54,4,118,-2),1,3.8,28+s,"ochre");
    hair(pen,curve(18,3,33,1,77,8,105,-1),1.46,"#b97929",.9,1,44);
    hair(pen,curve(29,-3,58,-6,84,5,121,-2),.97,"#703012",.83,1,42);
    pen.restore();
  }
  pen.save();pen.translate(122,14);pen.rotate(.7854);
  const gleam=pen.createLinearGradient(-5,-6,6,6);
  ["#5d3216","#ba7929","#ffe59b","#9a5917","#633113"].forEach((v,i)=>gleam.addColorStop(i/4,v));
  pen.fillStyle=gleam;pen.fillRect(-5,-5,10,10);pen.restore();
  root.style.setProperty("--ink-reserve","url("+stamp.toDataURL()+")");
  const div=prepare(stamp,338,24);
  for(const side of [-1,1]){
    div.save();div.translate(169,12);div.scale(side,1);
    nib(div,curve(20,0,85,1.5,114,-1,165,0),1,2.2,17+side,"honey");
    hair(div,curve(21,1,44,5,121,-.5,156,0),1.2,"#fbd185",.95,1,38);
    hair(div,curve(16,0,19,-1,22,-4,33,-4),2,"#dbaf61",.89);
    dot(div,11,0,1.8,"#f7cf82");
    div.restore();
  }
  div.save();div.translate(169,12);div.rotate(.7854);
  div.fillStyle=foil(div,-5,-5,6,6,"honey");
  div.fillRect(-4.6,-4.6,9.2,9.2);div.restore();
  root.style.setProperty("--ink-separator","url("+stamp.toDataURL()+")");
  // The small-size proof has a wider, dark spine for reliable contrast.
  const penLine=prepare(stamp,144,26);
  hair(penLine,curve(3,14,24,10,102,13,141,12),6.4,"#502710",.97,1,72);
  nib(penLine,curve(4,13,22,10,106,13,140,12),1,4.2,17,"ochre");
  hair(penLine,curve(20,16,56,11,81,18,140,12),1.52,"#cf8d34",.94,1,64);
  root.style.setProperty("--ink-key","url("+stamp.toDataURL()+")");
  const ring=prepare(stamp,92,92);
  for(const s of [-1,1]){
    nib(ring,ellipse(46,46,40,40,PI*.24,PI*s),1,3.8,13+s*4,"copper");
    hair(ring,ellipse(46,46,42,42,PI*.36,PI*.64*s),1.37,"#98602c",.89,1,39);
  }
  root.style.setProperty("--ink-ring","url("+stamp.toDataURL()+")");
  const stroke=prepare(stamp,240,22);
  nib(stroke,curve(3,10,89,6,129,16,237,10),1,5,85,"ochre");
  hair(stroke,curve(4,11,101,16,117,6,236,10),2.85,"#5c311c",.94);
  root.style.setProperty("--ink-rule","url("+stamp.toDataURL()+")");
}
const titles=[
  ".phrasing>h2:not(:has(a))",".phrasing>h3:not(:has(.scroll-type))",".phrasing>h2>a",
  ".phrasing>p",".phrasing>blockquote",".phrasing>.small",".phrasing>.rule-link",
  ".scroll-type",".carta-tabs button>span",".section-lead>.small",
  ".course-copy h3",".course-copy p",".course-copy .pairing",".menu-heading h2",".dish-row em",
  ".illustrated figcaption h3",".illustrated figcaption p",".cellar-window h2",
  ".bottle-caption h3",".bottle-caption p",".event-tabs button",
  ".studio-link a>span",".album-caption em",".contacts .flow-item span",".contacts .reception h2",".footbar .rule-link",
  ".guest-heading h2",".review-copy blockquote",".review-copy p",".review-copy cite"
].join(",");
export function lettering(still:boolean){
  ornaments();
  let view=0,active:{el:HTMLElement;top:number;distance:number;letters:boolean;prev:number}[]=[];
  const release=()=>{
    for(const {el} of active){
      el.classList.remove("ink-letters","inked-text");
      el.style.removeProperty("--wet-edge");
    }
  };
  const measure=()=>{
    // Each date or headline gets a single sheet of gold. Read offsets in
    // normal flow so the ink stays aligned when letters move independently.
    const registers=Array.from(document.querySelectorAll<HTMLElement>(":is(h2,h3) .scroll-type")).flatMap(el=>{
      const chars=Array.from(el.querySelectorAll<HTMLElement>(".reveal-char"));
      if(!chars.length)return [];
      const boxes=chars.map(e=>pagePosition(e));
      const first=boxes[0].left,last=boxes[boxes.length-1];
      return chars.map((node,i)=>({node,x:first-boxes[i].left,w:last.left+last.width-first}));
    });
    for(const {node,x,w} of registers){
      node.style.setProperty("--line-width",w+"px");
      node.style.setProperty("--letter-pos",x+"px");
    }
    if(still)return;
    view=pageHeight();
    release();
    active=Array.from(document.querySelectorAll<HTMLElement>(titles)).filter(el=>!el.closest(".turning")).map(el=>{
      const box=pagePosition(el);
      const letters=el.classList.contains("scroll-type");
      const size=Math.min(view*.37,view*.244+box.height*.65);
      const late=el.closest(".course-copy")?view*.101:el.closest(".memo-caption")?view*.067:0;
      return {el,top:box.top-view*.958+late,distance:size,letters,prev:-1};
    });
  };
  const paint=(y:number)=>{
    for(const a of active){
      const amount=ease(0,a.distance,y-a.top);
      if(a.prev===amount)continue;
      const alive=amount>0&&amount<1;
      if(!a.el.isConnected)continue;
      const cls=a.letters?"ink-letters":"inked-text";
      if(alive){
        if(!a.el.classList.contains(cls))a.el.classList.add(cls);
        a.el.style.setProperty("--wet-edge",((1-amount)*100).toFixed(2)+"%");
      }else if(a.prev>0&&a.prev<1){
        a.el.classList.remove(cls);a.el.style.removeProperty("--wet-edge");
      }
      a.prev=amount;
    }
  };
  return {measure,paint,release};
}
