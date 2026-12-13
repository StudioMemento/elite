import {PaperArt} from "@/components/ui/PaperArt";
import type {ReactNode} from "react";

// Children rise separately as their lines enter the reading area.
export function Reveal({children,className="",delay=0}:{children:ReactNode;className?:string;delay?:number}){
  return <div data-form="type" data-delay={delay} className={"phrasing "+className}>{children}</div>;
}
export function Sprig(){
  return <PaperArt kind="sprig" className="sprig"/>;
}
