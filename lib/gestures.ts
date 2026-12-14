// Distances increase towards the next item (finger to the left, wheel to the right).
// Pointer intent is chosen once. Panning the document and pinch zoom stay native.
export type Swipe = {
  enabled?:()=>boolean;
  step:(direction:number, origin:Element)=>void;
  start?:(origin:Element)=>void;
  drag?:(distance:number)=>void;
  end?:(distance:number, speed:number, cancelled:boolean)=>void;
  tap?:(x:number)=>void;
};
export function axis(dx:number,dy:number){
  const x=Math.abs(dx),y=Math.abs(dy);
  if(Math.max(x,y)<7)return "";
  if(x>y*1.24)return "x";
  return y>=x||x>=12?"y":"";
}

export function intent(dx:number,speed:number,pitch=270){
  const travel=Math.abs(dx);
  const threshold=Math.max(18,Math.min(43,pitch*.146));
  const flick=travel>=14&&Math.sign(dx)*speed>=.38;
  return travel>=threshold||flick?Math.sign(dx):0;
}
// Project briefly, limiting a quick flick to a single step unless the pointer
// physically travelled more than one pitch. Support interrupted snap animations.
export function snap(from:number,dx:number,speed:number,pitch:number,target:number){
  const direction=intent(dx,speed,pitch);
  if(!direction)return target;
  const travel=dx/pitch;
  const coast=Math.max(-.26,Math.min(.26,speed*65/pitch));
  const projected=Math.round(from+travel+coast)||0;
  // Two quick gestures may overlap the settling motion. Count the new
  // step from the previous request, unless catching a long-running glide.
  const anchor=Math.abs(target-from)<=1.05?target:Math.round(from);
  const min=anchor+direction;
  if(Math.abs(travel)<1.17)return min;
  return direction>0?Math.max(min,projected):Math.min(min,projected);
}

// A precision wheel emits a train of deltas, often followed by a much longer
// decaying tail. Keep that tail on its original axis without repeating a step.
export class WheelStroke {
  private last=-Infinity;
  private axis="";
  private travel=0;
  private sent=0;
  private peak=0;
  private lastSize=0;
  private valley=Infinity;
  private firedAt=-Infinity;
  private reboot(){
    this.axis="";this.travel=this.peak=this.lastSize=this.sent=0;this.valley=Infinity;
  }
  read(t:number,x:number,y:number){
    const dx=Math.abs(x),dy=Math.abs(y);
    if(!(dx||dy))return {consume:false,step:0};
    const pause=t-this.last;
    if(pause>175||pause<0)this.reboot();
    this.last=t;
    if(this.axis==="y"&&dx>dy*2&&dx>=9&&pause>65)this.reboot();
    if(this.axis==="x"&&dy>dx*1.65&&dy>=(this.sent?5:1)){this.reboot();this.axis="y"}
    if(!this.axis){
      if(dx>dy*1.2)this.axis="x";
      else if(dy>=3)this.axis="y";
    }
    if(this.axis!=="x")return {consume:false,step:0};
    const sign=Math.sign(x);
    // A second swipe may build up gently from the previous inertial tail.
    // Its acceleration matters more than a single unusually large sample.
    if(this.sent)this.valley=Math.min(this.valley,dx);
    const fresh=t-this.firedAt>110&&dx>=9&&dx>this.lastSize&&
      this.valley<=this.peak*.42&&dx>Math.max(this.valley*2.4,this.valley+6);
    if(this.sent&&((sign!==this.sent&&dx>=5)||fresh)){
      this.sent=0;this.peak=0;this.travel=0;this.valley=Infinity;
    }
    this.peak=Math.max(this.peak,dx);this.lastSize=dx;
    if(this.sent)return {consume:true,step:0};
    if(this.travel*x<0)this.travel=0;
    this.travel+=x;
    if(Math.abs(this.travel)<30)return {consume:true,step:0};
    this.sent=Math.sign(this.travel);this.firedAt=t;
    return {consume:true,step:this.sent};
  }
}

