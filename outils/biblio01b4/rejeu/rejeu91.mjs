import fs from 'fs';const S='/tmp/claude-0/s/871590382443/scratchpad/',Q='/home/user/Nourislamia/docs/';
const A=await import(S+'prod/api/_imam.js'),B=await import(S+'iso/api/_imam.js');const ra=await A.recueil(),rb=await B.recueil();
const O=JSON.parse(fs.readFileSync(S+'ia91.json')),K=new Set(O.map(x=>x.k)),c=x=>String(x).split(':').slice(0,2).join(':');
const J=f=>JSON.parse(fs.readFileSync(Q+f)),sortie={sets:{},reponses:[],hadiths:{}};
// 1. réponses réelles gardées : ce qui avait été transmis et cité
const lots=[['14 questions de la V2','science/essai-resultats.json',d=>d.map(x=>({id:x.id,q:x.question,t:x.hadiths_transmis,c:x.hadiths_cites,r:x.recherches,rep:x.reponse}))],
['2C','qualite/v3/2c/essai-v3.json',d=>d.questions.map(x=>({id:x.id,q:x.question,t:x.transmis,c:x.cites,r:x.recherches,rep:x.reponse}))],
...[['2D','qualite/v3/2d/essai-2d.json'],['3A','qualite/v4/essais/essai-3a.json'],['3B','qualite/v4.5/essais/essai-3b.json'],['4A','qualite/v6/essais/essai-4a.json'],['4C','qualite/v8/essais/essai-4c.json'],['4D.2','qualite/v11/essais/essai-4d2.json'],['4D.3','qualite/v12/essais/essai-4d3.json']].map(([n,f])=>[n,f,d=>(Array.isArray(d)?d:d.questions||d.reponses||d.essais||Object.values(d).find(Array.isArray)).map(x=>({id:x.id,var:x.variante||x.reglage||x.version||'',q:x.q||x.question,t:x.preuves?.transmis||x.transmis,c:x.preuves?.cites||x.cites,rep:x.reponse}))])];
for(const [n,f,g] of lots){let l;try{l=g(J(f))}catch(e){console.log(n,e.message);continue}
 const plat=a=>(a||[]).map(x=>typeof x==='string'?x:x.ref||x.i||x.id||''); let nt=0,nc=0,sansT=0;for(const x of l){if(!x.t)sansT++;const t=plat(x.t).filter(y=>K.has(y)),ci=new Set([...plat(x.c),...[...String(x.rep||'').matchAll(/sunnah\.com\/([a-z]+:\w+)/g)].map(m=>m[1])]);const u=[...ci].filter(y=>K.has(y));if(t.length)nt++;if(u.length)nc++;if(t.length||u.length)sortie.reponses.push({lot:n,id:x.id,var:x.var,q:x.q,transmis:t,cites:u,hadithsCites:[...ci].filter(y=>/^(bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah):/.test(y)),rep:x.rep})}
 console.log(n,l.length,'transmis',nt,'cités',nc,'sans liste',sansT)}
// 2. plans rejoués
const plans=J('qualite/v5/essais/plans.json'),jeux=[['100 plans de la 3C',plans.map(p=>({id:p.id,r:p.plan.sous_questions.flatMap(s=>s.recherches).slice(0,6)}))],['17 de la V2',J('science/essai-resultats.json').map(x=>({id:x.id,r:x.recherches}))],['14 de la 2C',J('qualite/v3/2c/essai-v3.json').questions.map(x=>({id:x.id,r:x.recherches}))]];
const listeDe=async(M,r)=>{const m=new Map(),t=await Promise.all(r.slice(0,6).map(q=>M.chercherHadiths(q,7,true)));for(let i=0;i<7;i++)for(const l of t)if(l[i]&&m.size<28)m.set(l[i].i,l[i]);return m};
for(const [n,l] of jeux){let touche=0,perd=0,vide=0,moins=0;const det=[];for(const x of l){const r=(x.r||[]).map(y=>typeof y==='string'?y:y.q||y.texte||y.recherche||'').filter(Boolean);const a=await listeDe(A,r),b=await listeDe(B,r);const p=[...a.keys()].filter(k=>K.has(k));if(p.length){touche++;perd+=p.length;det.push([x.id,p,a.size,b.size])}if(a.size&&!b.size)vide++;if(b.size<a.size)moins++}
 sortie.sets[n]={total:l.length,touche,perd,vide,moins,det};console.log(n,l.length,'touchées',touche,'preuves proposées en moins',perd,'devenues vides',vide,'liste plus courte',moins)}
// 3. autre texte proche encore permis
const T=s=>new Set(A.nu(s).split(' ').filter(x=>x.length>2)),dispo=[...rb.par.values()].filter(h=>!h.m).map(h=>[h.i,T(h.t)]);
for(const x of O){const e=T(x.t);let best=[];for(const [i,f] of dispo){let n=0;for(const w of e)if(f.has(w))n++;const s=n/Math.min(e.size,f.size),j=n/(e.size+f.size-n);if(e.size>3&&f.size>3&&j>=.45)best.push([i,+j.toFixed(2)])}best.sort((a,b)=>b[1]-a[1]);sortie.hadiths[x.k]=best.slice(0,3)}
console.log('avec un texte proche permis',Object.values(sortie.hadiths).filter(x=>x.length).length,'/',O.length);fs.writeFileSync(S+'rejeu91.json',JSON.stringify(sortie));
for(const r of sortie.reponses)console.log(r.lot,r.id,r.var,'transmis',r.transmis.join(),'cités',r.cites.join(),'| hadiths cités en tout',r.hadithsCites.length);
