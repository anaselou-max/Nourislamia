// api/_suites.js — Phase 4D.4 : un propos se lit en entier. Sans IA. Éteint partout ; NOUR_PREUVES=1 l'allume en version d'essai.
// En 4D.3, la page qui portait la règle manquait entre deux pages transmises (Zad al-Ma'ad 5:1238) : la suivante, « ce qui montre que c'est bien cela », ne voulait plus rien dire seule.
// Rien n'est retiré et rien ne perd sa place : ces pages ont une petite place à part.
import * as C from './_corpus.js';
import * as A from './_arabe.js';
import { identite } from './_references.js';
export const TROUS = 3, PLACE_SUITES = 6000, EGALITE = .03, FERME = .7, DE_PLUS = 3;
const groupes = L => { const l = []; for (const u of L.U) if (l.at(-1)?.ref === u.ref) l.at(-1).U.push(u); else l.push({ ref: u.ref, U: [u] }); return l; };
const liees = (a, b) => a.U[0].chapitre === b.U[0].chapitre;
// Une page qui commence au milieu d'une phrase, ou par un renvoi (« et ce qui montre que c'est… »), ne se comprend pas seule
const RENVOI = /^\s*(?:و?مما يبين|و?يدل على ذلك|و?يويد ذلك|و?يوضح ذلك|والدليل على ذلك|وبهذا|ولهذا|وكذلك|فعلى هذا)(?= )/;
// Les pages qui manquent entre deux pages transmises d'un même chapitre
export async function trous(passages) {
  const r = []; for (const id of new Set([...passages.keys()].map(k => k.split('/')[0]))) { const L = await C.livre(id).catch(() => null); if (!L || L.fiche?.forme === 'transmission') continue; const G = groupes(L), la = i => G[i] && passages.has(`${id}/${G[i].ref}`);
    G.forEach((g, i) => { if (!la(i) && la(i - 1) && la(i + 1) && liees(G[i - 1], g) && liees(g, G[i + 1])) r.push({ livre: id, ref: g.ref, U: g.U, L, renvoi: RENVOI.test(A.pliee(G[i + 1].U[0].t)), entre: [G[i - 1].ref, G[i + 1].ref] }); }); }
  return r.sort((a, b) => b.renvoi - a.renvoi).slice(0, TROUS);
}
// Dans un livre ouvert en privé, trois passages seulement : une suite d'au moins trois mots attendue par le plan, presque à égalité avec le premier, vient avec la page d'avant si elle commence au milieu d'une phrase
export async function presqueEgales(plan, livres, passages) {
  const r = new Map(); for (const id of livres) { const L = await C.livre(id), G = groupes(L), l = []; for (const q of plan.expressions || []) { if (new Set(A.mots(q).map(A.radical)).size < 3) continue; const n = (await C.noter(L, q, { synonymes: false })).sort((a, b) => b.pertinence - a.pertinence), haut = n[0]?.pertinence || 0; if (haut < FERME) continue;
      for (const x of n.slice(0, DE_PLUS)) if (x.pertinence >= haut - EGALITE && !passages.has(`${id}/${x.u.ref}`)) l.push({ q, p: x.pertinence, ref: x.u.ref }); }
    for (const x of l.sort((a, b) => b.p - a.p).filter((x, i) => l.findIndex(y => y.ref === x.ref) === i).slice(0, DE_PLUS)) { if (!(await identite(`${id}/${x.ref}`)).resolue) continue; const i = G.findIndex(g => g.ref === x.ref); let a = i; while (i - a < 2 && a > 0 && G[a - 1].U.at(-1).ouverte && liees(G[a - 1], G[a])) a--;
      for (let j = i; j >= a; j--) r.set(`${id}/${G[j].ref}`, { livre: id, ref: G[j].ref, U: G[j].U, L, q: x.q, suite: i - j }); } }
  return [...r.values()].sort((a, b) => a.suite - b.suite);      // les passages trouvés d'abord, leurs pages d'avant ensuite
}
// Les pages qui se suivent, à lire ensemble
export async function enSuite(passages) {
  const r = []; for (const id of new Set([...passages.keys()].map(k => k.split('/')[0]))) { const L = await C.livre(id).catch(() => null); if (!L || L.fiche?.forme === 'transmission') continue; let l = []; const G = groupes(L); G.forEach((g, i) => { if (passages.has(`${id}/${g.ref}`) && (!l.length || liees(G[i - 1], g))) l.push(`${id}/${g.ref}`); else { if (l.length > 1) r.push(l); l = passages.has(`${id}/${g.ref}`) ? [`${id}/${g.ref}`] : []; } }); if (l.length > 1) r.push(l); }
  return r;
}
