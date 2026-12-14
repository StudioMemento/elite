/** Read the print's place on the paper. Neither the rotation of the paper
 * nor the floating image inside it should affect the scroll destination. */
export function pagePosition(el:HTMLElement) {
  let top=0,left=0;
  for(let n:HTMLElement|null=el;n;n=n.offsetParent as HTMLElement|null){
    top+=n.offsetTop;left+=n.offsetLeft;
  }
  return {top,left,width:el.offsetWidth,height:el.offsetHeight};
}
export function layoutY(el:HTMLElement){
  const inset=Number.parseFloat(getComputedStyle(el).scrollMarginTop)||0;
  const start=Math.max(0,pagePosition(el).top-inset);
  if(el.id!=="contatti")return start;
  // Bring the reservation line above the defocused edge on short screens.
  const info=el.querySelector<HTMLElement>(".reception");
  if(!info)return start;
  const {top,height}=pagePosition(info);
  const clearBottom=Math.max(58,innerHeight*.102);
  return Math.max(start,Math.min(top-inset-12,top+height+clearBottom-innerHeight));
}

// The hero is sized in svh. Use its stable height on touch devices so that
// hiding the browser toolbar does not retime every chapter in mid-gesture.
export function pageHeight(){
  if(!navigator.maxTouchPoints)return window.innerHeight;
  const hero=document.querySelector<HTMLElement>(".prologue-stage");
  return hero?.offsetHeight||window.innerHeight;
}
export function watchViewport(fn:()=>void){
  let width=window.innerWidth,height=pageHeight();
  const resize=()=>{
    const w=window.innerWidth,h=pageHeight();
    if(w===width&&h===height)return;
    width=w;height=h;
    fn();
  };
  window.addEventListener("resize",resize);
  return ()=>window.removeEventListener("resize",resize);
}
