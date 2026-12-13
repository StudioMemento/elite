import { useCallback, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "@/components/ui/Chisels";

import {AlbumRim,bindRim} from "@/components/ui/AlbumRim";
import { Flourish } from "@/components/ui/Ink";
import { Reveal } from "@/components/ui/Reveal";
import { Vineyard } from "@/components/ui/Vineyard";
import { Portal, signatureMotion } from "@/components/ui/Signature";
import { dataSet, galleryEnglish, HOUSE,HOUSE_EN, local,type Language } from "@/lib/locale";
import { ease, mix, wrap, useScene } from "@/lib/scene";
const order = [2,0,5,6,7,9,8,3,4,1];
const total=order.length;
const title=(i:number,lang:Language)=>local(lang,dataSet.villa[i].title,galleryEnglish[i]);

export function House({lang}:{lang:Language}){
  const t=(it:string,en:string)=>local(lang,it,en);

  const root=useRef<HTMLElement>(null);
  const [active,setActive]=useState(0);

  const state=useRef({at:0,turn:0,down:false,x:0,y:0,id:-1,axis:"",prev:0,velocity:0,lastX:0,lastTime:0,pitch:1,half:0,center:0,repaint:()=>{}});

  const setup=useCallback((el:HTMLElement,still:boolean)=>{
    const get=(s:string)=>el.querySelector<HTMLElement>("."+s)!;
    const stage=get("villa-album"), scenery=get("panorama"), words=get("promise"), cue=get("begin"), rail=get("gallery"), tools=get("album-tools");
    const frames=Array.from(rail.querySelectorAll<HTMLElement>(".villa-slide"));
    const mounted=frames.map(el=>({el,paint:bindRim(el),img:el.querySelector("img")!}));
    const labels=Array.from(tools.querySelectorAll("em"));
    const sign=signatureMotion(el,still),picture=scenery.querySelector("picture")!,wind=get("wind");
    const s=state.current;
    let last=-1, nextFrame=0, clock=0, w=0,h=0, progress=0,canBrowse=false,sliding=false;
    function draw(now=0){
      const p=progress;
      const phone=w/h<1;
      const fw=phone?w*.676:Math.min(w*.435,h*1.03);
      const fh=h*(phone?.478:.552);
      const top=h*(phone?.124:.136);
      const radius=Math.min(.485*fw,.46*fh);
      const enter=still?1:ease(.035,.751,p);
      const zoom=mix(.22,1,1-Math.pow(1-enter,1.3));
      const gateTop=top-(1-enter)*h*.105-(still?0:h*.171*Math.sin(Math.PI*enter));
      const gateY=gateTop+fh*zoom/2;
      const k=s.at;
      const activeIndex=wrap(Math.round(k),total);
      if(activeIndex!==last){last=activeIndex;setActive(activeIndex)}
      const gap=w*(phone?.047:.023);
      const sideW=phone?w*.42:w*.202;
      const pitch=(fw+sideW)*.5+gap;
      const sidePitch=sideW+gap,halo=phone?5:9;
      const ink=still?1:ease(.066,.341,p);
      s.pitch=pitch;s.half=fw/2;s.center=w/2;
      if(!now)sign.draw(p,w,h,fw*zoom,gateTop,radius*zoom);
      let left=0,right=0,foot=0;
      mounted.forEach(({el:card,paint,img},i)=>{
        const offset=wrap(i-k+total/2,total)-total/2;
        const d=Math.abs(offset);
        const main=1-ease(0,1,d);
        const near=1-ease(1,2.1,d);
        // Keep the outside gap constant while two adjacent prints exchange
        // width. The first derivative matches at each integer, even at 9→0.
        const u=d-Math.floor(d);
        const dx=d<1?pitch*d:pitch+sidePitch*(d-1)+(pitch-sidePitch)*(u-ease(0,1,u));
        const side=still?1:ease(.26+.08*d,.68+.089*d,p);
        const baseWidth=mix(sideW,fw,main),baseHeight=fh*mix(.56+.20*near,1,main);
        const unfold=mix(1,zoom,main);
        const width=baseWidth*unfold;
        const sweep=(1-side)*Math.sign(offset)*(1-main);
        const x=w/2+Math.sign(offset)*dx-sweep*w*.19;
        const mid=gateY+(1-main)*(i%2?.048:-.046)*h+Math.abs(sweep)*h*.237;
        if(main>0){
          left+=main*(x-width/2-halo*unfold);
          right+=main*(x+width/2+halo*unfold);
          foot+=main*(mid+(baseHeight/2+halo)*unfold);
        }
        // Decode the neighbours *before* they can enter the viewport.
        if(d<=3.06&&img.loading==="lazy"&&p>.1)img.loading="eager";
        const visible=(d<.5||side>0)&&enter>0&&x+width/2>-.085*w&&x-width/2<1.085*w;
        if(!visible){
          if(card.classList.contains("on-paper"))card.classList.remove("on-paper");
          return;
        }
        if(!card.classList.contains("on-paper"))card.classList.add("on-paper");
        const tx=x-fw*unfold/2,ty=mid-fh*unfold/2;
        card.style.transform="translate3d("+tx+"px,"+ty+"px,0)"+
          (sweep?" perspective(1400px) translateZ("+(-118*Math.abs(sweep))+"px) rotateY("+(-sweep*37)+"deg) rotate("+sweep*12+"deg)":"")+
          (unfold===1?"":" scale("+unfold+")");
        card.style.opacity=String(mix(side,still?1:ease(.025,.16,p),main));
        const factor=Math.max(baseWidth/fw,baseHeight/fh);
        // Move only the window and the focal plane. Never change currentSrc.
        paint(fw,fh,baseWidth,baseHeight,main,offset,radius,halo,ink,
          factor*(still?1:1+.22*(1-enter)+.037*main*ease(.88,1.72,p)));
      });
      sign.connect(left,right,foot);
      labels.forEach((v,i)=>{
        const offset=wrap(i-k+total/2,total)-total/2;
        // The text runs on a separate line as the arch rolls by.
        const alpha=1-ease(.18,.76,Math.abs(offset));
        if(!alpha && v.style.opacity==="0")return;
        v.style.opacity=alpha?alpha.toFixed(4):"0";
        v.style.translate=alpha>0?(offset*.46)+"em "+(offset*108)+"%":"none";
      });
      if(!now) {
        const size=fw+"px "+fh+"px";
        if(rail.dataset.format!==size){
          rail.dataset.format=size;
          for(const card of frames){
            card.style.width=fw+"px";card.style.height=fh+"px";
          }
        }
        const dolly=still?0:ease(0,1.08,p);
        wind.style.transform="translateY("+(-dolly*2)+"%) scale("+(1+.21*dolly)+")";
        scenery.classList.toggle("asleep",p>.795);
        scenery.style.setProperty("--valley",dolly.toFixed(4));
        stage.style.setProperty("--arrival",enter.toFixed(4));
        picture.style.transform="translate3d("+(-2*dolly)+"%,"+(dolly*5)+"%,0) scale("+(1+.095*dolly)+")";
        words.style.transform="translateY("+(-h*.037*ease(.008,.19,p))+"px)";
        words.style.top=(h*(phone?.361:.338)+Math.min(w*(phone?.846:.526),h*(phone?.92:1.04),1120)*.112)+"px";
        words.style.opacity=String(1-ease(.009,.186,p));
        words.style.visibility=p>=.186?"hidden":"visible";
        cue.style.opacity=String(1-ease(.005,.135,p));
        cue.inert=p>.135;
        const entry=still?1:ease(.63,.918,p);
        const controls=top+fh+Math.max(14,h*.024);
        stage.style.setProperty("--tools-top",controls+"px");
        rail.inert=tools.inert=!canBrowse;
        tools.style.opacity=String(entry);
        tools.style.transform="translateY("+(1-entry)*25+"px)";
      }
    }
    // Critically damped, frame-rate independent easing. Pointer moves only
    // update the target, so one frame never paints two different positions.
    function tick(time:number){
      nextFrame=0;
      if(!canBrowse||document.hidden){clock=0;return}
      const dt=clock?Math.max(0,Math.min(time-clock,76)):0;clock=time;
      if(!s.down&&sliding){
        const d=s.at-s.turn,omega=.0135;
        const c=s.velocity+omega*d,k=Math.exp(-omega*dt);
        s.at=s.turn+(d+c*dt)*k;s.velocity=(s.velocity-omega*c*dt)*k;
        if(still||Math.abs(s.at-s.turn)<.00033&&Math.abs(s.velocity)<.00005){
          s.at=s.turn;s.velocity=0;sliding=false;
        }
      }
      draw(time);
      if(!s.down&&sliding)nextFrame=requestAnimationFrame(tick);
      else clock=0;
    }
    function wake(){
      if(nextFrame||!canBrowse||document.hidden)return;
      clock=performance.now();nextFrame=requestAnimationFrame(tick);
    }
    const onResume=()=>{if(!document.hidden&&sliding)wake()};
    s.repaint=()=>{
      sliding=!s.down;
      if(still&&sliding){s.at=s.turn;sliding=false}
      wake();
    };
    document.addEventListener("visibilitychange",onResume);
    return {paint(raw:number,width:number,height:number){
      progress=raw*2;
      w=width;h=height;
      canBrowse=progress>=.5&&progress<=1.91;
      if(!canBrowse){
        s.down=sliding=false;s.velocity=0;s.at=s.turn=Math.round(s.at);
      }
      draw();if(sliding)wake();
    },dispose(){sign.dispose();cancelAnimationFrame(nextFrame);document.removeEventListener("visibilitychange",onResume);s.repaint=()=>{}}};
  },[]);
  useScene(root,setup);

  function step(dir:number){
    const s=state.current;
    if(s.down)return;
    s.turn+=dir;
    if(Math.sign(s.velocity)!==dir)s.velocity=0;
    s.repaint();
  }
  function down(e:PointerEvent<HTMLDivElement>){
    if(!e.isPrimary||e.button!==0)return;
    const s=state.current;
    Object.assign(s,{id:e.pointerId,x:e.clientX,y:e.clientY,prev:s.at,down:true,axis:"",lastX:e.clientX,lastTime:e.timeStamp,velocity:0});
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e:PointerEvent<HTMLDivElement>){
    const s=state.current;if(!s.down||e.pointerId!==s.id)return;
    const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.axis&&Math.hypot(dx,dy)>6)s.axis=Math.abs(dx)>Math.abs(dy)?"x":"y";
    if(s.axis!=="x")return;
    const dt=e.timeStamp-s.lastTime;
    if(dt>=5){
      const speed=(s.lastX-e.clientX)/dt/s.pitch;
      s.velocity=mix(s.velocity,Math.max(-.008,Math.min(.008,speed)),.56);
      s.lastTime=e.timeStamp;s.lastX=e.clientX;
    }
    s.at=s.prev-dx/s.pitch;s.repaint();
  }
  function up(e:PointerEvent<HTMLDivElement>){
    const s=state.current;if(!s.down||e.pointerId!==s.id)return;
    s.down=false;
    const dx=e.clientX-s.x;
    if(e.type==="pointercancel"){
      s.velocity=0;s.turn=Math.round(s.at);
    }else if(s.axis==="x"){
      s.at=s.prev-dx/s.pitch;
      if(e.timeStamp-s.lastTime>94)s.velocity=0;
      const projected=s.at+s.velocity*84;
      const target=Math.round(projected);
      const short=Math.abs(dx)>Math.min(s.pitch*.16,46)&&Math.abs(s.at-s.prev)<.50;
      s.turn=short&&target===Math.round(s.prev)?Math.round(s.prev)-Math.sign(dx):target;
      const vMax=.012*Math.abs(s.turn-s.at);
      s.velocity=Math.sign(s.turn-s.at)*Math.min(vMax,Math.max(0,s.velocity*Math.sign(s.turn-s.at)));
    }else if(!s.axis&&Math.abs(e.clientX-s.center)>s.half){
      step(e.clientX>s.center?1:-1);return;
    }
    s.repaint();
  }
  return <section ref={root} className="prologue" data-chapter="villa" aria-labelledby="origin">
    <div className="prologue-stage" data-stage="opening" data-lustre="">
      <div className="panorama" data-lustre="" aria-hidden="true">
        <picture><source media="(max-aspect-ratio: 9/10)" srcSet="/media/art/collio-v.webp"/>
          <img src="/media/art/collio.webp" width="1960" height="802" alt="" fetchPriority="high"/></picture>
        <div className="sunlight"/><div className="haze"/>
        <div className="valley-daybreak"><i/><b/></div><Vineyard/>
        <div className="pollen">{Array.from({length:19},(_,i)=><i key={i} style={{left:(i*37.18%100)+"%",bottom:(i*i*3.59%34)+"%",animationDuration:(8+i%9)+"s",animationDelay:-i*2.7+"s",width:(1+i%3)+"px"}}/>)}</div>
      </div>
      <h1 className="sr-only" id="origin">Memento Elite Restaurant</h1>
      <p className="promise"><span>{t("Una tavola tra i filari del Collio.","A table among the vineyards of the Collio.")}</span><Flourish/></p>
      <a className="begin small" href="#galleria">{t("Scopri la casa","Discover the house")}<span/></a>
    </div>
    <div id="galleria" className="villa-album" tabIndex={-1}>
      <Portal/>
      <div className="gallery" onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} role="region" aria-label={t("Galleria della villa","Villa gallery")}>
        {order.map((idx,i)=>{
          const item=dataSet.villa[idx];
          return <div className="villa-slide" key={idx} aria-hidden={i!==active}><picture>
            <source media="(max-aspect-ratio: 9/10)" srcSet={item.portrait}/>
            <img src={item.wide} alt={title(idx,lang)} decoding="async" fetchPriority="low" loading={i<2||i===total-1?"eager":"lazy"} draggable="false" />
          </picture><AlbumRim/></div>;
        })}
      </div>
      <div className="album-tools" onKeyDown={e=>{if(e.key==="ArrowLeft")step(-1);if(e.key==="ArrowRight")step(1)}}>
        <div className="album-controls">
          <button className="circle" aria-label={t("Foto precedente","Previous photograph")} onClick={()=>step(-1)}><ChevronLeft/></button>
          <div className="album-caption" aria-live="polite">
            {order.map((idx,i)=><em key={idx} aria-hidden={i!==active}>{title(idx,lang)}</em>)}
          </div>
          <button className="circle" aria-label={t("Foto successiva","Next photograph")} onClick={()=>step(1)}><ChevronRight/></button>
        </div>
      </div>
    </div>
    <div id="villa" tabIndex={-1} className="house-copy">
      <Reveal>
        <p className="small">{t("Collio, dal 1912","Collio, since 1912")}</p>
        <h2>{t("La casa della","The harvest")}<br/><i>{t("vendemmia","house")}</i></h2>
        <p>{t(HOUSE,HOUSE_EN)}</p>
      </Reveal>
    </div>
  </section>;
}
