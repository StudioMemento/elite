import {drawNature,type Page,type Nature} from "./nature";

type Job={page:Page;target:HTMLCanvasElement};
let pool:Worker|null=null,active:Job|null=null,counter=0;
let fallback=typeof Worker==="undefined"||typeof OffscreenCanvas==="undefined"||
  !("transferToImageBitmap" in OffscreenCanvas.prototype);
const queue=new Map<number,Job>();
const busy=new Set<number>();

function present({page,target}:Job,image?:ImageBitmap){
  const {W,H}=page;
  if(!busy.has(page.id)||!target.isConnected)return;
  if(target.width!==W||target.height!==H){target.width=W;target.height=H}
  const c=target.getContext("2d")!;
  if(!image){drawNature(c,page);return}
  c.resetTransform();c.clearRect(0,0,W,H);c.drawImage(image,0,0);
}
function local(){
  fallback=true;pool?.terminate();pool=null;
  if(active&&!queue.has(active.page.id))present(active);
  active=null;
  for(const job of queue.values())present(job);
  queue.clear();
}
function drain(){
  if(!queue.size||active)return;
  if(!pool){
    try{
      pool=new Worker(new URL("./nature.worker.ts",import.meta.url),{type:"module",name:"Memento • Atelier"});
      pool.onmessage=(e:MessageEvent<ImageBitmap>)=>{
        if(active)present(active,e.data);
        e.data.close();active=null;drain();
      };
      pool.onerror=(event)=>{event.preventDefault();local()};
      pool.onmessageerror=local;
    }catch{local();return}
  }
  active=queue.values().next().value!;
  queue.delete(active.page.id);
  pool.postMessage(active.page);
}

// At most one future state for a given canvas. An old burst of wheel input
// can never leave a queue of obsolete illustrations after the page stops.
export function workshop(target:HTMLCanvasElement){
  const id=++counter;
  function paint(kind:Nature,w:number,h:number,p:number,t:number,clock:number,still:boolean){
    const flight=kind==="dawn"||kind==="dusk"||kind==="hills";
    const scale=Math.min(2.15,Math.max(flight?1:1.55,devicePixelRatio),(flight?1540:1050)/Math.max(w,h));
    const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
    const job={target,page:{kind,w,h,W,H,p,t,clock,id}};
    busy.add(id);
    if(fallback||still)present(job);
    else{queue.set(id,job);drain()}
  }
  function stop(){busy.delete(id);queue.delete(id)}
  return {paint,stop};
}
