// intervention.mjs — CORAN 04B, PROTOTYPE, branché à rien. Compare ce que l'IA a écrit et ce que les filtres ont laissé, puis décide ligne par ligne.
// Les filtres publiés ne changent pas : ce module passe après eux, et ne peut que retirer, avertir ou dire où lire. Il ne réaffiche jamais un texte bloqué.
import { graphe, propager, apresMiseEnPage } from './strategies.mjs'; import { perte, operateurs } from './negations.mjs';
const TROU = /…/g, plat = t => t.normalize('NFC').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200e\u200f\u2066-\u2069]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Lignes touchées : disparues, ou trouées par « … » là où l'original n'en avait pas. */
export function touchees(avant, apres) {
  const A = avant.split('\n'), reste = apres.split('\n'), R = new Set(), trouees = new Set(); let j = 0;
  A.forEach((l, i) => { if (!l.trim()) return; const k = reste.indexOf(l, j); if (k >= 0) { j = k + 1; return; } R.add(i); const t = reste.slice(j, j + 3).findIndex(x => (x.match(TROU) || []).length > (l.match(TROU) || []).length); if (t >= 0) { trouees.add(i); j += t + 1; } });
  return { lignes: A, retirees: R, trouees };
}
/** passages : Map lieu → texte, les seuls textes remis à l'IA. Rend le lieu où la phrase se lit mot pour mot, sinon null. Jamais « à peu près ». */
export function provenance(phrase, passages) { const p = plat(phrase); if (p.split(' ').length < 4) return null; for (const [lieu, t] of passages) if (` ${plat(t)} `.includes(` ${p} `)) return lieu; return null; }
export function intervenir(avant, apres, lang = 'fr', { passages = new Map(), strategie = 'G' } = {}) {
  const { lignes, retirees, trouees } = touchees(avant, apres), G = graphe(lignes, lang); let E = propager(lignes, retirees, lang, strategie === 'E' ? 'E' : 'F', G); if (strategie === 'G') E = apresMiseEnPage(lignes, E);
  for (const i of retirees) { E[i].trouee = trouees.has(i); E[i].ou = provenance(lignes[i], passages); const o = operateurs(lignes[i], lang); E[i].portait = ['n', 'x', 'c', 'e', 'r', 'q', 't'].filter(k => o[k].length); }
  return { lignes, etats: E, graphe: G, touchees: retirees.size };
}
export { perte };
