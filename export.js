// export.js — document ouvert par « Exporter » : gabarit et mise en page (styles dans export.css).
// Le texte de la question et de la réponse est repris mot pour mot : seuls les signes Markdown disparaissent.
(() => {
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const AR = '\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFD3D\\uFD40-\\uFDFF\\uFE70-\\uFEFC';
// Suite de mots arabes. Les flèches n'en font pas partie : chaque nom d'une chaîne reste isolé, l'ordre est gardé.
const SUITE = `[${AR}](?:[${AR}\\s.,:!…\\-–\\u200c-\\u200f]*[${AR}])?`;
const ENTRE = `﴿[^﴾<]*﴾|«\\s*[.…]*\\s*${SUITE}[\\s.…!]*»|["“]\\s*[.…]*\\s*${SUITE}[\\s.…!]*["”]`;
const ARABE = new RegExp(`${ENTRE}|${SUITE}`,'g');
const LATIN = /[A-Za-zÀ-ɏḀ-ỿʾʿ](?:[A-Za-zÀ-ɏḀ-ỿʾʿ'’.\- ]*[A-Za-zÀ-ɏḀ-ỿʾʿ])?/g;
// Citation : arabe entre ﴿ ﴾, « » ou guillemets, ou suite arabe nue ; la ponctuation finale reste avec elle
const CITE = new RegExp(`(?:${ENTRE}|${SUITE})[.,،؛:…]*`,'g');
const LIBELLE = /isnad|cha[iî]ne|transmi|degr|grad|grau|authenticit|r[ée]f[ée]r|source|fuente|fonte|cadena|cadeia|chain|إسناد|سند|درجة|مرجع|مصدر|تخريج|حكم/i;

function inline(t){
  return esc(t)
    .replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*([^\s*](?:[^*]*[^\s*])?)\*/g,'<em>$1</em>');
}
// Isole les passages dans l'autre écriture, sans toucher aux balises
function sens(h,rtl){
  return h.split(/(<[^>]*>|&\w+;)/).map((p,i)=>i%2?p:rtl
    ? p.replace(LATIN,'<bdi dir="ltr">$&</bdi>')
    : p.replace(ARABE,'<bdi class="a" lang="ar" dir="rtl">$&</bdi>')).join('');
}
// Coupe un texte mis en forme : les balises ouvertes sont fermées avant et rouvertes après
function ouvertes(h){
  const pile=[];
  for(const m of h.matchAll(/<(\/?)(strong|em)>/g)) m[1]?pile.pop():pile.push(m[2]);
  return pile;
}
const propre = h => { let a; do{a=h;h=h.replace(/<(strong|em)>\s*<\/\1>/g,'')}while(a!==h); return h.replace(/^(\s|<br>)+|(\s|<br>)+$/g,''); };
const mots = s => (s.match(new RegExp(`[${AR}]+`,'g'))||[]).length;

function texte(brut,rtl){
  const h=inline(brut).replace(/\n/g,'<br>'), blocs=[]; let fin=0;
  const pousse=(a,b)=>{
    const av=ouvertes(h.slice(0,a)), ap=ouvertes(h.slice(0,b));
    const s=propre(av.map(x=>`<${x}>`).join('')+h.slice(a,b)+ap.reverse().map(x=>`</${x}>`).join(''));
    if(s) blocs.push({s});
  };
  for(const m of h.matchAll(CITE)){
    const nue=!/^[﴿«"“]/.test(m[0]);
    const n=mots(m[0]), voyelles=/[\u064B-\u0652]/.test(m[0]);
    if(rtl ? nue||n<4||!voyelles : n<(!nue&&voyelles?2:4)) continue;
    pousse(fin,m.index); blocs.push({ar:m[0]}); fin=m.index+m[0].length;
  }
  pousse(fin,h.length);
  return blocs;
}
// Un paragraphe ou le contenu d'une puce
function para(brut,rtl){
  const blocs=texte(brut,rtl);
  if(!blocs.some(b=>b.ar)){
    const s=blocs.map(b=>b.s).join('');
    // « **Isnad :** … », « *Degré :* … »
    const m=s.match(/^<(strong|em)>([^<]{2,40})<\/\1>(\s*:)?/);
    if(m&&(m[3]||/:\s*$/.test(m[2]))&&LIBELLE.test(m[2]))
      return {ref:1,h:`<span class="lab">${sens(m[2]+(m[3]||''),rtl)}</span> <span class="val">${sens(s.slice(m[0].length).trim(),rtl)}</span>`};
    if(/^<strong>[^<]*<\/strong>\s*:?$/.test(s)) return {titre:1,h:sens(s,rtl)};
    return {h:sens(s,rtl)};
  }
  let vu=false;
  return {cite:1,h:blocs.map(b=>{
    if(b.ar){vu=true;return `<p class="ar${b.ar.length>700?' longue':''}" lang="ar" dir="rtl">${b.ar}</p>`}
    if(!vu) return `<p class="intro">${sens(b.s,rtl)}</p>`;
    const r=b.s.match(/^([\s\S]*?)\s*([([][^()[\]<]*\d[^()[\]<]*[)\]][.]?)$/);
    return `<p class="trad">${r?sens(r[1],rtl)+` <span class="rf">${sens(r[2],rtl)}</span>`:sens(b.s,rtl)}</p>`;
  }).join('')};
}

const PUCE=/^(\s*)([-•*+]|\d{1,3}[.)])\s+(.*)$/, TITRE=/^\s*(#{1,6})\s+(.+?)\s*#*$/, TRAIT=/^\s*([-*_])(\s*\1){2,}\s*$/,
      CITATION=/^\s*>\s?/, TABLE=/^\s*\|.*\|\s*$/;

function liste(l,rtl){
  // l : lignes d'une même liste ; les puces plus en retrait forment une sous-liste
  const base=l[0].match(PUCE)[1].length, items=[];
  for(const x of l){
    const m=x.match(PUCE);
    if(m&&m[1].length<=base+1) items.push({n:parseInt(m[2],10),t:[m[3]],s:[]});
    else { const it=items[items.length-1]; (m||it.s.length?it.s:it.t).push(m||!it.s.length?x.replace(/^\s+/,m?'$&':''):x); }
  }
  const num=!isNaN(items[0].n);
  const r=items.map(it=>{
    const p=para(it.t.join('\n'),rtl), s=it.s.length?corps(it.s.join('\n'),rtl):'';
    return {ref:p.ref&&!s,h:`<li${num&&!isNaN(it.n)?` value="${it.n}"`:''}${p.ref?' class="ref"':p.cite?' class="cite"':''}>${p.h}${s}</li>`};
  });
  const t=num?'ol':'ul';
  return `<${t}${r.every(x=>x.ref)?' class="refs"':''}>${r.map(x=>x.h).join('')}</${t}>`;
}
function tableau(l,rtl){
  const lignes=l.filter(x=>!/^\s*\|[-:\s|]+\|\s*$/.test(x)).map(x=>x.trim().slice(1,-1).split('|').map(c=>sens(inline(c.trim()),rtl)));
  if(!lignes.length) return '';
  const [t,...c]=lignes;
  return `<div class="tab"><table><thead><tr>${t.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${c.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function corps(txt,rtl){
  const L=txt.replace(/\r/g,'').split('\n'), out=[]; let i=0;
  const prend=re=>{const a=[];while(i<L.length&&re(L[i]))a.push(L[i++]);return a};
  while(i<L.length){
    const x=L[i]; let m;
    if(!x.trim()){i++;continue}
    if(m=x.match(TITRE)){const n=Math.min(m[1].length+1,5);out.push(`<h${n}>${sens(inline(m[2]),rtl)}</h${n}>`);i++;continue}
    if(TRAIT.test(x)){out.push('<hr>');i++;continue}
    if(CITATION.test(x)){out.push(`<blockquote>${corps(prend(y=>CITATION.test(y)).map(y=>y.replace(CITATION,'')).join('\n'),rtl)}</blockquote>`);continue}
    if(TABLE.test(x)){out.push(tableau(prend(y=>TABLE.test(y)),rtl));continue}
    if(PUCE.test(x)){
      const l=[L[i++]], [,ret,sig]=l[0].match(PUCE);
      // une liste numérotée après des puces (ou l'inverse) est une autre liste : elle garde ses numéros
      const autre=y=>{const m=(y||'').match(PUCE);return m&&m[1].length<=ret.length+1&&/\d/.test(m[2])!==/\d/.test(sig)};
      while(i<L.length){
        if(autre(L[i])) break;
        if(PUCE.test(L[i])||/^\s{2,}\S/.test(L[i])) l.push(L[i++]);
        else if(!L[i].trim()&&PUCE.test(L[i+1]||'')&&!TRAIT.test(L[i+1])) i++;
        else break;
        if(TRAIT.test(l[l.length-1])){l.pop();i--;break}
      }
      out.push(liste(l,rtl));continue;
    }
    const l=[L[i++]];
    while(i<L.length&&L[i].trim()&&![TITRE,TRAIT,CITATION,TABLE,PUCE].some(r=>r.test(L[i]))) l.push(L[i++]);
    const p=para(l.join('\n'),rtl);
    out.push(p.cite?`<div class="cite">${p.h}</div>`:p.ref?`<p class="ref">${p.h}</p>`:`<p${p.titre?' class="sous"':''}>${p.h}</p>`);
  }
  return out.join('\n');
}

const sansPicto = s => s.replace(/^[^\p{L}\p{N}]+/u,'');
function nourDocument({hist,L,lang,date,iso,css,entete,rosace,imprime=true}){
  const rtl=L.dir==='rtl'; let n=0;
  const blocs=hist.map(m=>{
    if(m.role!=='user') return `<section class="reponse"><p class="etiquette">${esc(sansPicto(L.expAnswer||'Réponse authentifiée'))}</p>${corps(m.content,rtl)}</section>`;
    const t=n++?'h2':'h1', q=esc(m.content.trim());
    return `<header class="question${n>1?' suite':''}"><p class="etiquette">${esc(sansPicto(L.expQuestion||'Question'))}</p><${t} class="q${q.length>90?' longue':''}" dir="auto">${q}</${t}></header>`;
  }).join('\n');
  return `<!DOCTYPE html><html lang="${lang}" dir="${L.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nour Islamia</title>${css}</head><body><div class="page">
<header class="tete"><img src="${entete}" alt="Nour Islamia" width="1356" height="240"><time datetime="${iso}">${esc(date)}</time></header>
<main>${blocs}</main>
<footer class="pied"><img src="${rosace}" alt="" width="512" height="512"><p><strong>Nour Islamia</strong> — ${esc(L.expFooter||'Sources authentiques avec chaînes de transmission vérifiables')}</p><p>${esc(sansPicto(L.expVerify||'Chaque réponse provient de sources authentiques (Coran, Sunna, savants reconnus) avec Isnad vérifiable.'))}</p></footer>
</div>
${imprime?`<script>
// Imprime une fois le logo et les polices réellement chargés (4 s au plus)
window.onload=function(){
  var prets=Promise.all([document.fonts?document.fonts.ready:0].concat([].map.call(document.images,function(i){return i.decode?i.decode().catch(function(){}):0})));
  Promise.race([prets,new Promise(function(r){setTimeout(r,4000)})]).then(function(){setTimeout(function(){window.print()},600)});
};
<\/script>`:''}</body></html>`;
}

// Logo, styles et polices sont embarqués dans le document : il s'affiche, s'imprime et s'enregistre sans réseau.
const adresse=p=>new URL(p,document.baseURI).href;
const MARQUE={entete:'assets/marque/nour-islamia-entete.svg',rosace:'assets/marque/nour-islamia-rosace.svg'};
let pret=null, promesse=null;
async function donnees(u){
  const r=await fetch(adresse(u)); if(!r.ok) throw new Error(u);
  const b=await r.blob();
  return new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)});
}
async function charge(){
  const r=await fetch(adresse('export.css')); if(!r.ok) throw new Error('export.css');
  let css=await r.text();
  const refs=[...new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]))];
  const [entete,rosace,...polices]=await Promise.all([MARQUE.entete,MARQUE.rosace,...refs].map(donnees));
  refs.forEach((u,i)=>{css=css.split(`url(${u})`).join(`url(${polices[i]})`)});
  return pret={css:`<style>${css}</style>`,entete,rosace};
}
// Appelé dès qu'une question est posée, pour que « Exporter » réponde aussitôt
function prepare(){ return promesse||(promesse=charge().catch(e=>{promesse=null;throw e})); }
const parLiens=()=>({css:`<link rel="stylesheet" href="${adresse('export.css')}">`,entete:adresse(MARQUE.entete),rosace:adresse(MARQUE.rosace)});

function dateLongue(lang,d){ return d.toLocaleDateString({ar:'ar',en:'en-GB',es:'es-ES',pt:'pt-BR'}[lang]||'fr-FR',{day:'numeric',month:'long',year:'numeric'}); }

function nourExport({hist,L,lang,toast}){
  const d=new Date();
  const base={hist:hist.slice(),L,lang,iso:d.toISOString().slice(0,10),date:dateLongue(lang,d)};
  const w=window.open('','_blank'); // tout de suite, sinon le navigateur bloque la fenêtre
  const montre=res=>{
    const doc=nourDocument({...base,...res});
    if(w){
      if(w.closed) return;
      w.document.write(doc);w.document.close();
      toast(L.exportPdf||'📄 Génération du PDF...');
      return;
    }
    // Fenêtre bloquée : on télécharge le document
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([doc],{type:'text/html'}));
    a.download='Nour_Islamia.html';a.click();
    toast(L.exported);
  };
  if(pret) return montre(pret);
  Promise.race([prepare(),new Promise((_,ko)=>setTimeout(ko,6000))]).catch(parLiens).then(montre);
}
nourExport.prepare=()=>{prepare().catch(()=>{})};

// Nom du fichier : « Nour Islamia - début de la question.pdf »
function nomPdf(q){
  const t=q.replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim();
  return 'Nour Islamia - '+(t.length>60?t.slice(0,60).replace(/\s+\S*$/,''):t||'réponse')+'.pdf';
}
// Bouton « PDF » d'une réponse : le serveur fabrique le fichier, le navigateur l'enregistre.
// En cas de panne, le toucher suivant ouvre le document, à enregistrer depuis la fenêtre d'impression.
async function nourPdf({btn,question,reponse,L,lang,toast,entetes}){
  if(btn.disabled) return;
  const hist=[{role:'user',content:question},{role:'assistant',content:reponse}];
  if(btn.dataset.secours){ delete btn.dataset.secours; return nourExport({hist,L,lang,toast}); }
  btn.disabled=true;btn.classList.add('charge');btn.setAttribute('aria-busy','true');toast(L.pdfPrep);
  let message=L.pdfPanne;
  try{
    const r=await fetch('/api/pdf',{method:'POST',headers:await entetes(),signal:AbortSignal.timeout?AbortSignal.timeout(60000):undefined,
      body:JSON.stringify({lang,question,reponse,jour:new Date().toLocaleDateString('en-CA')})});
    if(!r.ok||!/^application\/pdf/.test(r.headers.get('content-type')||'')){
      const e=await r.json().catch(()=>({}));
      if(r.status===401||r.status===429){message='';toast((e.error&&e.error.message)||L.pdfPanne);return}
      throw new Error('HTTP '+r.status);
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([await r.blob()],{type:'application/pdf'}));
    a.download=nomPdf(question);document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    toast(L.pdfPret);
  }catch(e){
    btn.dataset.secours='1';prepare().catch(()=>{});
    if(message) toast(message);
  }finally{btn.disabled=false;btn.classList.remove('charge');btn.removeAttribute('aria-busy')}
}
Object.assign(globalThis,{nourExport,nourDocument,nourPdf,nourDate:dateLongue});
})();
