import {followScroll} from "@/lib/timeline";
import { useLayoutEffect, useRef } from "react";
import { motion, useReducedMotion, useTransform, useMotionValue, type MotionValue } from "framer-motion";
import { pagePosition, pageHeight, watchViewport } from "@/lib/continuity";
import { clamp } from "@/lib/scene";
import { dataSet, dishName, dishDescription, local, type Course, type Language } from "@/lib/locale";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { centres, tasting } from "@/lib/tasting";
import { ChapterArt } from "@/components/ui/ChapterArt";

function CourseStop({course,index,progress,still,lang}:{course:Course;index:number;progress:MotionValue<number>;still:boolean;lang:Language}){
  const at=centres[index], right=index%2===1;
  const opacity=useTransform(progress,[at-.039,at-.008,at+.028],[0,.7,1]);
  const scale=useTransform(progress,[at-.039,at+.028,at+.057],[.64,1.014,1]);
  const rotate=useTransform(progress,[at-.039,at+.06],[right?13:-13,0]);
  const incline=useTransform(progress,[at-.039,at+.046],[21,0]);
  const light=useTransform(progress,[at-.041,at+.008,at+.097],[0,1,0]);
  const copyAlpha=useTransform(progress,[at-.02,at+.03],[0,1]);
  const copyY=useTransform(progress,[at-.018,at+.04],[32,0]);
  const follow=useTransform(progress,[at,at+.049],[0,1]);
  const name=dishName(lang,course.name);
  // Warm reflected light arrives before the brush turns around the ceramic.
  const halo=useTransform(progress,[at-.058,at-.011,at+.036,at+.156],[0,.86,.54,.32]);
  const grounded=useTransform(progress,[at-.008,at+.031],[0,1]);
  const interactive=useTransform(copyAlpha,value=>value>.35?"auto":"none");
  const pool=useTransform(progress,[at-.057,at+.02],[.41,1]);
  const specular=useTransform(progress,[at-.03,at+.077],right?["115%","-108%"]:["-108%","115%"]);
  return <article className={"course "+(right?"reverse":"")} id={"piatto-"+course.id} tabIndex={-1} aria-labelledby={"taste-"+course.id}>
    <div className="course-image" data-lustre="">
      <motion.div aria-hidden="true" className="lit-table" style={still?undefined:{opacity:halo,scale:pool}}/>
      <motion.div aria-hidden="true" className="plate-shadow" style={still?undefined:{opacity:grounded,scale}}/>
      {!still&&<motion.div aria-hidden="true" className="rim-flare" style={{opacity:light}}/>}
      <motion.figure className="plate-button" style={still?undefined:{opacity,scale,rotate,rotateX:incline,transformPerspective:950}}>
        <img src={course.plate} fetchPriority="low" loading="lazy" decoding="async" width="825" height="825" alt={name}/>
        {!still&&<motion.div aria-hidden="true" className="ceramic-light" style={{x:specular}}/>}
      </motion.figure>
    </div>
    <motion.div className="course-copy" style={still?undefined:{opacity:copyAlpha,y:copyY,pointerEvents:interactive}}>
      <div className="course-caption">
      <h3 id={"taste-"+course.id}>{name}</h3>
      <motion.p style={still?undefined:{opacity:follow}} className="description">{dishDescription(lang,course.name,course.description)}</motion.p>
      <motion.p style={still?undefined:{opacity:follow}} className="pairing">
        <span className="sr-only">{local(lang,"Vino abbinato, ","Wine pairing, ")}</span>{dataSet.wines.find(w=>w.id===course.wineId)?.name}
      </motion.p>
      </div>
    </motion.div>
  </article>;
}
export function MenuJourney({lang}:{lang:Language}){
  const ref=useRef<HTMLDivElement>(null),still=!!useReducedMotion();
  const scrollYProgress=useMotionValue(0);
  useLayoutEffect(()=>{
    const road=ref.current!;
    const sweep=tasting(road);
    let top=0,h=1,length=1;
    let lastY=NaN,previous=-1;
    const draw=(y=window.scrollY)=>{
      if(y===lastY)return;
      const progress=clamp((y+h*.794-top)/length);
      if(!Number.isNaN(lastY)&&progress===0&&y<top-h*1.8&&lastY<top-h*1.8)return;
      lastY=y;
      if(progress===1&&previous===1)return;
      previous=progress;
      sweep.paint(progress,still,y+h*1.8>=top);
      if(scrollYProgress.get()!==progress)scrollYProgress.set(progress);
    };
    const size=()=>{
      const bounds=pagePosition(road);
      top=bounds.top;h=pageHeight();
      length=Math.max(1,bounds.height);
      sweep.measure();
      previous=-1;lastY=NaN;draw();
    };
    const observer=new ResizeObserver(size);
    observer.observe(road);observer.observe(document.body);size();
    const detach=followScroll(draw);
    const unwatch=watchViewport(size);
    return ()=>{
      observer.disconnect();sweep.dispose();
      detach();
      unwatch();
    };
  },[scrollYProgress,still]);
  return <section tabIndex={-1} id="menu" className="menu-journey" data-chapter="tasting" aria-labelledby="menu-title">
    <div className="section-lead"><ChapterArt motif="dish"/><h2 id="menu-title"><ScrollText>{local(lang,"Il menù","The tasting menu")}</ScrollText></h2>
    </div>
    <div ref={ref} className="course-road">
      <div className="trail-drawing" aria-hidden="true">
        {Array.from({length:centres.length*3+1},(_,i)=><canvas key={i} width="1" height="1" data-ink={i}/>)}
      </div>
      {dataSet.courses.map((course,i)=><CourseStop course={course} index={i} key={course.id} lang={lang} still={still} progress={scrollYProgress}/>)}
    </div>
  </section>;
}
