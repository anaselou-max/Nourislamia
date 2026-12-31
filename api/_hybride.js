// api/_hybride.js — Plusieurs façons de chercher dans les livres, fondues en une seule liste. Chacune s'allume ou s'éteint. Éteint partout : relié à rien.
// Aucun modèle ni service n'est appelé d'ici. La recherche par le sens et le reclasseur sont fournis de l'extérieur ; absents ou en panne, le reste continue.
import * as A from './_arabe.js';
import * as C from './_corpus.js';

export const COMPOSANTS = { exacte: 'la suite de mots, telle quelle', lexicale: 'les mots, BM25 actuel sans seuil', morphologique: 'les racines arabes (ISRI)', dictionnaire: 'les mots ajoutés par le dictionnaire', semantique: 'le sens (modèle fourni de l’extérieur)', graphe: 'les passages liés à la notion dans le graphe', ouvrage: 'un nombre limité de passages par livre', classement: 'un reclasseur fourni de l’extérieur' };
// Réglages issus du jeu de développement ; mesures dans docs/qualite/v4.5/recherche.json
export const ACTIFS = { exacte: false, lexicale: true, morphologique: true, dictionnaire: true, semantique: false, graphe: false, ouvrage: false, classement: false };

// ── RACINES ── d'après ISRIStemmer (NLTK, licence Apache-2.0 ; algorithme de Taghva, Elkhoury et Coombs, 2005), réécrit en JavaScript. Une racine de machine : elle sert à chercher, jamais à expliquer un mot.
const P3 = ['كال', 'بال', 'ولل', 'وال'], P2 = ['ال', 'لل'], P1 = [...'لبفسويتنا'], S3 = ['تمل', 'همل', 'تان', 'تين', 'كمل'], S2 = ['ون', 'ات', 'ان', 'ين', 'تن', 'كم', 'هن', 'نا', 'يا', 'ها', 'تم', 'كن', 'ني', 'وا', 'ما', 'هم'], S1 = [...'ةهيكتان'];
const ARRET = new Set('يكون وليس وكان كذلك التي وبين عليها مساء الذي وكانت ولكن والتي تكون اليوم اللذين عليه كانت لذلك أمام هناك منها مازال لازال لايزال مايزال اصبح أصبح أمسى امسى أضحى اضحى مابرح مافتئ ماانفك لاسيما ولايزال الحالي اليها الذين فانه والذي وهذا لهذا فكان ستكون اليه يمكن بهذا الذى'.split(' '));
const dans = (s, c) => c !== undefined && s.includes(c), coupeFin = (w, l) => { const s = l.find(x => w.endsWith(x)); return s ? w.slice(0, -s.length) : w; }, coupeDebut = (w, l) => { const s = l.find(x => w.startsWith(x)); return s ? w.slice(s.length) : w; };
const court = w => { const n = w.length, x = coupeFin(w, S1); return x.length === n ? coupeDebut(x, P1) : x; };
const w4 = w => w[0] === 'م' ? w.slice(1) : w[1] === 'ا' ? w[0] + w.slice(2) : dans('اوي', w[2]) ? w.slice(0, 2) + w[3] : w[3] === 'ة' ? w.slice(0, 3) : court(w);
function w53(w) {
  const [a, b, c, d, e] = w; if (dans('ات', c) && a === 'ا') return b + d + e; if (dans('ايو', d) && a === 'م') return b + c + e; if (dans('اتم', a) && e === 'ة') return b + c + d; if (dans('ميت', a) && c === 'ت') return b + d + e; if (dans('مت', a) && c === 'ا') return b + d + e; if (dans('او', c) && e === 'ة') return a + b + d; if (dans('ام', a) && b === 'ن') return c + d + e;
  if (d === 'ا' && a === 'ا') return b + c + e; if (e === 'ن' && d === 'ا') return a + b + c; if (d === 'ي' && a === 'ت') return b + c + e; if (d === 'و' && b === 'ا') return a + c + e; if (c === 'ا' && b === 'و') return a + d + e; if (d === 'ئ' && c === 'ا') return a + b + e; if (e === 'ة' && b === 'ا') return a + c + d; if (e === 'ي' && c === 'ا') return a + b + d; return court(w);
}
const w54 = w => dans('اتم', w[0]) ? w.slice(1) : w[4] === 'ة' ? w.slice(0, 4) : w[2] === 'ا' ? w.slice(0, 2) + w.slice(3) : w, fin5 = w => w.length === 4 ? w4(w) : w.length === 5 ? w54(w) : w;
const w6 = w => /^(?:است|مست)/.test(w) ? w.slice(3) : w[0] === 'م' && w[3] === 'ا' && w[5] === 'ة' ? w[1] + w[2] + w[4] : w[0] === 'ا' && w[2] === 'ت' && w[4] === 'ا' ? w[1] + w[3] + w[5] : w[0] === 'ا' && w[3] === 'و' && w[2] === w[4] ? w[1] + w.slice(4) : w[0] === 'ت' && w[2] === 'ا' && w[4] === 'ي' ? w[1] + w[3] + w[5] : court(w);
const fin6 = w => w.length === 5 ? fin5(w53(w)) : w.length === 6 ? (w[0] === 'ا' && w[4] === 'ا' ? w.slice(1, 4) + w[5] : w.startsWith('مت') ? w.slice(2) : w) : w;
export function racine(m) {
  let w = m.replace(/[\u064b-\u0652]/g, ''); if (ARRET.has(w)) return w; let p = w.length >= 6 ? coupeDebut(w, P3) : w; if (p === w && w.length >= 5) p = coupeDebut(w, P2); w = p; let s = w.length >= 6 ? coupeFin(w, S3) : w; if (s === w && w.length >= 5) s = coupeFin(w, S2); w = s;
  if (w.length >= 4 && w.startsWith('وو')) w = w.slice(1); w = w.replace(/^[آأإ]/, 'ا'); if (w.length === 4) return w4(w); if (w.length === 5) return fin5(w53(w)); if (w.length === 6) return fin6(w6(w)); if (w.length === 7) { w = coupeFin(w, S1); if (w.length === 7) w = coupeDebut(w, P1); if (w.length === 6) w = fin6(w6(w)); } return w;
}
// ── INDEX DES RACINES ── fait en mémoire à la première recherche, pour les livres demandés
const uniques = l => [...new Set(l)], prets = new Map();
const indexer = livres => { const c = livres.join('|'); if (!prets.has(c)) prets.set(c, (async () => { const docs = [], P = new Map(); for (const id of livres) for (const u of (await C.livre(id)).U) docs.push({ cle: `${id}/${u.ref}`, m: A.mots(u.titre + ' ' + u.t).map(racine) }); const lg = docs.map(d => d.m.length), moyenne = lg.reduce((a, b) => a + b, 0) / Math.max(1, lg.length); docs.forEach((d, i) => { const n = new Map(); for (const x of d.m) n.set(x, (n.get(x) || 0) + 1); for (const [x, v] of n) (P.get(x) || P.set(x, []).get(x)).push([i, v]); d.m = null; }); return { docs, P, lg, moyenne }; })().catch(e => { prets.delete(c); throw e; })); return prets.get(c); };
async function parRacines(q, livres, n) { const { docs, P, lg, moyenne } = await indexer(livres), N = new Map(); for (const x of uniques(A.mots(q).map(racine))) { const l = P.get(x); if (!l) continue; const idf = Math.log(1 + (docs.length - l.length + .5) / (l.length + .5)); for (const [i, c] of l) N.set(i, (N.get(i) || 0) + idf * c * 2.2 / (c + 1.2 * (.6 + .4 * lg[i] / moyenne))); } return uniques([...N].sort((a, b) => b[1] - a[1]).map(([i]) => docs[i].cle)).slice(0, n); }

