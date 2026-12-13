import {garden,type Tree} from "./botany";
import {vignette,type Miniature} from "./miniatures";
import {birds} from "./flight";
import type {Pen} from "./engraving";

export type Nature=Tree|Miniature|"dawn"|"dusk"|"hills";
export type Page={id:number;kind:Nature;p:number;t:number;clock:number;w:number;h:number;W:number;H:number};
export function drawNature(c:Pen,{kind,p,t,clock,w,h,W,H}:Page){
  c.setTransform(W/w,0,0,H/h,0,0);
  c.clearRect(0,0,w,h);
  switch(kind){
    case "dawn":case "dusk":case "hills":birds(c,w,h,t,clock,kind);break;
    case "dish":case "events":case "chair":case "seal":case "rosette":case "flourish":
      vignette(c,w,h,p,t,kind);break;
    default:garden(c,w,h,p,t,kind);
  }
}