export function bindSwipe(node:HTMLElement,callbacks:()=>Swipe){
  let active:{id:number;x:number;y:number;origin:Element;locked:boolean;distance:number;time:number;speed:number}|undefined;
  const win=node.ownerDocument.defaultView!;
  const stroke=new WheelStroke();
  let blockUntil=0;
  const finish=(cancelled:boolean)=>{
    const a=active;if(!a)return;
    active=undefined;
    win.removeEventListener("pointermove",move,true);
    win.removeEventListener("pointerup",up,true);
    win.removeEventListener("pointercancel",cancel,true);
    win.removeEventListener("pointerdown",additional,true);
    win.removeEventListener("blur",abort);
    win.removeEventListener("pagehide",abort);
    node.ownerDocument.removeEventListener("visibilitychange",abort);
    if(!a.locked)return;
    if(node.hasPointerCapture?.(a.id)){
      try{node.releasePointerCapture(a.id)}catch{/* The UA may already have cancelled this contact. */}
    }
    blockUntil=performance.now()+460;
    const c=callbacks();
    if(c.end)c.end(a.distance,a.speed,cancelled);
    else if(!cancelled){
      const step=intent(a.distance,a.speed,node.clientWidth);
      if(step)c.step(step,a.origin);
    }
  };
  const abort=()=>finish(true);
  const additional=(e:PointerEvent)=>{
    if(active&&e.pointerId!==active.id){blockUntil=performance.now()+460;abort()}
  };
  const cancel=(e:PointerEvent)=>{if(active?.id===e.pointerId)abort()};
  const lost=(e:PointerEvent)=>{
    // Transferring implicit touch capture from an inner button also emits
    // lostpointercapture on that child. It must not terminate the rail.
    if(e.target===node&&active?.locked)cancel(e);
  };
  const move=(e:PointerEvent)=>{
    const a=active;if(!a||e.pointerId!==a.id)return;
    if(e.type==="pointermove"&&e.pointerType==="mouse"&&!(e.buttons&1)){abort();return}
    const dx=a.x-e.clientX,dy=a.y-e.clientY;
    if(!a.locked){
      const direction=axis(dx,dy);
      if(!direction)return;
      if(direction==="y"){blockUntil=performance.now()+460;finish(true);return}
      a.locked=true;
      if(e.type!=="pointerup"){
        try{node.setPointerCapture(e.pointerId)}catch{/* Window listeners cover a released pointer. */}
      }
      callbacks().start?.(a.origin);
    }
    const dt=e.timeStamp-a.time;
    const change=dx-a.distance;
    if(dt>88)a.speed=0;
    if(dt>0&&change){
      const v=Math.max(-3,Math.min(3,change/Math.max(4,dt)));
      a.speed=a.speed*v>0?.36*a.speed+.64*v:v;
    }
    if(!change)return;
    a.distance=dx;a.time=e.timeStamp;
    callbacks().drag?.(dx);
  };
  const up=(e:PointerEvent)=>{
    if(e.pointerId!==active?.id)return;
    move(e);
    const tap=active&&!active.locked;
    finish(false);
    if(tap)callbacks().tap?.(e.clientX);
  };
  const down=(e:PointerEvent)=>{
    if(!e.isPrimary||e.button!==0||active||e.defaultPrevented||callbacks().enabled?.()===false)return;
    blockUntil=0;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,origin:e.target as Element,locked:false,distance:0,time:e.timeStamp,speed:0};
    const opts={capture:true,passive:true};
    win.addEventListener("pointerdown",additional,opts);
    win.addEventListener("pointermove",move,opts);
    win.addEventListener("pointerup",up,opts);
    win.addEventListener("pointercancel",cancel,opts);
    win.addEventListener("blur",abort);
    win.addEventListener("pagehide",abort);
    node.ownerDocument.addEventListener("visibilitychange",abort);
  };
  const click=(e:MouseEvent)=>{
    if(e.detail&&performance.now()<blockUntil){
      e.preventDefault();e.stopImmediatePropagation();blockUntil=0;
    }
  };
  const wheel=(e:WheelEvent)=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||active||callbacks().enabled?.()===false)return;
    const unit=e.deltaMode===1?16:e.deltaMode===2?node.clientWidth:1;
    const shift=e.shiftKey&&e.deltaX===0;
    const {consume,step}=stroke.read(e.timeStamp,unit*(shift?e.deltaY:e.deltaX),shift?0:unit*e.deltaY);
    if(!consume)return;
    if(e.cancelable)e.preventDefault();
    e.stopPropagation();
    if(step)callbacks().step(step,e.target as Element);
  };
  node.addEventListener("pointerdown",down,{passive:true});
  node.addEventListener("lostpointercapture",lost);
  node.addEventListener("click",click,true);
  node.addEventListener("wheel",wheel,{passive:false});
  return ()=>{
    if(active)finish(true);
    node.removeEventListener("pointerdown",down);
    node.removeEventListener("lostpointercapture",lost);
    node.removeEventListener("click",click,true);
    node.removeEventListener("wheel",wheel);
  };
}
