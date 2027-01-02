// export.js — document d'une réponse : un seul gabarit pour l'aperçu et pour le PDF (styles dans export.css).
// Le texte de la question et de la réponse est repris mot pour mot : seuls les signes Markdown disparaissent.
// Lu par la page et par api/pdf.js. Les textes (L) sont ceux de la langue de la réponse, pas ceux de l'interface.
(() => {
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const AR = '\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFD3D\\uFD40-\\uFDFF\\uFE70-\\uFEFC';
// Suite de mots arabes. Les flèches n'en font pas partie : chaque nom d'une chaîne reste isolé, l'ordre est gardé.
const SUITE = `[${AR}](?:[${AR}\\s.,:!…\\-–\\u200c-\\u200f]*[${AR}])?`;
const ENTRE = `﴿[^﴾<]*﴾|«\\s*[.…]*\\s*${SUITE}[\\s.…!]*»|["“]\\s*[.…]*\\s*${SUITE}[\\s.…!]*["”]`;
const ARABE = new RegExp(`${ENTRE}|${SUITE}`,'g');
// Une référence de verset garde son ordre dans un texte qui se lit de droite à gauche : 2:255, 94:5-6
const LATIN = /[0-9۰-۹]+:[0-9۰-۹]+(?:\s?[-–—]\s?[0-9۰-۹]+)?|[A-Za-zÀ-ɏḀ-ỿʾʿ](?:[A-Za-zÀ-ɏḀ-ỿʾʿ'’.\- ]*[A-Za-zÀ-ɏḀ-ỿʾʿ])?/g;
// Citation : arabe entre ﴿ ﴾, « » ou guillemets, ou suite arabe nue ; la ponctuation finale reste avec elle
const CITE = new RegExp(`(?:${ENTRE}|${SUITE})[.,،؛:…]*`,'g');
// Libellés d'une preuve, dans toutes les langues : sens, chaîne, degré, référence (les mêmes que langues/glossaire.json)
const LIBELLE = new RegExp('[iİ]snad|sanad|cha[iî]ne|transmi|chain|cadena|cadeia|catena|kette|keten|degr|grad|grau|graad|derajat|darjat|derece|daraja|matsayi|authenticit|r[ée]f[ée]r|rif[ée]r|rujukan|madogara|kaynak|rejea|source|fuente|fonte|quelle|bron|^sens\\b|meaning|sentido|makna|ma\\W?ana|maana|anlam|kɔrɔ|sinn|betekenis|significato'
  + '|إسناد|سند|درجة|درجہ|درجه|مرجع|مصدر|منبع|حوالہ|تخريج|حكم|المعنى|مفہوم|معنا|সনদ|মান|সূত্র|অর্থ|सनद|दर्जा|हवाला|अर्थ|传述|傳述|等级|等級|出处|出處|大意|иснад|степень|источник|смысл','i');

function inline(t){
  return esc(t)
    .replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*([^\s*](?:[^*]*[^\s*])?)\*/g,'<em>$1</em>')
    // Une référence contrôlée reste un lien, et son adresse se lit aussi sur le papier
    .replace(/\((sunnah\.com\/([a-z]+):(\w+))\)/g,(m,u,r,n)=>`(<a dir="ltr" href="https://${u}">${u}</a> · ${livre(r+'/'+n)})`)
    .replace(/\(nour:([a-z]+\/[\d:]+)\)/g,(m,p)=>`(${livre(p)})`);
}
const SITE='nimax-eight.vercel.app', livre=p=>`<a dir="ltr" href="https://${SITE}/#livre=${p}">${SITE}/#livre=${p}</a>`;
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
    if(nue&&h[m.index-1]==='\u2067') continue;                 // une chaîne posée par le serveur (api/_preuves.js) reste dans sa ligne
    if(rtl ? nue||n<4||!voyelles : n<(!nue&&voyelles?2:4)) continue;
    pousse(fin,m.index); blocs.push({ar:m[0]}); fin=m.index+m[0].length;
  }
  pousse(fin,h.length);
  return blocs;
}
// Le libellé en tête d'une ligne : « **Isnad :** … », « *Degré :* … », « **等级：** … »
const etiquette = b => { const m=/^\s*(\*{1,2})([^*]{2,40})\1(\s*[:：])?/.exec(b); return m&&(m[3]||/[:：]\s*$/.test(m[2]))?m[2]:''; };
// Un paragraphe ou le contenu d'une puce ; libre : tout libellé convient, la liste est déjà reconnue comme une preuve
function para(brut,rtl,libre){
  const blocs=texte(brut,rtl);
  if(!blocs.some(b=>b.ar)){
    const s=blocs.map(b=>b.s).join('');
    const m=s.match(/^<(strong|em)>([^<]{2,40})<\/\1>(\s*[:：])?/);
    if(m&&(m[3]||/[:：]\s*$/.test(m[2]))&&(libre||LIBELLE.test(m[2])))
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
  const num=!isNaN(items[0].n), libs=items.map(it=>it.s.length?'':etiquette(it.t[0])), preuve=libs.every(Boolean)&&libs.some(x=>LIBELLE.test(x));
  const r=items.map(it=>{
    const p=para(it.t.join('\n'),rtl,preuve), s=it.s.length?corps(it.s.join('\n'),rtl):'';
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
// Un verset cité par l'app (coran.js, « citation ») : le mushaf, le sens publié, la note du traducteur, puis la référence et l'édition
// {xx} juste après le verset : la langue de l'édition, quand ce n'est pas celle du document
const VERSET=/^\s*(﴿[^﴾]*﴾)(?:\{([a-z]{2,3}(?:-[A-Z][a-z]{3})?)\})?\s*$/;
function verset(l,rtl){
  const p=l.join('\n').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean), [,ar,edition]=p[0].match(VERSET), lieu=p.length>1&&/^\*\*/.test(p[p.length-1])?p.pop():'';
  return `<blockquote class="verset"><p class="ar" lang="ar" dir="rtl">${esc(ar)}</p>${p.slice(1).map((x,i)=>
    `<p class="${i?'note':'trad'}"${edition?` lang="${edition}"`:''} dir="auto">${sens(inline(x).replace(/\n/g,'<br>'),rtl).replace(/\[[\d٠-٩۰-۹০-৯०-९]+\]/g,'<sup>$&</sup>')}</p>`).join('')}${lieu?`<p class="lieu">${sens(inline(lieu),rtl)}</p>`:''}</blockquote>`;
}
function corps(txt,rtl,dedans){
  const L=txt.replace(/\r/g,'').split('\n'), out=[]; let i=0;
  const prend=re=>{const a=[];while(i<L.length&&re(L[i]))a.push(L[i++]);return a};
  while(i<L.length){
    const x=L[i]; let m;
    if(!x.trim()){i++;continue}
    if(m=x.match(TITRE)){const n=Math.min(m[1].length+1,5);out.push(`<h${n}>${sens(inline(m[2]),rtl)}</h${n}>`);i++;continue}
    if(TRAIT.test(x)){out.push('<hr>');i++;continue}
    if(CITATION.test(x)){
      const l=prend(y=>CITATION.test(y)).map(y=>y.replace(CITATION,''));
      out.push(VERSET.test(l[0])?verset(l,rtl):`<blockquote>${corps(l.join('\n'),rtl,true)}</blockquote>`);continue;
    }
    if(TABLE.test(x)){out.push(tableau(prend(y=>TABLE.test(y)),rtl));continue}
    if(PUCE.test(x)){
      const l=[L[i++]], [,ret,sig]=l[0].match(PUCE);
      // une liste numérotée après des puces (ou l'inverse) est une autre liste : elle garde ses numéros
      // les puces ordinaires qui suivent la chaîne, le degré et la référence n'entrent pas dans la preuve
      const lib=x=>etiquette((x.match(PUCE)||[])[3]||''), preuve=LIBELLE.test(lib(l[0]));
      const autre=y=>{const m=(y||'').match(PUCE);return m&&m[1].length<=ret.length+1&&(/\d/.test(m[2])!==/\d/.test(sig)||preuve&&!etiquette(m[3]))};
      while(i<L.length){
        if(autre(L[i])) break;
        if(PUCE.test(L[i])||/^\s{2,}\S/.test(L[i])) l.push(L[i++]);
        else if(!L[i].trim()&&PUCE.test(L[i+1]||'')&&!TRAIT.test(L[i+1])&&!autre(L[i+1])) i++;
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
  return (dedans?out:cartes(out)).join('\n');
}
// Une citation et les lignes qui la prouvent (sens, chaîne, degré, référence) forment une seule carte
function cartes(l){
  const r=[];
  for(let i=0;i<l.length;i++){
    if(!/^<(blockquote|div class="cite")/.test(l[i])){r.push(l[i]);continue}
    const c=[l[i]];
    while(/^<(p class="ref"|ul class="refs")/.test(l[i+1]||'')) c.push(l[++i]);
    const h=c.join('\n');
    r.push(`<div class="preuve${h.replace(/<[^>]*>/g,'').length>1000?' longue':''}">${h}</div>`);
  }
  return r;
}

const sansPicto = s => s.replace(/^[^\p{L}\p{N}]+/u,'');
const titreDoc = q => { const t=q.replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim(), l=[...t]; return 'Nour Islamia'+(t?' - '+(l.length>60?l.slice(0,60).join('').replace(/\s+\S*$/,''):t):''); };
// note : une ligne sous le nom de Nour, par exemple pour dire que la réponse est traduite
function nourDocument({hist,L,lang,date,iso,css,entete,rosace,note='',imprime=true}){
  const rtl=L.dir==='rtl'; let n=0;
  // Des milliers d'espaces ou de signes répétés bloqueraient la mise en page : une suite est ramenée à 16
  hist=hist.map(m=>({...m,content:String(m.content).replace(/[^\S\n]{17,}/g,x=>x.slice(0,16)).replace(/\n{17,}/g,'\n\n').replace(/([#*_.…!|>\-])\1{40,}/g,x=>x.slice(0,40))}));
  const blocs=hist.map(m=>{
    if(m.role!=='user') return `<section class="reponse"><p class="etiquette"><img src="${rosace}" alt="" width="512" height="512"><b>${esc(L.aiName||'Nour Islamia')}</b> <span>${esc(sansPicto(L.expAnswer||'Réponse avec sources'))}</span></p>${note?`<p class="avis">${sens(esc(note),rtl)}</p>`:''}${corps(m.content,rtl)}</section>`;
    const t=n++?'h2':'h1', q=esc(m.content.trim());
    return `<header class="question${n>1?' suite':''}"><p class="etiquette">${esc(sansPicto(L.expQuestion||'Question'))}</p><${t} class="q${q.length>110?' longue':''}" dir="auto">${q}</${t}></header>`;
  }).join('\n');
  return `<!DOCTYPE html><html lang="${lang}" dir="${L.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titreDoc((hist.find(m=>m.role==='user')||{content:''}).content))}</title>${css}</head><body><div class="page">
<header class="tete"><img src="${entete}" alt="Nour Islamia" width="1326" height="240"><time datetime="${iso}">${esc(date)}</time></header>
<main>${blocs}</main>
<footer class="pied"><img src="${rosace}" alt="" width="512" height="512"><p><strong>Nour Islamia</strong> — ${esc(L.expFooter||'Sources et références consultables')}</p><p>${esc(sansPicto(L.expVerify||"Réponse rédigée par une IA, à vérifier."))}</p></footer>
</div>
${imprime?`<script>
// Imprime une fois le logo et les polices réellement chargés (4 s au plus)
window.onload=function(){
  var prets=Promise.all([document.fonts?document.fonts.ready:0].concat([].map.call(document.images,function(i){return i.decode?i.decode().catch(function(){}):0})));
  Promise.race([prets,new Promise(function(r){setTimeout(r,4000)})]).then(function(){setTimeout(function(){window.print()},600)});
};
<\/script>`:''}</body></html>`;
}

// ── POLICES UTILES ──
// Les langues d'un document : la sienne, puis celles des éditions citées
const parle=(lang,texte)=>[lang,...[...texte.matchAll(/﴾\{([\w-]+)\}/g)].map(m=>m[1])];
// Ne garde que les polices dont le document a besoin : par ses lettres (unicode-range), par ses langues, ou parce qu'il cite un verset
function polices(css,{lang,texte}){
  const codes=new Set([...texte].map(c=>c.codePointAt(0)));
  // Le numéro de page est toujours en chiffres ; une espace seule ne justifie aucune police
  for(const c of '0123456789') codes.add(c.codePointAt(0));
  codes.delete(0x20); codes.delete(0xA0);
  return css.replace(/(?:\/\*([^*]*)\*\/)?@font-face\s*\{[^}]*\}/g,(bloc,si)=>{
    if(si&&(si==='﴿'?!texte.includes('﴿'):!si.split(' ').some(x=>[].concat(lang).includes(x)))) return '';
    const r=bloc.match(/unicode-range:\s*([^;}]+)/); if(!r) return bloc;
    const plages=r[1].split(',').map(x=>x.trim().slice(2).split('-').map(y=>parseInt(y,16)));
    for(const c of codes) if(plages.some(([a,b=a])=>c>=a&&c<=b)) return bloc;
    return '';
  });
}

// ── DANS LE NAVIGATEUR ──
// Logo, styles et polices sont embarqués dans le document : il s'affiche, s'imprime et s'enregistre sans réseau.
const adresse=p=>new URL(p,document.baseURI).href;
const MARQUE={entete:'assets/marque/nour-islamia-entete.svg',rosace:'assets/marque/nour-islamia-rosace.svg'};
const lus=new Map();                                         // fichiers déjà lus
const lireUne=(u,suite)=>{ if(!lus.has(u)) lus.set(u,fetch(adresse(u)).then(r=>{if(!r.ok) throw new Error(u);return suite(r)}).catch(e=>{lus.delete(u);throw e})); return lus.get(u); };
const donnees=u=>lireUne(u,async r=>{ const b=await r.blob(); return new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)}); });
async function embarquer(lang,texte){
  let css=polices(await lireUne('export.css',r=>r.text()),{lang:parle(lang,texte),texte});
  const refs=[...new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]))];
  const [entete,rosace,...f]=await Promise.all([MARQUE.entete,MARQUE.rosace,...refs].map(donnees));
  refs.forEach((u,i)=>{css=css.split(`url(${u})`).join(`url(${f[i]})`)});
  return {css:`<style>${css}</style>`,entete,rosace};
}
const parLiens=()=>({css:`<link rel="stylesheet" href="${adresse('export.css')}">`,entete:adresse(MARQUE.entete),rosace:adresse(MARQUE.rosace)});

const N=()=>globalThis.NOUR_LANGUES;
const jourDe=t=>{ const d=new Date(t); return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-'); };
// Une réponse affichée en traduction le dit, et nomme la langue de l'original
const noteDe=(L,lang,origine)=>origine&&L.repTraduite?N().dire(lang,L.repTraduite,{l:L.langues[origine]}):'';

// Aperçu : la page à imprimer ou à enregistrer, ouverte quand le serveur de PDF ne répond pas
async function nourExport({question,reponse,origine,date,lang,textes,L,toast}){
  const w=window.open('','_blank');                          // tout de suite, sinon le navigateur bloque la fenêtre
  if(w) w.document.write('<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>Nour Islamia</title><body style="background:#FCFBF9">');
  const [T,r,g]=await Promise.all([textes(),reponse,import('./coran-garde.js').catch(()=>null)]); if(g) question=g.sansCopie(question||'');
  const hist=[{role:'user',content:question},{role:'assistant',content:r}];
  const base={hist,L:T,lang,note:noteDe(T,lang,origine),iso:jourDe(date),date:N().date(lang,new Date(date))};
  const res=await Promise.race([embarquer(lang,question+r+JSON.stringify(T)),new Promise((_,ko)=>setTimeout(ko,6000))]).catch(parLiens);
  const doc=nourDocument({...base,...res});
  if(w){
    if(w.closed) return;
    w.document.open();w.document.write(doc);w.document.close();
    return toast(L.pdfPrep);
  }
  // Fenêtre bloquée : on télécharge le document
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([doc],{type:'text/html'}));
  a.download='Nour_Islamia.html';a.click();
  toast(L.exported);
}

// Bouton « PDF » d'une réponse : le serveur fabrique le fichier, le navigateur l'enregistre.
// lang : langue de la réponse affichée ; L : textes de l'interface (messages) ; textes : ceux de la réponse (document)
// En cas de panne, le toucher suivant ouvre le document, à enregistrer depuis la fenêtre d'impression.
async function nourPdf(o){
  const {btn,lang,question,reponse,origine='',date=Date.now(),L,toast,entetes}=o;
  if(btn.disabled) return;
  if(btn.dataset.secours){ delete btn.dataset.secours; return nourExport({...o,origine,date}); }
  btn.disabled=true;btn.classList.add('charge');btn.setAttribute('aria-busy','true');toast(L.pdfPrep);
  let message=L.pdfPanne;
  try{
    const r=await fetch('/api/pdf',{method:'POST',headers:await entetes(),signal:AbortSignal.timeout?AbortSignal.timeout(60000):undefined,
      body:JSON.stringify({lang,question,reponse:await reponse,origine,jour:jourDe(date)})});
    if(!r.ok||!/^application\/pdf/.test(r.headers.get('content-type')||'')){
      const e=await r.json().catch(()=>({}));
      if(r.status===401||r.status===429){message='';toast((e.error&&e.error.message)||L.pdfPanne);return}
      throw new Error('HTTP '+r.status);
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([await r.blob()],{type:'application/pdf'}));
    a.download=titreDoc(question)+'.pdf';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    toast(L.pdfPret);
  }catch(e){
    btn.dataset.secours='1';
    if(message) toast(message);
  }finally{btn.disabled=false;btn.classList.remove('charge');btn.removeAttribute('aria-busy')}
}
Object.assign(globalThis,{nourExport,nourDocument,nourPdf,nourPolices:polices,nourParle:parle,nourNote:noteDe});
})();
