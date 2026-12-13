import {PaperArt} from "./PaperArt";

export function Vineyard(){
  return <>
    <div className="wind">
      <div className="sun-columns"/><div className="valley-fog"/><div className="valley-fog far"/>
    </div>
    <PaperArt kind="vine" className="first-cane"/>
    <PaperArt kind="dawn" className="morning-flight"/>
  </>;
}
