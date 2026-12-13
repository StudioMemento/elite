import type { CSSProperties } from "react";

// Coordinates of the ceramic rim, in the unaltered 1260 × 540 photographs.
// The original cloth is only a few pixels high above some plates. Fade the
// cloth outside that rim and cast the contact shadow on the paper itself.
const rims:Record<string,[number,number,number,number]>={
  "baccala-mantecato":[840,251,339,224], capesante:[879,262,323,216],
  cervo:[864,254,323,218], cjarsons:[844,249,347,237],
  "flan-di-zucca":[831,243,345,234], "fondente-saraceno":[846,254,333,230],
  gubana:[842,252,335,220], "lingua-di-vitello":[832,250,344,230],
  "mandarino-alloro":[844,258,333,217], "orzo-e-borlotti":[862,257,314,216],
  "pancia-brovada":[826,250,359,237], "pera-refosco":[886,259,313,213],
  risotto:[883,266,324,219],"rombo-carciofo":[828,243,354,233],
  "rosa-di-gorizia":[838,256,378,247], "sedano-rapa":[839,251,350,235],
  spaghettoni:[858,257,335,223], "tagliatelle-anatra":[857,253,341,225],
  tiramisu:[833,243,339,226], trota:[847,253,338,227]
};
type Dish={id:string;photo:string};
export function PlatePrint({dish,alt}:{dish:Dish;alt:string}){
  const [x,y,a,b]=rims[dish.id]??[840,260,360,234];
  const pct=(n:number,d:number)=>100*n/d+"%";
  const placement={
    "--focus-x":pct(x,1260),"--focus-y":pct(y,540),
    "--rim-x":pct(a,1260),"--rim-y":pct(b,540),
    "--paper-width":pct(1260,2*a),aspectRatio:a+"/"+b,
  } as CSSProperties;
  return <div className="print-space">
    <div key={dish.id} className="dish-print" style={placement}>
      <img width={1260} height={540} src={dish.photo} alt={alt} decoding="async" loading="lazy" draggable={false} onLoad={e=>e.currentTarget.parentElement?.classList.add("printed")}/>
    </div>
  </div>;
}
