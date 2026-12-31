import fs from 'fs';const S='/tmp/claude-0/s/871590382443/scratchpad/';const [a,b]=[await (await import(S+'prod/api/_imam.js')).recueil(),await (await import(S+'iso/api/_imam.js')).recueil()];
const {statut,reserve}=await import(S+'iso/attributions-hadith.js');const o=[];let plus=0;
for(const [k,h] of a.par){const n=b.par.get(k);if(!h.m&&(!n||n.m))o.push({k,g0:h.g,g1:n?.g,s:statut(k,'Al-Albani'),r:reserve(k),t:h.t,c:h.c});if(h.m&&n&&!n.m)plus++}
console.log(o.length,'ajoutés',plus);const c={};for(const x of o){const q=x.k.split(':')[0]+' '+x.s+(x.r?' réserve':'');c[q]=(c[q]||0)+1}console.log(c);fs.writeFileSync(S+'ia91.json',JSON.stringify(o));console.log(JSON.stringify(o[0]).slice(0,500))
