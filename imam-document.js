// imam-document.js — Le prêche : sa structure, sa durée et son document (PDF et aperçu). Lu par la page (imam.js) et par le serveur (api/).
// Un prêche garde des textes libres et des repères (verset, hadith, invocation). Les textes sacrés ne sont jamais écrits par l'IA ni par la page :
// ils viennent toujours des fichiers contrôlés (assets/coran/, assets/imam/).
import { reserve, statut } from './attributions-hadith.js';
const N = () => globalThis.NOUR_LANGUES;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Les parties écrites pour ce prêche ; le reste est fixe et authentique
export const PARTIES = [['taqwa', 'intro', 'preuves', 'lecons'], ['rappel', 'conseils', 'dua', 'conclusion']];
export const TOUTES = PARTIES.flat();
// Ce qui entoure toujours ces parties : d = formule ou invocation de assets/imam/formules.json, v = verset
const FIXES = {
  debut1: [['d', 'louange'], ['d', 'salut'], ['d', 'taqwa'], ['v', '3:102'], ['d', 'parole']],
  fin1: [['d', 'pardon']],
  debut2: [['d', 'louange'], ['d', 'salut'], ['d', 'taqwa'], ['v', '59:18']],
  fin2: [['v', '14:40'], ['v', '14:41']]      // l'invocation d'Ibrahim : deux versets qui se suivent, invocations du premier au dernier mot ; le second demande pardon pour les croyants
};
export const manquantes = (p, refs) => [...VERSETS_FIXES.map(ref => ({ k: 'v', ref })), ...citations(p).filter(b => b.k !== 'd')].filter(b => !refs?.[cle(b)]);
export const VERSETS_FIXES = Object.values(FIXES).flat().filter(x => x[0] === 'v').map(x => x[1]);
export const INVOCATIONS = ['guidee', 'religion', 'ame', 'aide', 'misericorde'];
export const RYTHMES = { pose: .85, normal: 1, vif: 1.15 };

export const REF_VERSET = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/, REF_HADITH = /^(bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah):\d{1,4}[a-z]{0,2}$/;
// Une ligne écrite par l'IA → un bloc ; null si la ligne ne porte rien
export function lireLigne(x) {
  x = x.trim(); const m = /^\[\[\s*(?:(h|d)\s*:\s*)?([\w:-]+)\s*\]\]$/.exec(x);
  if (!m) return x ? { k: 'texte', x } : null;
  if (m[1] === 'd') return { k: 'd', ref: m[2] };
  return m[1] === 'h' || REF_HADITH.test(m[2]) ? { k: 'h', ref: m[2], sens: '' } : { k: 'v', ref: m[2] };
}
export const cle = b => b.k + '|' + b.ref;
export const citations = p => { const vu = new Set(); return TOUTES.flatMap(s => p.corps[s] || []).filter(b => b.k !== 'texte' && !vu.has(cle(b)) && vu.add(cle(b))); };

// Tout le prêche dans l'ordre où il se dit. refs : ce que le serveur a trouvé pour chaque repère ; F : formules.json
export function derouler(p, refs, F) {
  const fixe = l => l.map(([k, ref]) => ({ k, ref, fixe: true }));
  const bloc = b => ({ ...b, ...(b.k === 'd' ? { f: F.formules[b.ref] } : b.k === 'texte' ? {} : { r: refs[cle(b)] }) });
  const partie = s => ({ id: s, blocs: (p.corps[s] || []).map(bloc) });
  return [
    [{ id: 'ouverture', blocs: fixe(FIXES.debut1).map(bloc) }, ...PARTIES[0].map(partie), { id: 'pardon', blocs: fixe(FIXES.fin1).map(bloc) }],
    [{ id: 'ouverture2', blocs: fixe(FIXES.debut2).map(bloc) }, ...['rappel', 'conseils', 'dua'].map(partie), { id: 'invocations', blocs: fixe(FIXES.fin2).map(bloc) }, partie('conclusion')]
  ].map(k => k.filter(x => x.blocs.length));
}

