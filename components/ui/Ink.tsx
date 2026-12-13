import {PaperArt} from "./PaperArt";
import type {Frame} from "@/lib/borders";

export function Flourish(){
  return <PaperArt kind="flourish" className="flourish"/>;
}
export function PrintOutline({shape}:{shape:Frame}){
  return <PaperArt kind={shape} className="print-outline"/>;
}
