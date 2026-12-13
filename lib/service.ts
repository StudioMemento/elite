import {clamp,ease,mix} from "./math";

// The glass, bottle and receiver have one coordinate system, in millimetre-like
// drawing units. The measured capsule, shoulder and heel vary for each label.
export const WIDTH=1200, HEIGHT=800, DURATION=5.65, FOOT=713, CX=465, RIM=302, LOW=515;
export const styles={
  Red: ["#24070f","#620d20","#a12630","#e38468"],
  White:["#795223","#b0843e","#d3a85d","#f0daa4"],
  Amber:["#702a0e","#9f4b1b","#ce7633","#e8ba6e"],
  Sweet:["#693d14","#a25e21","#db9842","#f9db98"],
  Brut:["#85632a","#b89952","#d7bb78","#f0ddaa"]
};
export type Vintage=keyof typeof styles;
export function vintage(id:string):Vintage{
  return id==="oslavia"?"Amber":id==="ramandolo"?"Sweet":id==="brut"?"Brut":
    id==="adelchi"||id==="friulano"?"White":"Red";
}
// source y just below the opened capsule, half neck width, heel radius
const sizes:Record<string,number[]>={
  brut:[131,66,180],adelchi:[98,57.5,143],friulano:[98,58,143],oslavia:[98,66,159],
  refosco:[99,61,161],cialla:[99,62.5,162],sosso:[98,61,160],ramandolo:[318,59,126]
};
const first=1.48,last=3.97;
const settle=2.61, resume=3.55, finish=6.12;
export const serviceDuration=(id:string)=>DURATION+(vintage(id)==="Brut"?finish-last:0);
const sparkling=(t:number)=>{
  const fraction=.30*clamp((t-first)/(settle-first))+.70*clamp((t-resume)/(finish-resume));
  return t<first?t:t>finish?last+t-finish:first+fraction*(last-first);
};
const smoother=(a:number,b:number,q:number)=>{
  const t=clamp((q-a)/(b-a));
  return t*t*t*(10+t*(-15+6*t));
};
function pose(id:string,seconds:number){
  // Let the mousse settle without losing the position of the shoulder.
  const brut=vintage(id)==="Brut";
  const pause=brut?ease(settle-.25,settle+.27,seconds)*(1-ease(resume-.31,resume+.06,seconds)):0;
  const t=brut?sparkling(seconds):seconds;
  const [cut,neck,heel]=sizes[id]??sizes.cialla;
  const scale=.424, length=(1368-cut)*scale+14;
  const lift=smoother(.12,1.43,t)*(1-smoother(4.28,5.55,t));
  const tilt=smoother(.31,1.66,t)*(1-smoother(4.04,5.37,t));
  const pour=ease(1.48,3.98,t);
  const twist=ease(3.69,4.14,t)*(1-ease(4.25,5.43,t));
  // Bring the bottle across only once its heel is clear. The last few
  // degrees are a slow change in pitch as the level in the bottle falls.
  const a=-(95.6+7.9*pour-10.7*twist-13.6*pause)*tilt*Math.PI/180;
  const x=mix(728,503,lift)+22*Math.sin(lift*Math.PI)+twist*10+pause*6;
  const y=mix(FOOT-length,252,lift)-49*Math.sin(lift*Math.PI)-twist*13-13*pause+1.6*pour*lift;
  const radius=neck*scale;
  const cos=Math.cos(a),sin=Math.sin(a);
  // Lower, wet side of the actual mouth, transformed by the same rotation
  // as the bottle. Keep the stream a little inside the opening at birth.
  const wet=-radius*.55;
  return {x,y,a,lift,roll:.235*twist+.026*tilt+.049*pause,radius,cut,heel:heel*scale,scale,
    lipX:x+wet*cos-sin*.65,lipY:y+wet*sin+cos*.65};
}
export function serviceFrame(id:string,time:number){
  const family=vintage(id),brut=family==="Brut";
  const t=Math.max(0,Math.min(serviceDuration(id),time));
  const b=pose(id,t);
  const a=brut&&t>=resume?resume:first;
  const stop=brut?(a===first?settle:finish):last;
  const contact=pose(id,Math.min(stop,t));
  const flight=.15;
  const filled=(start:number,end:number)=>{
    const u=clamp((t-start-flight)/(end-start));
    return u*u*(3-2*u)*.36+.64*u;
  };
  const amount=brut?.30*filled(first,settle)+.70*filled(resume,finish):filled(first,last);
  const depth=family==="Sweet"?57:family==="Brut"?92:79;
  // Integral of the cross-section of a rounded bowl. Solving for height
  // makes the wine rise faster in the narrow bottom of the glass.
  let lo=0,hi=depth;
  const volume=(z:number)=>z<76?z*z*(1-z/228)/76:z-76/3;
  for(let n=0;n<12;n++){
    const z=(lo+hi)*.5;
    if(volume(z)<amount*volume(depth))lo=z;else hi=z;
  }
  const level=LOW-(amount?hi:0);
  const head=clamp((t-a)/flight), tail=clamp((t-stop)/flight);
  const flow=(brut?.73:.88)*ease(a-.012,a+.12,t)*(1-.69*ease(stop-.26,stop,t));
  const wake=ease(a+flight-.03,a+flight+.14,t)*(1-ease(stop+.075,stop+(brut?.85:1.24),t));
  const hit=CX-4-48*ease(0,.27,amount)+1.2*Math.sin(t*7.2);
  return {...b,t,family,amount,level,head,tail,flow,wake,hit,sx:contact.lipX,sy:contact.lipY};
}
export type Pour=ReturnType<typeof serviceFrame>;
export function parameters(f:Pour){
  return {
    bottle:[f.x,f.y,Math.cos(f.a),Math.sin(f.a)],
    spec:[f.cut,f.radius,f.heel,f.scale],
    action:[f.t,f.lift,f.roll,f.wake],
    stream:[f.sx,f.sy,f.head,f.tail],
    wine:[f.level,f.amount,f.hit,f.flow],
    kind:Object.keys(styles).indexOf(f.family)
  };
}
