import {brush,cubic,type Brush,type Curve,type Dye,type Point} from "./pigment";
import {clamp} from "./scene";

// The angles are the points at which the brush meets and leaves each dish.
// A paired, much lighter impression suggests glaze on the opposite lip.
const studies=[
  {dye:"ochre",arrive:.33,leave:.61,depth:1.04,swing:.31,echo:.82},
  {dye:"straw",arrive:.52,leave:.28,depth:1.18,swing:.48,echo:1.19},
  {dye:"copper",arrive:.25,leave:.43,depth:.91,swing:.23,echo:.68},
  {dye:"wine",arrive:.68,leave:.26,depth:1.06,swing:.37,echo:.89},
  {dye:"honey",arrive:.38,leave:.51,depth:1.08,swing:.44,echo:1.09}
] as const;
export const centres=studies.map((_,i)=>(i+.5)/studies.length);
const {PI,sin,cos,min,max,abs}=Math;
type Box={x:number;y:number;radius:number};
type Run={line:Brush;start:number;stop:number};
export function tasting(road:HTMLElement){
  const area=road.querySelector<HTMLElement>(".trail-drawing")!;
  const plates=Array.from(road.querySelectorAll<HTMLElement>(".course-image"));
  const slots=Array.from(area.querySelectorAll("canvas"));
  let runs:Run[]=[],key="";
  const dispose=()=>{runs.forEach(r=>r.line.dispose());runs=[]};
  const measure=()=>{
    const bounds=road.getBoundingClientRect();
    const boxes:Box[]=plates.map(el=>{
      const rect=el.getBoundingClientRect();
      return {x:rect.left-bounds.left+rect.width/2,y:rect.top-bounds.top+rect.height/2,radius:rect.width/2};
    });
    const W=bounds.width,H=bounds.height;
    const size=[W,H,devicePixelRatio,...boxes.flatMap(p=>[p.x,p.y,p.radius])].join(",");
    if(size===key||!W||!H)return;
    key=size;dispose();
    const k=min(1.18,max(.66,W/925)),phone=clamp((720-W)/315);
    const add=(curve:Curve,start:number,stop:number,kind:"rim"|"wash"|"bridge",dye:Dye,seed:number,scale:number)=>{
      const line=brush(slots[runs.length],curve,{kind,dye,scale:k*scale,seed});
      runs.push({line,start,stop});
    };
    let point:Point={x:W*.5,y:1},time=0,lastAngle=0;
    for(let i=0;i<5;i++){
      const side=i%2?-1:1,at=centres[i],{x,y,radius}=boxes[i];
      const {dye,swing,depth,echo}=studies[i];
      const arrive=studies[i].arrive+.085*phone,leave=studies[i].leave+.095*phone;
      const R=radius+k*13;
      const rim:Curve=t=>{
        const angle=arrive+t*(PI-arrive-leave);
        const r=R+k*4.4*sin(PI*t)**2*sin(t*5+i*3.1);
        return {x:x-side*r*sin(angle),y:y-r*cos(angle)};
      };
      const opposite:Curve=t=>{
        const angle=-.31+i*.062+t*(PI*echo);
        const r=radius+k*(6.2+12.6*sin(i*.91+PI*t));
        return {x:x+side*r*sin(angle),y:y-r*cos(angle)};
      };
      const enter=rim(0),gap=enter.y-point.y,dx=enter.x-point.x;
      // Preserve the tangent at each lip, even on a narrow phone where
      // the diagonal between courses is longer than the plate diameter.
      const hand=(angle:number,len:number)=>Math.sign(len)*min(abs(len),max(1,gap)*.8/Math.tan(angle));
      const dx1=i===0?dx*.12:hand(lastAngle,dx*swing);
      const dx2=hand(arrive,dx*(i===0?.52:.7-swing*.76));
      const a={x:point.x+dx1,y:point.y+(i===0?gap*.52:Math.tan(lastAngle)*abs(dx1))};
      const b={x:enter.x-dx2,y:enter.y-Math.tan(arrive)*abs(dx2)};
      const lead=at-(.061-.012*phone);
      const exit=at+(.061-.012*phone);
      add(cubic(point,a,b,enter),time,lead,"bridge",dye,31+i*3,i===0?.91:1.05);
      add(rim,lead,exit,"rim",dye,58+i*4,depth);
      add(opposite,at-.012,exit+.017,"wash",dye,22+i,.68);
      time=exit;point=rim(1);lastAngle=leave;
    }
    const last={x:W*.5,y:H};
    const pull=min((last.x-point.x)*.54,(H-point.y)*.74/Math.tan(lastAngle));
    add(cubic(point,{x:point.x+pull,y:point.y+pull*Math.tan(lastAngle)},
      {x:last.x-W*.025,y:H-(H-point.y)*.58},last),time,1,"bridge","honey",71,.88);
  };
  return {measure,paint(progress:number,still:boolean,near:boolean){
    for(const {line,start,stop} of runs){
      line.paint(still?1:(progress-start)/(stop-start),still);
      if(!still)line.anticipate(near&&progress>=start-.22&&progress<=start);
    }
  },dispose};
}
