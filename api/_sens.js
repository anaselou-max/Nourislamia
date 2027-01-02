// api/_sens.js — CORAN 04H, version hybride (éteinte par défaut). Une ligne a été retirée : que devient ce qui en dépendait ?
// Sans IA. Lien sûr (la ligne suivante commence par « donc », la ligne retirée commençait par « sauf ») : la ligne part aussi. Lien possible : elle reste, avec un avertissement. Sans lien : elle ne change pas.
// Une liste de mots ne comprend pas une langue : ces règles servent à douter, jamais à affirmer qu'un sens est juste.
import { M, O } from './_mots.js';
const HAN = l => /^zh/.test(l), L = '[\\p{L}\\p{M}]', Z = new Map(), faire = (k, f) => { if (!Z.has(k)) Z.set(k, f()); return Z.get(k); };
export const net = t => t.normalize('NFC').replace(/[\u064b-\u065f\u0670\u0640\u2066-\u2069\u200b-\u200f]/g, '').replace(/['‘`]/g, '’').toLowerCase().replace(/i̇/g, 'i').replace(/\*\*|[_`]/g, '');
const nu = t => net(t).replace(/^\s*\|\s*(?:[\d٠-٩]+\s*\|)?/, '').replace(/^[\s>]*(?:(?:[-*•–]|[\d٠-٩]+[.)])\s+)*/, '').replace(/^[«"“„¿¡\s]+/, '').trim();
const debut = (l, k) => faire('d' + l + k, () => new RegExp(`^(?:${M[l][k].split('|').map(x => x.replace(/ $/, '') + (HAN(l) || / $/.test(x) && false ? '' : `(?!${L})`)).join('|')})`, 'u'));
const dedans = (l, k) => faire('o' + l + k, () => new RegExp(HAN(l) ? `(?:${O[l][k]})` : `(?<!${L})(?:${O[l][k]})(?!${L})`, 'u'));
const suite = l => faire('s' + l, () => { const x = M[l].s.split('|').map(y => y.trim()); return new RegExp(HAN(l) ? `(?:${x.filter(y => y.length > 1).join('|')})` : `(?<!${L})(?:${x.filter(y => y.length > 2 && !/^(?:de même|de plus|en outre|así|assim|così|zo|so|to|yani|يعني|ومنه|أي)$/.test(y)).join('|')})(?!${L})`, 'u'); });
export const titre = t => /^\s*#{1,6}\s/.test(t) || /^\s*\*\*[^*]+\*\*\s*:?\s*$/.test(t), vide = t => !t.trim() || /^\s*\|[\s:|-]+\|?\s*$/.test(t) || /^\s*[-*_]{3,}\s*$/.test(t);
const COURTS = new Set('cette cela celui celle leurs notre votre nous vous elle elles dans avec pour sans sous mais plus tout tous toute toutes etre sont etait avoir faire fait peut doit chaque autre autres comme entre aussi that this these those with from have been will shall must they their them there which what when your about into also each other para como este esta esto pero todo toda desde sobre cuando puede debe'.split(' '));
function cles(t, l) { const s = net(t).replace(/\[\[[^\]]*\]\]/g, ' '); if (HAN(l)) { const h = [...s.replace(/[^\p{Script=Han}]/gu, '')]; return new Set(h.slice(1).map((c, i) => h[i] + c)); } return new Set((s.match(/[\p{L}\p{M}]+/gu) || []).filter(w => [...w].length > 3 && !COURTS.has(w)).map(w => [...(l === 'ar' ? w.replace(/^(?:وال|بال|فال|لل|ال|و|ف)(?=.{3})/u, '') : w)].slice(0, l === 'ar' ? 4 : 5).join(''))); }
/** lignes : le texte d'origine, ligne par ligne ; retirees : numéros des lignes retirées ; prose(i) : la ligne i sans sa citation arabe. Rend { suspendre: Map(ligne → ligne cause), avertir: Map } */
export function suites(lignes, retirees, lang = 'fr', prose = i => lignes[i]) {
  const l = M[lang] ? lang : 'en', T = lignes.map((t, i) => nu(retirees.has(i) ? prose(i) : t)), C = lignes.map((t, i) => i).filter(i => !vide(lignes[i]) && !titre(lignes[i]) && !(/^\s*\|/.test(lignes[i]) && /^\s*\|[\s:|-]+\|?\s*$/.test(lignes[i + 1] || ''))), rang = new Map(C.map((i, k) => [i, k])), K = T.map(t => cles(t, l));
  const freq = new Map(); for (const i of C) for (const w of K[i]) freq.set(w, (freq.get(w) || 0) + 1);
  const commun = (i, j) => [...K[i]].filter(w => K[j].has(w) && freq.get(w) < Math.max(4, C.length * .6)).length;
  const officielle = i => /\[\[\s*\d/.test(lignes[i]), S = new Map(), A = new Map(), hors = i => retirees.has(i) || S.has(i), lie = i => debut(l, 's').test(T[i]) || suite(l).test(T[i].slice(0, 90)), renvoie = i => debut(l, 'a').test(T[i]) || debut(l, 'p').test(T[i]), limite = i => debut(l, 'l').test(T[i]), borne = i => limite(i) || ['c', 'e', 'r', 'n', 'x', 'q'].some(k => dedans(l, k).test(T[i]));
  const voisin = (i, d) => C[rang.get(i) + d];
  let file = [...retirees].filter(i => rang.has(i)); const faits = new Set();
  while (file.length) {
    const r = file.shift(); if (faits.has(r)) continue; faits.add(r); const directe = retirees.has(r), av = voisin(r, -1), ap = voisin(r, 1), partir = i => { if (!hors(i)) { S.set(i, r); A.delete(i); file.push(i); } }, avertir = i => { if (i !== undefined && !hors(i) && !A.has(i) && !officielle(i)) A.set(i, r); };
    // Ce qui suit : « donc », « dans ce cas », « cet avis »
    for (let k = rang.get(r) + 1; k < C.length; k++) { const i = C[k]; if (hors(i)) continue; const colle = C.slice(rang.get(r) + 1, k).every(hors); if (colle && (lie(i) || renvoie(i) || limite(i))) { if (l === 'ar' && !lie(i)) avertir(i); else partir(i); }      // en arabe, « وقيل » ou « بل » ouvre aussi bien une autre phrase
      else if (lie(i) || renvoie(i)) { const p = voisin(i, -1), ici = commun(i, r), la = Math.max(0, ...C.slice(0, k).filter(x => x !== r && !hors(x)).map(x => commun(i, x))); if (ici > la) partir(i); else if (!(commun(i, p) > ici)) avertir(i); } }
    // Ce qui précède : la ligne retirée était une exception, une condition, un démenti
    const parents = C.filter(i => i !== r && !hors(i) && !officielle(i) && commun(i, r) > 0); if (directe && av !== undefined && parents.includes(av) && limite(r)) partir(av); parents.forEach(avertir);
    if (!directe) continue; const plein = K[r].size > 1;
    if (plein && borne(r)) { avertir(av); avertir(ap); }
    // Une limite sans règle reconnue : on ne sait pas ce qu'elle bornait ; rien de ce qui reste n'est garanti
    if (plein && !parents.length && borne(r) && !(av !== undefined && hors(av) && !retirees.has(av))) C.forEach(avertir); else if (!plein) avertir(ap);
  }
  return { suspendre: S, avertir: A };
}

/** Une réponse en éléments : { nature, texte, coran, hadiths, passages } par ligne. Une aide au tri, tirée de listes de mots : « explication » veut dire « rien de reconnu », pas « sans condition ». */
export function elements(texte, lang = 'fr') {
  const l = M[lang] ? lang : 'en', reperes = (t, r) => [...t.matchAll(r)].map(m => m[1].trim());
  return String(texte).split('\n').filter(t => !vide(t)).map(t => {
    const T = nu(t), coran = reperes(t, /\[\[\s*(\d{1,3}:[^\]]+)\]\]/g), hadiths = reperes(t, /\[\[h:([^\]]+)\]\]/g), passages = reperes(t, /\[\[p:([^\]]+)\]\]/g), d = k => dedans(l, k).test(T);
    const nature = titre(t) ? 'titre' : d('e') || debut(l, 'l').test(T) ? 'exception' : d('c') ? 'condition' : d('r') ? 'restriction' : debut(l, 's').test(T) || debut(l, 'r').test(T) ? 'conclusion' : d('q') ? 'divergence ou incertitude' : d('n') || d('x') ? 'negation' : coran.length ? 'coran' : hadiths.length ? 'hadith' : passages.length ? 'commentaire' : 'explication';
    return { nature, texte: t, coran, hadiths, passages };
  });
}
