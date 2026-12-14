import { createRoot } from "react-dom/client";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { createRef } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import "@/styles/opening.css";
import "@/styles/chapters.css";
import "@/styles/journey.css";
import "@/styles/menu.css";
import "@/styles/guests.css";
import "@/styles/memoirs.css";
import "@/styles/cellar.css";
import "@/styles/coda.css";
import "@/styles/continuity.css";
import "@/styles/atelier.css";
import "@/styles/engraving.css";
import "@/styles/gilding.css";
import "@/styles/directory.css";
import {setGilding} from "@/lib/gilding";
import App from "@/App";

setGilding();

// Touch screens use the platform compositor for scroll, inertia and pinch.
// Keep interpolation for a notched mouse wheel only. A trackpad already
// emits a deceleration curve, which should not be smoothed a second time.
const nativeTouch=navigator.maxTouchPoints>0||matchMedia("(pointer: coarse)").matches;
const scrollRoot=createRef<LenisRef>();
let precisionUntil=-1;
function mouseWheel({event}:{event:WheelEvent|TouchEvent}){
  if(!(event instanceof WheelEvent)||event.defaultPrevented||event.ctrlKey||event.metaKey)return false;
  const amount=Math.abs(event.deltaY);
  const notch=amount>0&&(amount%100===0||amount%120===0||amount%125===0);
  if(event.deltaMode===0&&(event.deltaX!==0||!notch)){
    precisionUntil=event.timeStamp+190;
  }
  if(event.timeStamp>precisionUntil)return true;
  const engine=scrollRoot.current?.lenis;
  if(engine?.isScrolling==="smooth")engine.reset();
  return false;
}
function Root(){
  const reduced=useReducedMotion();
  return <MotionConfig reducedMotion="user">{nativeTouch?<App/>:
    <ReactLenis ref={scrollRoot} root options={{smoothWheel:!reduced,syncTouch:false,anchors:false,lerp:.115,virtualScroll:mouseWheel}}>
      <App/>
    </ReactLenis>}</MotionConfig>;
}
createRoot(document.getElementById("root")!).render(<Root/>);
