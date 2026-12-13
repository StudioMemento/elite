import { createRoot } from "react-dom/client";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { ReactLenis } from "lenis/react";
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

function Root(){
  const reduced=useReducedMotion();
  return <MotionConfig reducedMotion="user"><ReactLenis root options={{smoothWheel:!reduced,syncTouch:false,anchors:false,lerp:.115}}><App/></ReactLenis></MotionConfig>;
}
createRoot(document.getElementById("root")!).render(<Root/>);
