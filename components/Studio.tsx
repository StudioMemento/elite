import {PaperArt} from "@/components/ui/PaperArt";
import {ArrowUpRight} from "@/components/ui/Chisels";
import {local,type Language} from "@/lib/locale";
import {Reveal} from "@/components/ui/Reveal";
import {studio} from "@/data/studio";

const channels=[
  ["facebook","Facebook","https://www.facebook.com/mementostudio.it/"],
  ["instagram","Instagram","https://www.instagram.com/mementostudio.it/"],
  ["maps","Google Maps",studio.map]
] as const;

export function Studio({lang}:{lang:Language}){
  return <section id="studio" data-chapter="studio" tabIndex={-1} aria-labelledby="studio-title" className="studio">
    <Reveal><span className="small">{local(lang,"Un progetto di","A project by")}</span>
      <h2 id="studio-title"><a href={studio.url} target="_blank" rel="noopener noreferrer">Studio <i>Memento</i></a></h2>
    </Reveal>
    <div className="social-reel">
      {channels.map(([kind,name,url],index)=>
        <div key={kind} className="studio-link" data-lustre="" data-form="card" data-delay={index*.042}>
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name+" · "+studio.name}>
            <div className="social-arch"><PaperArt kind={kind} className="social-seal"/></div>
            <span>{name} <ArrowUpRight strokeWidth={1}/></span>
          </a>
        </div>)}
    </div>
  </section>;
}
