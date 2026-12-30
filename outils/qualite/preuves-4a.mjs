// Contrôle gratuit des 20 réponses de la phase 4A : hadiths, textes arabes, versets et renvois. Aucun appel à l'IA.
import fs from 'fs'; import {recueil} from '../../api/_imam.js';
const D=JSON.parse(fs.readFileSync('docs/qualite/v6/essais/essai-4a.json')); const {par}=await recueil();
const nu=t=>t.replace(/[\u064b-\u065f\u0670ـ\u2066-\u2069]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[^\u0621-\u064a]+/g,' ').trim();
let h=0,hbad=[],p=0,pbad=[],v=0,vb=[],txt=0,tb=[],perdus=[],coll={};
for(const q of D){const r=q.reponse;
 const refs=[...r.matchAll(/sunnah\.com\/([a-z]+):([0-9]+[a-z]*)/g)].map(m=>m[1]+':'+m[2]);h+=refs.length;for(const x of refs)if(!par.get(x))hbad.push(q.id+' '+x);
 const cites=[...r.matchAll(/^> (.*)$/gm)].map(m=>nu(m[1])).filter(Boolean);for(const c of cites){txt++;if(!refs.some(x=>nu(par.get(x)?.t||'').includes(c.slice(0,400))))tb.push(q.id+' '+c.slice(0,60));}
 for(const m of r.matchAll(/nour:([a-z]+)\/([0-9a-z:]+)/g)){p++;if(!q.essai.passages[m[1]+'/'+m[2]])pbad.push(q.id+' '+m[1]+'/'+m[2]);}
 for(const m of r.matchAll(/\[\[(\d+:\d+(?:-\d+)?)\]\]/g)){v++;const [s,a]=m[1].split(':');if(+s>114)vb.push(m[1]);}
 const reste=r.match(/\[\[[^\]]*[a-z][^\]]*\]\]/g);if(reste)perdus.push(q.id+' '+reste);
 const b=[...q.essai.retenu.matchAll?.(/\[\[p:([a-z]+):([^\]]+)\]\]/g)||[]].map(m=>m[1]+'/'+m[2]);for(const x of new Set(b)){const a=b.filter(y=>y===x).length,c=r.split('nour:'+x+')').length-1;if(c<a)perdus.push(`${q.id} ${x} ${a}→${c}`);}
}
console.log({hadithsCites:h,hbad,textes:txt,tb,passagesCites:p,pbad,versets:v,vb,perdus});
