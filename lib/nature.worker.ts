import {drawNature,type Page} from "./nature";
import type {Pen} from "./engraving";

const surfaces=new Map<number,OffscreenCanvas>();
self.onmessage=(event:MessageEvent<Page>)=>{
  const job=event.data;
  let paper=surfaces.get(job.id);
  if(!paper){
    if(surfaces.size>=5)surfaces.delete(surfaces.keys().next().value!);
    paper=new OffscreenCanvas(job.W,job.H);
    surfaces.set(job.id,paper);
  }
  if(paper.width!==job.W||paper.height!==job.H){
    paper.width=job.W;paper.height=job.H;
  }
  const pen=paper.getContext("2d");
  if(!pen)throw Error("Canvas 2D unavailable");
  drawNature(pen as unknown as Pen,job);
  const image=paper.transferToImageBitmap();
  self.postMessage(image,{transfer:[image]});
};
