// node mesure.mjs dev|fin [familles] : mêmes questions, mêmes passages, une méthode par ligne
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const S=process.env.NOUR_ML+'/',R0=new URL('../../docs/qualite/',import.meta.url).pathname,jeu=process.argv[2];
const Q=JSON.parse(readFileSync(R0+(jeu==='dev'?'v4/evaluation.json':'v4.5/jeu-final.json'))).questions.map(q=>({...q,id:jeu+':'+q.id,lot:q.lot||q.groupe,sans:(q.lot==='E'||q.groupe==='sans')}));
const l2=Math.log2,moy=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null,r2=x=>x===null?null:+x.toFixed(3);
export function noter(M,Qs=Q){const a=Qs.filter(q=>!q.sans),s=Qs.filter(q=>q.sans),L=a.map(q=>{const P=(M[q.id]||[]).slice(0,10),b=P.map(p=>q.pages.includes(p)),r=b.indexOf(true),n=Math.min(10,q.pages.length);let id=0;for(let i=0;i<n;i++)id+=1/l2(i+2);return{r1:+(r===0),r5:+(r>=0&&r<5),r10:+(r>=0),p5:b.slice(0,5).filter(Boolean).length/5,rr:r<0?0:1/(r+1),nd:b.reduce((t,x,i)=>t+(x?1/l2(i+2):0),0)/id,vide:+!P.length,faux:+(P.length>0&&r<0)}});
return{n:a.length,'R@1':r2(moy(L.map(x=>x.r1))),'R@5':r2(moy(L.map(x=>x.r5))),'R@10':r2(moy(L.map(x=>x.r10))),'P@5':r2(moy(L.map(x=>x.p5))),MRR:r2(moy(L.map(x=>x.rr))),nDCG:r2(moy(L.map(x=>x.nd))),vides:L.filter(x=>x.vide).length,faux:L.filter(x=>x.faux).length,abst:s.length?`${s.filter(q=>!(M[q.id]||[]).length).length}/${s.length}`:''}}
export {Q,S,jeu};
if(process.argv[1].endsWith('mesure.mjs')){const T={};for(const f of process.argv.slice(3)){const {R}=JSON.parse(readFileSync(S+f));for(const [k,v] of Object.entries(R))T[k]=noter(v)}console.table(T)}
