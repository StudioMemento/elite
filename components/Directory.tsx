import {studio} from "@/data/studio";
import {local, type Language} from "@/lib/locale";

const number=(import.meta.env.VITE_SALA_PHONE??"").replace(/[\s()-]/g,"");
export const telephone=/^\+[1-9]\d{6,14}$/.test(number)?number:"";
const links = [
  ["villa","La casa","The house"],
  ["team","Il team","The team"],
  ["menu","Il menù","Tasting menu"],
  ["carta","La carta","À la carte"],
  ["cantina","La cantina","The cellar"],
  ["eventi","Eventi privati","Private events"]
];

export function Directory({lang,close}:{lang:Language;close?:()=>void}){
  const t=(it:string,en:string)=>local(lang,it,en);
  return <>
    <nav className="flow" aria-label={t("In villa","At the villa")}>
      {links.map(([id,it,en],i)=><a key={id} href={"#"+id} className="flow-item"
        style={{animationDelay:i*46+"ms"}} onClick={close}><span>{t(it,en)}</span></a>)}
    </nav>
    <div className="reception" aria-label={studio.name} role="group">
      <div>
        <h2>{studio.name}</h2>
        <a className="map-call" href={studio.map} target="_blank" rel="noopener noreferrer">
          <span className="location-seal" aria-hidden="true"/>
          <span>{studio.address}<br/>{studio.city}<em>{t("Apri la mappa","Open map")}</em></span>
        </a>
      </div>
      <div>
        <h2>{t("Orari dello studio","Studio hours")}</h2>
        <p>{t("Da lunedì a venerdì","Monday to Friday")}</p>
        <p className="hours">{studio.hours}</p>
      </div>
      <div>
        <h2>{t("Contatti","Contact us")}</h2>
        <a className="contact-phone rule-link" href={"tel:"+studio.phone}>{studio.phoneLabel}</a>
        <a className="sala-mail" href={"mailto:"+studio.email}>{studio.email}</a>
      </div>
    </div>
  </>;
}