// ── DURÉE ── mots dits par minute au minbar, d'une voix posée ; en chinois, caractères. Ce sont des estimations : le rythme se règle.
const DEBIT = { fr: 118, en: 118, ar: 95, es: 122, pt: 120, id: 98, ur: 118, bn: 100, ms: 98, ha: 118, hi: 118, tr: 92, fa: 105, sw: 92, 'zh-Hans': 190, 'zh-Hant': 190, ru: 92, de: 102, nl: 112, it: 114 };
const CORAN = 62, ARABE = 85, SOUFFLE = 1.6, ASSISE = 20;
export const mots = (s, l) => (l.startsWith('zh') ? (s.match(/\p{Script=Han}/gu) || []).length : (s.match(/[\p{L}\p{M}\p{N}'’]+/gu) || []).length);
export const debit = (l, rythme) => DEBIT[l] * (RYTHMES[rythme] || 1);
const secondes = (b, l, r, u) => {
  const dit = (t, v) => mots(t, v === 'zh' ? 'zh' : 'x') / (v * r) * 60;
  if (b.k === 'texte') return mots(b.x, l) / debit(l, 1) / r * 60 + SOUFFLE;
  if (b.k === 'v') return b.r ? b.r.versets.reduce((n, v) => n + dit(v.ar, CORAN) + (l === 'ar' ? 0 : mots(v.sens, b.r.langue) / debit(b.r.langue, 1) / r * 60), 0) + SOUFFLE * 2 : 0;
  if (b.k === 'h') return b.r ? dit(b.r.t, ARABE) + (l === 'ar' ? 0 : mots(b.sens || '', l) / debit(l, 1) / r * 60) + SOUFFLE * 2 : 0;
  return b.f ? dit(b.f.t, ARABE) + (l === 'ar' || b.fixe ? 0 : mots(u?.formules?.[b.ref] || '', l) / debit(l, 1) / r * 60) + SOUFFLE : 0;
};
// En secondes : { parties: { intro: 80, … }, khutba: [n, n], assise, total }
export function duree(p, refs, F, u) {
  const r = RYTHMES[p.rythme] || 1, parties = {}, khutba = derouler(p, refs, F).map(k => k.reduce((n, x) => { const s = x.blocs.reduce((m, b) => m + secondes(b, p.lang, r, u), 0); parties[x.id] = Math.round(s); return n + s; }, 0));
  return { parties, khutba: khutba.map(Math.round), assise: ASSISE, total: Math.round(khutba[0] + khutba[1] + ASSISE) };
}
export const minutes = s => Math.max(1, Math.round(s / 60));

// ── DATES ── calendrier d'Oumm al-Qura ; l'observation de la lune peut décaler d'un jour
const vers = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const jourDe = iso => new Date(iso + 'T12:00:00Z');
export function hegire(iso) { const o = Object.fromEntries(vers.formatToParts(jourDe(iso)).map(x => [x.type, parseInt(x.value, 10)])); return { j: o.day, m: o.month, a: o.year }; }
export function dates(iso, l, u) {
  const d = jourDe(iso), h = hegire(iso), n = N(), local = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12);
  return { gregorien: n.date(l, local), hegire: n.dire(l, u.dateHegire, { j: h.j, m: u.mois['m' + h.m], a: n.chiffres(l, h.a) }) };
}

// ── CE QUI ACCOMPAGNE UNE CITATION ──
// Bukhari et Muslim n'ont pas de jugement ajouté ; ailleurs, seul celui d'al-Albani est écrit, avec sa réserve si notre base l'a perdue
export const degre = (h, u) => {
  if (/^(?:bukhari|muslim):/.test(h.i || '') || !h.i) return u.degres.Sahih; const s = statut(h.i, 'Al-Albani'), a = (s === 'A' || s === 'B') && h.g.find(x => x[0] === 'Al-Albani'); if (!a) return u.degreInconnu;
  const notes = [s === 'B' && u.probable, reserve(h.i) && u.reserve].filter(Boolean); return n(u.jugePar, { d: u.degres[a[1].replace(/ /g, '')] || a[1], s: u.albani }) + (notes.length ? ` (${notes.join(' ; ')})` : '');
};
const n = (t, v) => N().dire('fr', t, v);
const enArabe = l => ['ar', 'ur', 'fa'].includes(l);
export const rapporteur = (h, l) => (enArabe(l) ? h.r[0] || h.r[1] : h.r[1] || h.r[0]) || '';
export const numeroHadith = ref => ref.split(':')[1].replace(/(\d)([a-z]+)$/, '$1$2');
export function lieu(b, l, u) {
  const L = N(), v = L.virgule(l);
  if (b.k === 'v') return b.r ? `${n(u.lieuVerset, { s: b.r.nom, r: '\u2066' + L.chiffres(l, b.ref) + '\u2069' })}${l === 'ar' ? '' : ' · ' + b.r.auteur}` : b.ref;
  const ref = b.k === 'd' ? b.f.i : b.ref, livre = ref.split(':')[0];
  return n(u.lieuHadith, { l: u.livres[livre], n: '\u2066' + L.chiffres(l, numeroHadith(ref)) + '\u2069' }) + (b.k === 'h' && b.r && rapporteur(b.r, l) ? ' · ' + n(u.dapres, { r: rapporteur(b.r, l) }) : '') + (b.r || b.f ? ' · ' + degre(b.r || b.f, u) : '');
}
export const arabeVerset = r => `﴿${r.versets.map(v => v.ar + ' ' + v.num).join(' ')}﴾`;
export const sensVerset = (r, l) => r.versets.map(v => (r.versets.length > 1 ? `(${N().chiffres(l, v.n)}) ` : '') + v.sens).join(' ');

// ── DOCUMENT ── une feuille à lire debout : corps de 14 points, arabe de 20 points, chaque citation d'un seul tenant
const FEUILLE = `
@page{size:A4;margin:14mm 17mm 16mm;background:#FFFEFC;@bottom-center{content:counter(page) ' / ' counter(pages);font:9pt 'Readex Latin',sans-serif;color:#6B7672}}
html{background:#FFFEFC;font-size:14pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{color:#161D1C;font:400 1rem/1.55 var(--read);orphans:3;widows:3}
.pr{max-width:46rem;margin:0 auto}
.pr-tete{display:flex;align-items:center;justify-content:space-between;gap:8mm;padding-bottom:4mm;border-bottom:.35mm solid #B08D45}
.pr-tete img{display:block;height:11mm;width:auto}
.pr-tete p{font:400 .66rem/1.5 var(--ui);color:#4B5A56;text-align:end}
.pr-titre{padding:7mm 0 5mm;text-align:center}
.pr-titre small{display:block;font:400 .74rem/1.5 var(--ui);color:#7A5E24;margin-bottom:2mm}
.pr-titre h1{font:600 1.95rem/1.28 var(--kufi);word-spacing:var(--mots);text-wrap:balance}
.pr-titre p{margin-top:3.5mm;font:400 .78rem/1.6 var(--ui);color:#4B5A56}
.pr-avis{margin:0 0 6mm;padding:3mm 5mm;border:.35mm solid #A32A1E;border-radius:2mm;font:600 .74rem/1.5 var(--ui);color:#A32A1E;text-align:center}
.pr h2{display:flex;align-items:center;gap:5mm;margin:0 0 4mm;font:600 1.3rem/1.35 var(--kufi);word-spacing:var(--mots);color:#264F47;break-after:avoid}
.pr h2::after{content:'';flex:1;height:.35mm;background:#B08D45}
.pr h2 span{font:400 .7rem/1.4 var(--ui);color:#4B5A56}
.pr h3{margin:5mm 0 1.5mm;font:600 .82rem/1.4 var(--ui);color:#7A5E24;break-after:avoid}
.pr-k2{break-before:page}
.pr p.t{margin-top:1.4mm;padding-top:1.4mm;text-align:start}
.pr p.an{break-after:avoid}
.pr h3+p.t{margin-top:0;padding-top:0}
.pr-c{margin:1.6mm 0 3.2mm;padding:1.6mm 0 0;padding-inline-start:4.5mm;border-inline-start:.7mm solid #B08D45;break-inside:avoid}
.pr-c.long{break-inside:auto}
.pr-c .ar{font:400 1.42rem/1.78 var(--naskh);text-align:right;color:#0A0A0A}
.pr-c.v .ar{font:400 1.5rem/1.95 var(--mushaf)}
.pr-c .s{margin-top:1mm}
.pr-c .s.petit{font-size:.82rem;color:#33403D}
.pr-c .l{margin-top:.8mm;font:400 .66rem/1.5 var(--ui);color:#4B5A56}
.pr-c.d{border-inline-start-color:#32665C}
.pr-pause{margin:6mm 0 0;padding:3mm 6mm;border-radius:2.5mm;background:#EEF1EC;font:600 .84rem/1.5 var(--ui);color:#264F47;text-align:center;break-inside:avoid}
.pr-refs{margin-top:7mm;font-size:.72rem}
.pr-refs ol{list-style:none;padding:0}
.pr-refs li{padding:1.1mm 0;border-bottom:.2mm solid #D9D3C4;break-inside:avoid;line-height:1.45}
.pr-refs b{font-weight:600}
.pr-refs .ch{margin-top:.8mm;font:400 .98rem/1.6 var(--naskh);text-align:right;color:#33403D}
.pr-fin{display:flex;align-items:center;gap:4mm;margin-top:5mm;break-inside:avoid;font-size:.72rem;line-height:1.6;color:#33403D}
.pr-fin img{flex:none;display:block;width:9mm;height:9mm}
.pr-refs li:last-child{break-after:avoid}
.pr:is(:lang(ar),:lang(fa)) p.t{font-size:1.24rem;line-height:1.8}
.pr:lang(ur){line-height:2.15}
.pr:lang(ur) p.t{font-size:1.12rem}
@media screen{html{font-size:17px}.pr{padding:24px 20px 48px}}`;

export function documentPreche({ p, refs, F, u, lang = p.lang, css = '', entete = '', rosace = '', imprimer = false }) {
  const L = N(), rtl = L.rtl(lang), D = duree(p, refs, F, u), K = derouler(p, refs, F).map(k => k.map(x => ({ ...x, blocs: x.blocs.filter(b => b.k === 'texte' || b.f || b.r) })).filter(x => x.blocs.length)), j = dates(p.date, lang, u), min = s => L.pluriel(lang, u.minutes, minutes(s));
  const arabe = (t, c = '') => `<p class="ar" lang="ar" dir="rtl">${esc(t)}</p>${c}`;
  const bloc = b => {
    if (b.k === 'texte') return `<p class="t${/[:：]\s*$/.test(b.x) ? ' an' : ''}">${esc(b.x)}</p>`;
    if (b.k === 'v') { const s = sensVerset(b.r, b.r.langue), ar = arabeVerset(b.r); return `<div class="pr-c v${ar.length + s.length > 1500 ? ' long' : ''}">${arabe(ar)}${lang === 'ar' ? '' : `<p class="s"${b.r.langue === lang ? '' : ` lang="${b.r.langue}" dir="${L.rtl(b.r.langue) ? 'rtl' : 'ltr'}"`}>${esc(s)}</p>`}<p class="l">${esc(lieu(b, lang, u))}</p></div>`; }
    const t = b.k === 'h' ? b.r.t : b.f.t, s = lang === 'ar' ? '' : b.k === 'h' ? b.sens : u.formules[b.ref];
    return `<div class="pr-c ${b.k}${t.length + (s || '').length > 1500 ? ' long' : ''}">${arabe(b.k === 'h' ? `« ${t} »` : t)}${s ? `<p class="s${b.fixe ? ' petit' : ''}">${esc(s)}</p>` : ''}<p class="l">${esc(lieu(b, lang, u))}</p></div>`;
  };
  const khutba = (k, i) => `<section class="pr-k${i + 1}"><h2>${esc(i ? u.khutba2 : u.khutba1)}<span>${esc(min(D.khutba[i]))}</span></h2>${k.map(x => `<h3>${esc(u.parties[x.id])}</h3>${x.blocs.map(bloc).join('')}`).join('')}${i ? '' : `<p class="pr-pause">${esc(u.pause)}</p>`}</section>`;
  const vu = new Set(), toutes = K.flat().flatMap(x => x.blocs).filter(b => b.k !== 'texte' && !vu.has(cle(b)) && vu.add(cle(b)));
  const reference = b => `<li><b>${esc(lieu(b, lang, u))}</b>${b.k === 'v' ? (lang === 'ar' ? '' : ` · ${esc(n(u.edition, { s: 'QuranEnc.com', v: b.r.version }))}`) : b.k === 'h' ? `<p class="ch" lang="ar" dir="rtl">${esc(b.r.c)}</p>` : ''}</li>`;
  return `<!DOCTYPE html><html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc('Nour Islamia - ' + p.titre)}</title>${css}<style>${FEUILLE}</style></head><body><div class="pr">
<header class="pr-tete"><img src="${entete}" alt="Nour Islamia" width="1326" height="240"><p>${esc(j.gregorien)}<br>${esc(j.hegire)}</p></header>
<div class="pr-titre"><small>${esc(u.precheVendredi)}</small><h1 dir="auto">${esc(p.titre)}</h1><p>${esc(n(u.dureeEstimee, { d: min(D.total) }))}</p></div>
${p.valide ? '' : `<p class="pr-avis">${esc(u.brouillonPdf)}</p>`}
<main>${K.map(khutba).join('')}
<section class="pr-refs"><h2>${esc(u.references)}</h2><ol>${toutes.map(reference).join('')}</ol></section></main>
<footer class="pr-fin"><img src="${rosace}" alt="" width="512" height="512"><p>${esc(u.notePdf)}</p></footer></div>${imprimer ? '<script>onload=()=>document.fonts.ready.then(()=>setTimeout(()=>print(),500))<\/script>' : ''}</body></html>`;
}
// Le même prêche en texte simple, pour le partager
export function texteSimple({ p, refs, F, u, lang = p.lang }) {
  const j = dates(p.date, lang, u), l = [p.titre, `${j.gregorien} · ${j.hegire}`];
  derouler(p, refs, F).forEach((k, i) => {
    l.push('', i ? u.khutba2.toUpperCase() : u.khutba1.toUpperCase());
    for (const x of k) { l.push('', u.parties[x.id]); for (const b of x.blocs) l.push('', b.k === 'texte' ? b.x : [b.k === 'v' ? arabeVerset(b.r) : b.k === 'h' ? `« ${b.r.t} »` : b.f.t, lang === 'ar' ? '' : b.k === 'v' ? sensVerset(b.r, b.r.langue) : b.k === 'h' ? b.sens : u.formules[b.ref], `(${lieu(b, lang, u)})`].filter(Boolean).join('\n')); }
    if (!i) l.push('', `— ${u.pause} —`);
  });
  if (!p.valide) l.splice(2, 0, u.brouillonPdf);
  return l.join('\n').replace(/[\u2066\u2069]/g, '');
}
