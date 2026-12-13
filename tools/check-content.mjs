import fs from 'node:fs';
import {strict as assert} from 'node:assert';
const data=JSON.parse(fs.readFileSync("data/content.json","utf8")),guests=JSON.parse(fs.readFileSync("data/guests.json","utf8"));
const paths=new Set();
function check(path){
 if(typeof path!=="string")return;
 assert(fs.statSync("public"+path).size>0,"Manca "+path);
 paths.add(path);
}
const dishes=data.menu.flatMap(category=>category.items);
assert.equal(data.menu.length,4);assert(data.menu.every(c=>c.items.length===5));assert.equal(new Set(dishes.map(d=>d.id)).size,20);
assert.equal(data.courses.length,5);assert.equal(new Set(data.wines.map(w=>w.id)).size,8);
for(const c of data.courses){
 assert(dishes.some(d=>d.id===c.id));
 assert(data.wines.some(w=>w.id===c.wineId));
 check(c.plate);check("/media/menu/"+c.id+".webp");
}
for(const v of [...data.villa,...data.chef,...data.events,...dishes,...data.wines]){
 for(const k of ["photo","picture","wide","portrait","frame","frameSmall"])check(v[k]);
}
for(const g of guests){assert(g.it&&g.en&&typeof g.example==="boolean");check("/media/"+g.photo+".webp")}
for(const id of ["brigata","dettagli/brigata","dettagli/acetosella","matteo","ricordi","tavolo","art/incisione"])check("/media/"+id+".webp");
for(const kind of ["vuoto","red","white","brut","sweet","amber"])check("/media/art/vetro-"+kind+".webp");
check("/media/serata.mp4");check("/media/serata.webp");
// Fail the production check when a raster sneaks back in as a JPEG or
// PNG, even if renamed to WebP. This also covers thumbnails and posters.
let pictures=0;
for(const f of fs.readdirSync("public",{recursive:true})){
  if(!/\.(?:jpe?g|avif|gif|bmp|png|tiff?|webp)$/i.test(f))continue;
  const file=fs.readFileSync("public/"+f);
  assert(f.endsWith(".webp") && file.toString("ascii",0,4)==="RIFF" &&
    file.toString("ascii",8,12)==="WEBP" && file.readUInt32LE(4)+8===file.length,"Contenuto non WebP: "+f);
  pictures++;
}
for(const v of data.villa)check(v.portrait.replace("/media/","/media/dettagli/"));
for(const name of new Set([...guests.map(g=>g.photo),"chef1","chef2","chef3","e4","matteo","platano","noce"]))check("/media/dettagli/"+name+".webp");
for(const url of ["/media/art/grana.webp","/media/og.webp"])check(url);
for(const id of ["index.html","carta/index.html"])assert(fs.readFileSync(id,"utf8").includes("/media/og.webp"));
console.log("Verificati",pictures,"WebP,",paths.size,"risorse collegate, cinque abbinamenti e le traduzioni di",guests.length,"recensioni.");
