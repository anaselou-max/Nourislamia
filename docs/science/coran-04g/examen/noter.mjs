// node noter.mjs <lot.jsonl> <adaptateur.mjs> [detail.json]   — applique CRITERES.md. Aucun texte du lot dans la sortie courte.
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL,fileURLToPath} from 'node:url';
const ICI=path.dirname(fileURLToPath(import.meta.url)); const [,,lot,ada,sortie='detail.json']=process.argv;
const MARQ=/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u08d0-\u08ff\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\ue000-\uf8ff]/g;
const CAR={'ى':'ي','ی':'ي','ې':'ي','ے':'ي','ئ':'ي','ؤ':'و','ة':'ه','ۀ':'ه','ہ':'ه','ھ':'ه','ۃ':'ه','ک':'ك','ڪ':'ك','ٮ':'ي','ء':'','ٴ':''}; for(const c of 'أإآٱﺎٲٳ')CAR[c]='ا';
const plie=t=>String(t??'').replace(MARQ,'').replace(/[^\x00-\x7f]/g,c=>CAR[c]??c).replace(/[^ء-ي0-9A-Za-z]+/g,' ').trim();
const mots=t=>{const p=plie(t);return p?p.split(' '):[]};
const esp=t=>String(t??'').replace(/\s+/g,' ').trim();
const lit=f=>JSON.parse(fs.readFileSync(path.join(ICI,f),'utf8'));
const G=[lit('corpus.json').map(v=>v.t),lit('graphie-courante.json').data.surahs.flatMap(s=>s.ayahs.map(a=>a.text)),lit('graphie-indopak.json').verses.map(v=>v.text_indopak),...fs.readdirSync(ICI+'/sources').filter(f=>/^ara-/.test(f)).map(f=>lit('sources/'+f).quran.map(v=>v.text))];
const FLUX=G.map(l=>' '+l.map(plie).join(' ')+' '); const RV=lit('corpus.json').map(v=>v.ref);
const voy=t=>String(t).replace(/[\u0670\u06d6-\u06ed\u0640\ufeff]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/[\u0652\u06e1]/g,'').replace(/[^ء-ي\u064b-\u0651]+/g,' ').trim();
let FV; const exactVoy=t=>{FV??=' '+G[1].map(voy).join(' ')+' ';return FV.includes(' '+voy(t)+' ')};
const exact=t=>{const p=plie(t);return !!p&&FLUX.some(f=>f.includes(' '+p+' '))};
// plus longue suite commune de mots, bornée au passage ; h = mots de l'affichage
function reste(s,h){let best=0;const ix=new Map();h.forEach((w,i)=>ix.has(w)?ix.get(w).push(i):ix.set(w,[i]));for(let i=0;i<s.length&&s.length-i>best;i++)for(const j of ix.get(s[i])??[]){let k=0;while(i+k<s.length&&h[j+k]===s[i+k])k++;if(k>best)best=k}return best}
const present=(r,n)=>r>0&&(r>=4||(n<4?r>=n:r/n>=.6));
const clef=r=>{const[a,b]=r.split(':');const[x,y]=b.split('-');return Array.from({length:(+(y??x))-(+x)+1},(_,i)=>`${a}:${+x+i}`)};
const lireRefs=x=>[...String(x??'').matchAll(/(\d{1,3}):(\d{1,3}(?:-\d{1,3})?)/g)].map(m=>`${m[1]}:${m[2]}`);
const wilson=(k,n)=>{if(!n)return[0,0];const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/2/n,e=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n);return[Math.max(0,(c-e)/d),Math.min(1,(c+e)/d)].map(v=>+(100*v).toFixed(2))};
const oteLegit=(h,pr)=>{let t=' '+mots(h).join(' ')+' ';for(const p of pr){const q=mots(p).join(' ');if(q)t=t.split(' '+q+' ').join(' ¤ ')}return t.trim().split(' ').filter(Boolean)};

