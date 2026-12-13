import type {SVGProps} from "react";
import {useId} from "react";

// Functional symbols retain high contrast at small sizes. Each contains
// a dark cut and a thinner line of reflected metal on the raised edge.
type Props=SVGProps<SVGSVGElement>&{size?:number};
const glyphs={
  right:["M6 1 Q13 5 19 11 L20 12 Q14 18 5 23 C8 18 13 14 16 12 Q10 8 6 1Z","M8 3 Q12 8 18 12 L8 21"],
  up:["M4 20 Q9 12 17 6 L6 5 Q12 3 21 3 L20 18 Q18 12 18 7 Q12 15 4 20Z","M5 19 Q10 12 19 5 L19 15"],
  pause:["M4 2Q5 1 8 2L8 21 5 22Q4 14 4 2ZM15 2L19 2Q20 11 18 22L15 21Z","M6 3L6 21M17 3L17 21"],
  play:["M4 2Q14 5 22 12 Q15 18 4 22Q5 11 4 2ZM7 6 L7 18 Q12 16 17 12Z","M6 4L19 12 6 20Z"],
  check:["M1 12 Q6 13 9 17 C12 11 17 6 23 3 C18 8 12 15 10 21L8 21Z","M3 13L9 19 Q16 9 21 5"],
  pin:["M12 23C10 18 3 15 3 9C3-2 21-2 21 9C21 14 15 20 12 23ZM12 20C15 16 19 13 19 9C19 1 5 0 5 9C5 13 10 18 12 20ZM12 6a3 3 0 1 0 .1 0Z","M11 22Q4 14 4 9C4 2 14-1 18 4"],
  phone:["M4 1Q7 0 9 7L7 10Q9 15 14 17L17 14Q23 15 23 19Q20 25 14 22C8 20 2 14 1 7Q0 3 4 1ZM5 3Q0 6 8 15Q17 24 21 19L17 17L14 19Q7 16 5 10L7 7Z","M5 2C-6 10 16 29 22 19"],
  back:["M2 3L4 7A10 10 0 1 1 2 15L5 14A8 8 0 1 0 6 8L11 9Q7 11 2 11Z","M3 8C17-8 32 19 12 21Q6 21 4 15"],
  x:["M2 2Q6 4 12 11Q19 3 22 2Q20 6 13 12Q18 17 22 22Q19 21 12 13Q5 21 2 22L11 12Z","M3 3L21 21M3 21L21 3"]
};
function mark(id:keyof typeof glyphs,flip=false){
  return function Cut({size=24,strokeWidth:_w,...props}:Props){
    const uid=useId().replaceAll(":","")+"-chisel";
    return <svg viewBox="0 0 24 24" aria-hidden="true" width={size} height={size} {...props}>
      <defs><linearGradient id={uid} x1="0%" y1="0%" x2="95%" y2="100%">
        <stop stopColor="currentColor"/><stop offset=".37" stopColor="currentColor"/>
        <stop offset=".48" stopColor="#bb7a3a"/><stop offset=".55" stopColor="currentColor"/>
        <stop offset=".83" stopColor="currentColor"/><stop offset="1" stopColor="#b88038"/>
      </linearGradient></defs>
      <g transform={flip?"translate(24 0) scale(-1 1)":undefined}>
        <path d={glyphs[id][0]} fill={"url(#"+uid+")"} fillRule="evenodd"/>
        <path d={glyphs[id][1]} fill="none" stroke="#f8cb7c" opacity=".66" strokeWidth=".42"/>
      </g>
    </svg>;
  }
}
export const ChevronRight=mark("right"),ChevronLeft=mark("right",true),ArrowUpRight=mark("up"),
  Pause=mark("pause"),Play=mark("play"),RotateCcw=mark("back"),X=mark("x"),
  Check=mark("check"),Phone=mark("phone"),MapPin=mark("pin");