// demandes : les recherches en arabe (celles du lecteur ou de l'IA). dico : celles que le dictionnaire ajoute. sens(question et demandes) et classer(question, passages) rendent des repères.
export async function chercherHybride(demandes, { livres, dico = [], actifs = {}, sens = null, classer = null, graphe = null, question = '', max = 10, parLivre = 4, poids = {}, profondeur = 40 } = {}) {
  const on = { ...ACTIFS, ...actifs }, Q = uniques(demandes.map(q => q.trim()).filter(Boolean)).slice(0, 24), D = on.dictionnaire ? uniques(dico.map(q => q.trim()).filter(q => q && !Q.includes(q))).slice(0, 12) : [], T = new Map(), absents = []; const S = uniques([question.trim(), ...Q].filter(Boolean)); if (!Q.length && !D.length && !(S.length && (on.semantique || on.graphe))) return { pris: [], absents };
  const verser = (liste, nom) => liste.forEach((cle, i) => { const v = T.get(cle) || T.set(cle, { cle, livre: cle.split('/')[0], note: 0, par: [] }).get(cle); v.note += (poids[nom] ?? 1) / (60 + i); if (!v.par.includes(nom)) v.par.push(nom); }), connus = new Set(); for (const id of livres) for (const u of (await C.livre(id)).U) connus.add(`${id}/${u.ref}`);
  for (const q of [...Q, ...D]) { const nom = D.includes(q) ? 'dictionnaire' : null;
    if (on.lexicale) verser(uniques((await C.chercher([q], { livres, max: profondeur, parLivre: profondeur, seuil: 0, synonymes: false })).pris.map(x => `${x.livre}/${x.u.ref}`)), nom || 'lexicale');
    if (on.morphologique) verser(await parRacines(q, livres, profondeur), nom || 'morphologique');
    if (on.exacte) { const l = []; for (const id of livres) for (const u of (await C.livre(id)).U) if (A.contient(u.t, q)) l.push(`${id}/${u.ref}`); verser(uniques(l).slice(0, profondeur), 'exacte'); } }
  for (const [nom, f, x] of [['semantique', sens, S], ['graphe', graphe, S]]) if (on[nom]) { try { if (!f) throw new Error('non fourni'); verser(uniques(await f(x)).filter(k => connus.has(k)).slice(0, profondeur), nom); } catch (e) { absents.push(nom); } }
  let l = [...T.values()].sort((a, b) => b.note - a.note); if (on.ouvrage) { const n = {}; l = l.filter(x => (n[x.livre] = (n[x.livre] || 0) + 1) <= parLivre); } l = l.slice(0, max);
  if (on.classement) { try { if (!classer) throw new Error('non fourni'); const o = await classer(question, l), r = new Map(o.map((k, i) => [k, i])); l = l.map((x, i) => [x, r.get(x.cle) ?? 1e3 + i]).sort((a, b) => a[1] - b[1]).map(x => x[0]); } catch (e) { absents.push('classement'); } }
  return { pris: l, absents };
}
