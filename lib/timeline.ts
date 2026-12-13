// Native scroll follows a Lenis update at the same offset. Sample layout
// once, ahead of any style writes, then fan it out to just the active artwork.
type Animator=(y:number)=>void;
const painters=new Set<Animator>();
let last=NaN;
function flush(){
  const y=window.scrollY;
  if(y===last)return;
  last=y;
  for(const paint of painters)paint(y);
}
export function followScroll(fn:Animator){
  if(!painters.size){
    window.addEventListener("scroll",flush,{passive:true});
    window.addEventListener("elite:scroll",flush);
  }
  painters.add(fn);
  return ()=>{
    painters.delete(fn);
    if(!painters.size){
      window.removeEventListener("scroll",flush);
      window.removeEventListener("elite:scroll",flush);
      last=NaN;
    }
  };
}
