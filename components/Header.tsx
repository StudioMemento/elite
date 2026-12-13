import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";

import { Signature } from "@/components/ui/Signature";
import { X } from "@/components/ui/Chisels";
import { local, type Language } from "@/lib/locale";
import {Directory,telephone} from "./Directory";

export function Header({lang,setLang}:{lang:Language;setLang:(l:Language)=>void}){
  const [open,setOpen]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const lenis=useLenis();
  const t=(it:string,en:string)=>local(lang,it,en);

  useEffect(()=>{
    if(!open)return;
    const el=dialog.current!;
    el.showModal();el.querySelector<HTMLButtonElement>(".exit")?.focus({preventScroll:true});
    lenis?.stop();document.documentElement.classList.add("navigating");
    return ()=>{el.close();document.documentElement.classList.remove("navigating");lenis?.start()};
  },[open,lenis]);
  const language=<button className="language" aria-label={t("IT · Italiano attivo, passa all’inglese","EN · English active, switch to Italian")}
    onClick={()=>setLang(lang==="it"?"en":"it")}><span>{lang.toUpperCase()}</span></button>;
  const reserve=<a className="reserve" onClick={()=>setOpen(false)} href={telephone?"tel:"+telephone:"#contatti"}>
    <span>{t("Prenota","Reserve")}</span>
  </a>;
  const mist=(edge:string)=><div className={"edge-filter "+edge} aria-hidden="true"><i/><i/><i/><i/></div>;
  return <>
    {mist("bottom-filter")}{mist("top-filter")}
    <header className="mast">
      <a className="back-home" href="#inizio" aria-label={t("Memento Elite, torna all’inizio","Memento Elite, back to top")}>
        <Signature/>
      </a>
      <div className="tools">{reserve}{language}
        <button className="burger" aria-controls="sections" aria-expanded={open} aria-label={t("Apri il menù","Open navigation")} onClick={()=>setOpen(true)}>
          <span/><span/><span/>
        </button>
      </div>
    </header>
    <dialog id="sections" ref={dialog} aria-label={t("Navigazione principale","Main navigation")} onCancel={e=>{e.preventDefault();setOpen(false)}} data-lenis-prevent="">
      <div className="flow-header">
        <a href="#inizio" aria-label={t("Memento Elite, torna all’inizio","Memento Elite, back to top")} onClick={()=>setOpen(false)}><Signature compact/></a>
        <div className="tools">{reserve}{language}<button className="exit" onClick={()=>setOpen(false)} aria-label={t("Chiudi il menù","Close navigation")}><X strokeWidth={1} size={34}/></button></div>
      </div>
      <div className="nav-room">
        {open&&<Directory lang={lang} close={()=>setOpen(false)}/>}
      </div>
    </dialog>
  </>;
}
