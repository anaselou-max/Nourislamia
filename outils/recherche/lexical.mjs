// Méthodes par mots, sur les mêmes questions : BM25 seul, BM25 et dictionnaire (le moteur), racines ISRI, lemmes CAMeL
import * as C from '../../api/_corpus.js';import * as M from '../../api/_moteur.js';import * as A from '../../api/_arabe.js';import * as K from '../../api/_concepts.js';import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const S=process.env.NOUR_ML+'/',Q=JSON.parse(readFileSync(S+'questions.json')),L=['malik','nukhba','ibnsalah','bidayamujtahid'];await C.chauffer();
const ar=s=>/[\u0621-\u064a]{3}/.test(s),R={},T={};
const cle=x=>`${x.livre}/${x.u.ref}`,uniq=l=>[...new Set(l)];
R['bm25']={};let t=performance.now();for(const q of Q)R['bm25'][q.id]=ar(q.q)?uniq((await C.chercher([q.q],{livres:L,max:12,parLivre:12,seuil:0,synonymes:false})).pris.map(cle)).slice(0,10):[];T.bm25=(performance.now()-t)/Q.length;
R['bm25-seuil']={};for(const q of Q)R['bm25-seuil'][q.id]=ar(q.q)?uniq((await C.chercher([q.q],{livres:L,max:12,parLivre:12,synonymes:false})).pris.map(cle)).slice(0,10):[];
R['moteur']={};const req={};t=performance.now();for(const q of Q){const D=await M.documenter({question:q.q,plan:{recherches:ar(q.q)&&!/[ٹڈڑںےپچگکیہ]/.test(q.q)?[q.q]:[]}});R['moteur'][q.id]=[...D.passages.keys()].slice(0,10);req[q.id]=uniq(D.sous.flatMap(s=>s.requetes)).slice(0,12)}T.moteur=(performance.now()-t)/Q.length;
// Témoin : les mêmes demandes que le moteur, fusionnées sans seuil, avec les radicaux actuels
R['bm25+dictionnaire']={};for(const q of Q){const N=new Map();for(const r of req[q.id])uniq((await C.chercher([r],{livres:L,max:40,parLivre:40,seuil:0,synonymes:false})).pris.map(cle)).forEach((k,i)=>N.set(k,(N.get(k)||0)+1/(60+i)));R['bm25+dictionnaire'][q.id]=[...N].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,10)}
// Morphologie : les mots des livres et des demandes sont ramenés à une racine ou un lemme, puis BM25 ordinaire
for(const nom of ['isri','camel']){const f=S+`formes-${nom}.json`;if(!existsSync(f))continue;const F=JSON.parse(readFileSync(f)),red=s=>uniq(A.mots(s)).flatMap(m=>F[m]||[m]);
 const docs=[];for(const id of L)for(const u of (await C.livre(id)).U)docs.push([`${id}/${u.ref}`,A.mots(u.titre+' '+u.t).flatMap(m=>F[m]||[m])]);
 const P=new Map(),lg=docs.map(d=>d[1].length),av=lg.reduce((a,b)=>a+b,0)/lg.length;docs.forEach(([,m],i)=>{const n=new Map();for(const x of m)n.set(x,(n.get(x)||0)+1);for(const [x,c] of n)(P.get(x)||P.set(x,[]).get(x)).push([i,c])});
 const bm=q=>{const N=new Map();for(const x of uniq(red(q))){const l=P.get(x);if(!l)continue;const idf=Math.log(1+(docs.length-l.length+.5)/(l.length+.5));for(const [i,c] of l)N.set(i,(N.get(i)||0)+idf*c*2.2/(c+1.2*(.6+.4*lg[i]/av)))}return [...N].sort((a,b)=>b[1]-a[1]).slice(0,40)};
 R[nom]={};t=performance.now();for(const q of Q)R[nom][q.id]=ar(q.q)?uniq(bm(q.q).map(([i])=>docs[i][0])).slice(0,10):[];T[nom]=(performance.now()-t)/Q.length;
 R[nom+'+dictionnaire']={};for(const q of Q){const N=new Map();for(const r of req[q.id])bm(r).forEach(([i],k)=>N.set(docs[i][0],(N.get(docs[i][0])||0)+1/(60+k)));R[nom+'+dictionnaire'][q.id]=[...N].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,10)}}
writeFileSync(S+'requetes.json',JSON.stringify(req));writeFileSync(S+'r-lexical.json',JSON.stringify({R,T,memoire_mo:Math.round(process.memoryUsage().rss/1e6)}));
