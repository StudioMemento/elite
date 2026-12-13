import {PaperArt} from "./PaperArt";
export function ChapterArt({motif}:{motif:"events"|"dish"}){
  return <div className="chapter-art" data-art={motif} aria-hidden="true">
    <PaperArt kind={motif}/>
  </div>;
}
