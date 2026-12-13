import {colours} from "./pigment";

// The same pigments are used for the tip of a stroke, the logotype,
// the carved social marks and the stationary colour inside the type.
const [brown,burnished,bronze,amber,shine]=colours.straw;
const [deep,ochre]=colours.ochre;
type Stops=readonly (readonly [number,string])[];
export const leaf:Stops=[
  [0,deep],[.105,"#7f4219"],[.235,bronze],[.29,amber],[.307,"#ffdf8a"],
  [.322,"#d3933a"],[.405,burnished],[.49,deep],[.62,ochre],[.715,"#d39538"],
  [.745,shine],[.768,"#c07c2b"],[.89,"#824719"],[1,brown]
];
export const reverseLeaf:Stops=[
  [0,"#cd8d44"],[.16,"#edbe75"],[.29,"#fff1c5"],[.32,"#fff8dd"],
  [.45,"#eab967"],[.53,"#d79b48"],[.68,"#efc477"],[.8,"#fff1bb"],[1,"#d99442"]
];
// Reading-size labels need a darker, narrower specular peak on the ivory page.
const small:Stops=[
  [0,deep],[.19,"#794016"],[.29,"#a0631d"],[.315,"#9b6224"],
  [.36,"#91531e"],[.51,"#542a10"],[.69,"#8d501c"],[.766,"#aa6c22"],[.86,"#7f4618"],[1,brown]
];
// Letterforms have much less surface than a metal die. Keep a dark
// contour, with a shorter span of high luminance inside the characters.
export const scriptLeaf:Stops=leaf.map(([n,c])=>[n,c===shine||c==="#ffdf8a"?"#c78c34":c===amber?"#ae6c20":c]);
const gradient=(s:Stops)=>"linear-gradient(112deg,"+s.map(([n,c])=>c+" "+(100*n).toFixed(1)+"%").join(",")+")";
export function setGilding(){
  const style=document.documentElement.style;
  style.setProperty("--leaf",gradient(scriptLeaf));
  style.setProperty("--leaf-small",gradient(small));
  style.setProperty("--leaf-light",gradient(reverseLeaf));
}
