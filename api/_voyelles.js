// api/_voyelles.js — IA 4F.2 : une citation du Coran comparée signe par signe. Trouver un verset sans ses voyelles est utile ; le déclarer exact alors qu'une voyelle change ne l'est pas.
// Référence : notre mushaf de Médine, lecture de Hafs. Une autre voyelle n'est pas « fausse » : une lecture reçue peut la porter. Aucun registre des lectures n'est dans l'app, donc rien n'est jamais déclaré « variante documentée » sans source.
import { lemushaf, places, simple } from './_mushaf.js';
export const STATUTS = { identique: 'identique à l’édition de référence', sans_voyelles: 'correspondance sans vocalisation', partielle: 'correspondance, vocalisation partielle et sans désaccord', typographie: 'identique, à la typographie près', a_verifier: 'différence de vocalisation à vérifier', variante: 'variante de lecture documentée', approximative: 'correspondance approximative', non_confirmee: 'citation non confirmée' };
export const VARIANTES = [];      // { ref, mot, lecture, source } : vide tant qu'une personne compétente n'a pas remis de registre
// Une lettre et ses signes. Les écritures d'un même son sont ramenées à une seule ; les signes d'arrêt, d'allongement et de tajwid ne sont pas des voyelles.
const VOYELLES = { '\u064e': 'a', '\u064f': 'u', '\u0650': 'i', '\u064b': 'A', '\u064c': 'U', '\u064d': 'I', '\u0652': '0', '\u06e1': '0', '\u0651': 'w', '\u0657': 'U', '\u08f0': 'A', '\u08f1': 'U', '\u08f2': 'I', '\u0656': 'I', '\u065e': 'A' };
const HAMZA = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ؤ': 'و', 'ئ': 'ي', 'ى': 'ي', 'ة': 'ه', 'ی': 'ي', 'ک': 'ك' };
export function lettres(mot) { const r = []; for (const c of mot.normalize('NFC')) { if (/[\u0621-\u063a\u0641-\u064a\u0671یک]/.test(c)) r.push({ l: HAMZA[c] || c, v: '', o: c }); else if (VOYELLES[c] && r.length) { const x = r.at(-1); if (!x.v.includes(VOYELLES[c])) x.v = [...x.v + VOYELLES[c]].sort().join(''); } } return r.filter(x => x.l !== 'ء' || x.v); }
const muette = x => /[اوي]/.test(x.l) && !x.v;
// Deux mots de mêmes lettres : les lettres d'allongement écrites d'un seul côté sont sautées, puis chaque voyelle est comparée
export function comparerMot(lu, vrai) {
  if (lu === vrai) return { d: [], dits: 1, tus: 0 };
  const a = lettres(lu), b = lettres(vrai), d = []; let i = 0, j = 0, dits = 0, tus = 0;
  while (i < a.length && j < b.length) {
    if (a[i].l !== b[j].l) { if (b[j].l === 'ء') { j++; continue; } if (a[i].l === 'ء') { i++; continue; } if (muette(a[i])) { i++; continue; } if (muette(b[j])) { j++; continue; } if (a[i].l === 'ء' || (a[i].l === 'ا' && b[j].l !== 'ا')) { i++; continue; } if (b[j].l === 'ء' || b[j].l === 'ا') { j++; continue; } d.push({ type: 'lettre', lu: a[i].o, vrai: b[j].o }); i++; j++; continue; }
    const x = a[i].v, y = b[j].v, nx = x.replace('0', ''), ny = y.replace('0', ''); if (x === y) { if (x) dits++; i++; j++; continue; } if (x) dits++; else if (ny) tus++;
    if (nx && ny && nx !== ny) { const sx = nx.replace('w', ''), sy = ny.replace('w', ''); if (sx !== sy && sx && sy) d.push({ type: 'voyelle', lettre: b[j].o, lu: sx, vrai: sy }); else if (nx.includes('w') && !ny.includes('w')) d.push({ type: 'redoublement', lettre: b[j].o, lu: 'oui', vrai: 'non' }); else if (sx && sy && !nx.includes('w')) d.push({ type: 'signe', lettre: b[j].o, lu: 'sans redoublement', vrai: 'redoublée' }); else tus++; }
    else if (nx && !ny && j > 0 && y.includes('0')) d.push({ type: 'voyelle', lettre: b[j].o, lu: nx, vrai: 'sans voyelle' }); else if (x.includes('0') && ny && !muette(b[j])) d.push({ type: 'voyelle', lettre: b[j].o, lu: 'sans voyelle', vrai: ny });
    i++; j++;
  } return { d, dits, tus };
}
// Les mots cités, posés sur chaque endroit du mushaf où leurs lettres se lisent ; le meilleur endroit est rendu
export async function comparerCitation(phrase) {
  const M = await lemushaf(), P = await places(phrase, 40); if (!P.length) return { statut: 'non_confirmee', differences: [], ref: null };
  const cites = phrase.split(/\s+/).filter(m => simple(m)), lus = []; for (const [a, b] of P) { const vrais = M.mots.slice(a, b + 1).map(m => m.o); if (vrais.length !== cites.length) { lus.push({ ref: M.versets[M.mots[a].v].ref, aligne: false, differences: [], dits: 0, tus: 1 }); continue; } let dits = 0, tus = 0; const differences = []; vrais.forEach((v, k) => { const r = comparerMot(cites[k], v); dits += r.dits; tus += r.tus; for (const x of r.d) differences.push({ mot: k + 1, cite: cites[k], reference: v, ...x }); }); lus.push({ ref: M.versets[M.mots[a].v].ref, aligne: true, tel: vrais.join(' ') === cites.join(' '), differences, dits, tus }); }
  const x = lus.sort((p, q) => q.aligne - p.aligne || p.differences.length - q.differences.length)[0]; if (!x.aligne) return { statut: 'approximative', differences: [], ref: x.ref };
  if (x.differences.length) { const v = VARIANTES.find(v => v.ref === x.ref && x.differences.every(d => simple(d.reference) === simple(v.mot))); return { statut: v ? 'variante' : 'a_verifier', source: v?.source, differences: x.differences, ref: x.ref }; }
  return { statut: x.tel ? 'identique' : !x.dits ? 'sans_voyelles' : x.tus > 0 ? 'partielle' : 'typographie', differences: [], ref: x.ref };
}
export const exacte = s => ['identique', 'typographie'].includes(s);      // les seuls statuts qui permettent d'écrire « à la lettre »
