import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Exercise the production recognizer with deterministic input, without a DOM
// dependency. Browser checks cover the actual event path and rendered surfaces.
const source=readFileSync(new URL("../lib/gestures.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {axis,intent,snap,bindSwipe,WheelStroke}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

for(const direction of [1,-1]){
  const d=direction;
  assert.equal(axis(2*d,3),"");
  assert.equal(axis(18*d,16),"y");
  assert.equal(axis(9*d,20),"y");
  assert.equal(axis(11*d,4),"x");
  assert.equal(intent(13*d,d*.6),0);
  assert.equal(intent(18*d,d*.48),d);
  assert.equal(intent(25*d,d*.02),0);
  for(const pitch of [72,86,158,246,380,560,780]){
    assert.equal(snap(0,9*d,d,pitch,0),0);
    assert.equal(snap(0,46*d,2*d,pitch,0),d);
    assert.equal(snap(2,2*pitch*d,.34*d,pitch,2),2+2*d);
    assert.equal(snap(3.2,4*d,d*.5,pitch,3),3);
    assert.equal(snap(.21*d,46*d,2*d,pitch,d),2*d);
    assert.equal(snap(.21*d,-46*d,-2*d,pitch,d),0);
    assert.equal(snap(.21*d,5*d,.1*d,pitch,d),d);
  }
  const wheel=new WheelStroke();
  let time=0;
  const burst=(values,sign=d)=>values.map(x=>wheel.read(time+=11,sign*x,.1*x));
  const inertia=burst([.5,2,6,9,15,32,49,60,55,47,38,25,22,18,14,12,10,7,5,4,4,3,2,1,.6,.4,.1]);
  assert(inertia.every(x=>x.consume));
  assert.deepEqual(inertia.map(x=>x.step).filter(Boolean),[d]);
  assert.deepEqual(burst([16,25,63,29,18,11,4,2]).map(x=>x.step).filter(Boolean),[d]);
  assert.deepEqual(burst([10,20,45,20],-d).map(x=>x.step).filter(Boolean),[-d]);
  assert.equal(wheel.read(time+=12,2,17).consume,false);
  assert.equal(wheel.read(time+=8,6,37).consume,false);
  assert.equal(wheel.read(time+=250,d*46,7).step,d);
  assert(wheel.read(time+=250,.9,.3).consume);
  assert(!wheel.read(time+=9,.1,1.3).consume);
  assert(!wheel.read(time+=250,0,.8).consume);
  const gradual=burst([2,6,9,16,24,40,52,48,41,34,22,18,14,9,7,5,4,3,2,3,5,7,10,14,19,25,32,28,21,15,12,8,3,1]);
  assert.deepEqual(gradual.map(x=>x.step).filter(Boolean),[d,d]);
}

class Surface {
  listeners=new Map();
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn)}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn)}
  emit(type,options={}){
    const e={type,target:this,pointerType:"touch",pointerId:1,isPrimary:true,clientX:200,clientY:100,
      button:0,buttons:1,detail:1,cancelable:true,deltaMode:0,deltaX:0,deltaY:0,timeStamp:1,
      preventDefault(){this.defaultPrevented=true},stopPropagation(){this.stopped=true},stopImmediatePropagation(){this.stopped=true},
      ...options};
    for(const fn of [...this.listeners.get(type)??[]])fn(e);
    return e;
  }
  count(){return Array.from(this.listeners.values()).reduce((a,b)=>a+b.size,0)}
}
const node=new Surface(),doc=new Surface(),win=new Surface();
node.ownerDocument=doc;doc.defaultView=win;node.clientWidth=390;
let captured=false,events=[],held=0;
node.setPointerCapture=()=>{captured=true};
node.hasPointerCapture=()=>captured;
node.releasePointerCapture=()=>{captured=false};
const unbind=bindSwipe(node,()=>({start(){held++},step:n=>events.push(n)}));
function clean(){
  assert.equal(win.count(),0);assert.equal(doc.count(),0);assert.equal(captured,false);
}
const down=()=>node.emit("pointerdown");
const move=(x,y=101)=>win.emit("pointermove",{clientX:x,clientY:y,timeStamp:38});
const up=(x,y=102)=>win.emit("pointerup",{clientX:x,clientY:y,timeStamp:79});
down();move(193,133);move(93,143);up(62,151);
assert.equal(held,0);clean();
down();move(185,117);up(91,119);
assert.equal(held,0);clean();
down();move(120);win.emit("pointercancel");up(106);clean();
down();move(124);node.emit("lostpointercapture");up(103);clean();
down();move(119);win.emit("pointerdown",{pointerId:2,isPrimary:false});up(110);clean();
down();move(117);win.emit("blur");clean();
down();move(92);doc.emit("visibilitychange");clean();
down();up(198);assert(!node.emit("click").defaultPrevented);
assert.deepEqual(events,[]);
down();move(110);node.emit("lostpointercapture",{target:new Surface()});up(98);clean();
assert.deepEqual(events,[1]);
assert(node.emit("click").defaultPrevented);
down();up(290);clean();
assert(!node.emit("click",{detail:0}).defaultPrevented);
assert.deepEqual(events,[1,-1]);
down();up(201);assert(!node.emit("click").defaultPrevented);
for(const [x,y,options] of [[2,42,{}],[32,57,{}],[100,2,{ctrlKey:true}],[60,0,{metaKey:true}]]){
  assert(!node.emit("wheel",{deltaX:x,deltaY:y,...options}).defaultPrevented);
}
for(const [t,x,y,options] of [[600,3,0,{deltaMode:1}],[900,0,50,{shiftKey:true}],[1200,-1,0,{deltaMode:2}]]){
  const w=node.emit("wheel",{timeStamp:t,deltaX:x,deltaY:y,...options});
  assert(w.stopped&&w.defaultPrevented);
}
assert.deepEqual(events,[1,-1,1,1,-1]);
for(let n=0;n<200;n++){
  down();move(n%2?70:320);up(n%2?37:382);clean();
}
assert.equal(events.length,205);
unbind();assert.equal(node.count(),0);clean();
console.log("Gesti verificati in entrambe le direzioni, 7 distanze, 200 inversioni, inerzia, pinch, annullamento, tap e tastiera.");
