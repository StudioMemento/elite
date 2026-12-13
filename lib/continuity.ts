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