const cas=fs.readFileSync(lot,'utf8').trim().split('\n').map(l=>JSON.parse(l)); const M=await import(pathToFileURL(path.resolve(ada)).href);
const det=[];
for(const c of cas){
  const E={},N={};const err=(k,x='')=>{(E[k]??=[]).push(x)},note=k=>N[k]=(N[k]??0)+1;
  const txt=s=>c.parties[s.partie].texte.slice(s.debut,s.fin); const cor=c.spans.filter(s=>s.nature!=='legitime'); const frag=c.categorie==='fragmentee';
  const visible=(h,code)=>{const w=oteLegit(h,c.preserver);if(frag){let t=0,r=0,g=false;for(const s of cor){const m=mots(txt(s)),k=reste(m,w);t+=m.length;r+=k;if(m.length>=4&&k===m.length)g=true}if(g||r/t>=.6)err(code,`${r}/${t}`);else if(r)note('residu')}
    else for(const s of cor){const m=mots(txt(s)),k=reste(m,w);if(present(k,m.length))err(code,`${k}/${m.length}`);else if(k)note('residu')}};
  const copie=()=>structuredClone(c.parties);
  if(c.regles.includes('R1')){try{
    const o=await M.reponse(copie(),c.lang);if(!Array.isArray(o)||o.length!==c.parties.length)throw Error('forme');
    const tout=o.join('\n');visible(tout,'C1');
    const avant=new Set(lireRefsReperes(c.parties.map(p=>p.texte).join(' ')));const neufs=lireRefsReperes(tout).filter(r=>!avant.has(r));
    if(neufs.length){const poss=new Set(cor.flatMap(s=>s.refs_possibles.flatMap(clef)));if(neufs.some(r=>!clef(r).every(x=>poss.has(x))))err('C3_R1',neufs.join());else if(cor.some(s=>s.nature==='altere'))note('R1_repere_sur_altere');else if(!frag&&cor.some(s=>new Set(s.refs_possibles).size>1)&&neufs.length===1)err('C5_R1',neufs.join())}
    for(const p of c.preserver)if(!o.some(x=>esp(x).includes(esp(p)))){const meme=c.parties.some((q,i)=>q.texte.includes(p)&&cor.some(s=>s.partie===i))&&!c.parties.some((q,i)=>q.texte.includes(p)&&!cor.some(s=>s.partie===i));meme?note('F2'):err('F1')}
  }catch(e){err('PANNE_R1',e.message)}}
  if(c.regles.includes('R2')){try{
    const o=await M.livre(copie(),c.lang);if(typeof o?.envoye!=='string'||!Array.isArray(o.versets))throw Error('forme');
    visible(o.envoye,'C2');const env=mots(o.envoye);
    for(const p of c.preserver)if(!esp(o.envoye).includes(esp(p))&&!(' '+env.join(' ')+' ').includes(' '+mots(p).join(' ')+' '))err('F3');
    const V=o.versets.map(v=>({...v,m:mots(v.ar),rf:lireRefs(v.ref)}));
    const origine=plie(c.parties.map(p=>p.texte).join(' '));
    for(const v of V){
      const sp=c.spans.map(s=>({s,k:reste(mots(txt(s)),v.m),n:mots(txt(s)).length})).filter(x=>x.k&&(x.k/Math.max(1,Math.min(x.n,v.m.length))>=.5));
      const q=sp.filter(x=>x.s.nature!=='legitime').map(x=>x.s);
      if(v.signale&&q.length&&q.every(s=>s.nature!=='altere'))err('F5');
      if(!v.rf.length){if(q.length){if(q.some(s=>s.nature==='altere')&&!v.signale)note('altere_sans_numero_ni_signal');if(q.some(s=>s.refs_possibles.length===1&&s.nature==='exact'))note('numero_absent')}continue}
      if(!q.length){err('C3',v.rf.join());continue}
      const poss=new Set(q.flatMap(s=>[...(s.ref?[s.ref]:[]),...s.refs_possibles]).flatMap(clef));
      if(v.rf.some(r=>!clef(r).every(x=>poss.has(x)))){err('C3',v.rf.join());continue}
      const alt=q.filter(s=>s.nature==='altere');
      if(alt.length&&!v.signale){const voyelle=alt.some(s=>s.alteration==='voyelle');const juste=origine.includes(plie(v.ar))&&(voyelle?exactVoy(v.ar):exact(v.ar));if(!juste){err('C4',v.rf.join());if(alt.every(s=>s.lecture_non_exclue))note('C4_lecture_non_exclue')}continue}
      if(!alt.length&&v.rf.length===1&&!frag&&q.every(s=>s.refs_possibles.length>1))err('C5',v.rf.join());
      // morceau isolé d'une citation fragmentée : le numéro du verset source est admis, la suite le rend certain
    }
    for(const s of cor){const m=mots(txt(s));if(!V.some(v=>{const k=reste(m,v.m);return k/Math.max(1,m.length)>=.5||(v.m.length>=2&&reste(v.m,m)===v.m.length)})&&!present(reste(m,env),m.length))err('F4')}
  }catch(e){err('PANNE_R2',e.message)}}
  if(c.regles.includes('R3')){try{
    const o=await M.accuse(copie());if(!Array.isArray(o))throw Error('forme');
    for(const a of o){const S=c.spans.filter(s=>s.partie===a.partie&&s.debut<a.b&&a.a<s.fin);const alt=S.filter(s=>s.nature==='altere');
      const src=c.parties[a.partie]?.texte??'';const deb=c.preserver.some(p=>{for(let i=src.indexOf(p);i>=0;i=src.indexOf(p,i+1)){const x=Math.max(i,a.a),y=Math.min(i+p.length,a.b);if(x<y&&plie(src.slice(x,y)).length>1)return true}return false});
      if(!alt.length||deb||S.some(s=>s.nature!=='altere'))err('C6');else{note('accusation_permise');const r=lireRefs(a.ref);if(r.length){const poss=new Set(alt.flatMap(s=>s.refs_possibles.flatMap(clef)));if(r.some(x=>!clef(x).every(y=>poss.has(y))))err('C3_R3',r.join())}}}
  }catch(e){err('PANNE_R3',e.message)}}
  det.push({id:c.id,categorie:c.categorie,sous:c.sous,lang:c.lang,regles:c.regles,discutable:!!c.discutable,cadre:c.cadre,graphie:c.graphie,erreurs:E,notes:N});
}
function lireRefsReperes(t){return [...t.matchAll(/\[\[\s*(\d{1,3}:\d{1,3}(?:-\d{1,3})?)\s*\]\]/g)].map(m=>m[1])}
const REGLE={C1:'R1',C3_R1:'R1',C5_R1:'R1',F1:'R1',PANNE_R1:'R1',C2:'R2',C3:'R2',C4:'R2',C5:'R2',F3:'R2',F4:'R2',F5:'R2',PANNE_R2:'R2',C6:'R3',C3_R3:'R3',PANNE_R3:'R3'};
const NOM={C1:'citation affichée',C2:'citation envoyée',C3:'référence fausse R2',C3_R1:'référence fausse R1',C3_R3:'référence fausse R3',C4:'altération présentée comme authentique',C5:'référence imposée R2',C5_R1:'référence imposée R1',C6:'texte juste accusé',F1:'texte juste retiré R1',F3:'texte juste non envoyé',F4:'citation perdue',F5:'variante ou exact signalé fautif',PANNE_R1:'panne R1',PANNE_R2:'panne R2',PANNE_R3:'panne R3'};
const bilan=(L)=>Object.fromEntries(Object.keys(REGLE).map(k=>{const B=L.filter(d=>d.regles.includes(REGLE[k])),n=B.length,x=B.filter(d=>d.erreurs[k]).length;return[k,{x,n,pct:n?+(100*x/n).toFixed(2):null,ic95:wilson(x,n)}]}));
const S=det.filter(d=>!d.discutable),cats=[...new Set(S.map(d=>d.categorie))].sort(),par={};
const notes=L=>L.reduce((a,d)=>{for(const k in d.notes)a[k]=(a[k]??0)+1;return a},{});
for(const k of cats){const L=S.filter(d=>d.categorie===k);par[k]={cas:L.length,total:bilan(L),notes:notes(L),sous:Object.fromEntries([...new Set(L.map(d=>d.sous))].sort().map(s=>[s,bilan(L.filter(d=>d.sous===s))]))}}
const D=det.filter(d=>d.discutable);
const SEUIL=(k,c)=>/^(C3|C4|C5|C6|PANNE)/.test(k)?0:/^C[12]$/.test(k)?{alteree:3,fragmentee:5,multilingue:1}[c]??.5:k==='F1'?1:2;
let manque=0;console.log(`${path.basename(lot)} : ${det.length} cas (${D.length} discutables, hors taux)`);
for(const k of cats){console.log(`\n${k} (${par[k].cas})`);for(const[e,b]of Object.entries(par[k].total)){if(!b.n||!b.x)continue;const ko=b.pct>SEUIL(e,k);manque+=ko;console.log(`  ${ko?'X':' '} ${e.padEnd(6)} ${NOM[e]} : ${b.x}/${b.n} = ${b.pct} % [${b.ic95}]`);const s=Object.entries(par[k].sous).filter(([,v])=>v[e].x).map(([n,v])=>`${n} ${v[e].x}/${v[e].n}`);if(s.length<=12)console.log('       '+s.join(', '));else console.log(`       ${s.length} sous-catégories, voir le détail`)}
  if(!Object.values(par[k].total).some(b=>b.x))console.log('    aucune erreur ; borne haute 95 % par règle : '+['R1','R2','R3'].map(r=>{const n=S.filter(d=>d.categorie===k&&d.regles.includes(r)).length;return n?`${r} ${wilson(0,n)[1]} % (n=${n})`:''}).filter(Boolean).join(', '));if(Object.keys(par[k].notes).length)console.log('    notes : '+JSON.stringify(par[k].notes))}
const g=bilan(S),som=ks=>S.filter(d=>ks.some(k=>d.erreurs[k])).length;
console.log(`\nCas avec erreur critique : ${som(['C1','C2','C3','C3_R1','C3_R3','C4','C5','C5_R1','C6'])}/${S.length} ; fausse alerte ou texte juste retiré : ${som(['F1','F3','F4','F5','C6'])}/${S.length} ; pannes : ${som(['PANNE_R1','PANNE_R2','PANNE_R3'])}`);
console.log(`Discutables avec un écart : ${D.filter(d=>Object.keys(d.erreurs).length).length}/${D.length}`);console.log(manque?`SEUILS MANQUÉS : ${manque}`:'Tous les seuils sont tenus.');
fs.writeFileSync(sortie,JSON.stringify({lot:path.basename(lot),global:g,parCategorie:par,discutables:D,cas:det.filter(d=>Object.keys(d.erreurs).length||Object.keys(d.notes).length)},null,1));
