// strategies.mjs — CORAN 04B, PROTOTYPE. Les sept stratégies comparées, sur les mêmes réponses. Une ligne touchée par un filtre est retirée entière, comme en ligne.
import { coherence } from '../coran-citations/prototype/coherence.mjs'; import { graphe, propager, titre, vide, item, table } from './graphe.mjs'; import { M } from './mots.mjs'; import { net } from './negations.mjs';
const lie = (t, l) => ['s', 'a', 'l'].some(k => new RegExp(`^(?:${(M[l] || M.fr)[k]})`, 'u').test(net(t).replace(/^[\s>]*(?:[-*•]\s+|\d+[.)]\s+)?/, '').trim()));
export const STRATEGIES = {
  A: (L, R) => L.map((t, i) => ({ etat: R.has(i) ? 'retiree' : 'garder' })),
  B: (L, R) => L.map((t, i) => ({ etat: R.has(i) ? 'retiree' : vide(t) || titre(t) ? 'garder' : 'averti' })),      // un seul avis, général, en tête de la réponse
  C: (L, R, l) => { const E = STRATEGIES.A(L, R); for (const i of R) { let j = i + 1; while (j < L.length && vide(L[j])) j++; if (j < L.length && !R.has(j) && lie(L[j], l)) E[j] = { etat: 'suspendre' }; } return E; },
  D: (L, R) => { const E = STRATEGIES.A(L, R); for (const i of R) { let a = i, b = i; while (a > 0 && !titre(L[a])) a--; while (b + 1 < L.length && !titre(L[b + 1])) b++; for (let j = a; j <= b; j++) if (!R.has(j) && !vide(L[j])) E[j] = { etat: 'suspendre' }; } return E; },
  E: (L, R, l) => propager(L, R, l, 'E'),
  F: (L, R, l) => propager(L, R, l, 'F'),
  G: (L, R, l) => apresMiseEnPage(L, propager(L, R, l, 'F')),
  '04': (L, R, l) => coherence(L, R, l)
};
/** Dernier regard sur ce que le lecteur verra : titre orphelin, annonce sans suite, phrase coupée, conclusion restée seule. */
export function apresMiseEnPage(L, E) {
  const hors = i => ['retiree', 'suspendre'].includes(E[i].etat); let bouge = true;
  while (bouge) { bouge = false; const V = [...L.keys()].filter(i => !vide(L[i]));
    V.forEach((i, k) => { if (hors(i)) return; const z = V[k + 1], a = V[k - 1];
      if (!titre(L[i]) && /[:：]\s*\**\s*$/.test(L[i].trim()) && (z === undefined || hors(z) && !(item(L[z]) && V.slice(k + 1).some(j => item(L[j]) && !hors(j) && V.slice(k + 1, V.indexOf(j)).every(q => item(L[q])))))) { E[i] = { etat: 'suspendre', raison: 'annonce sans suite', de: z ?? i }; bouge = true; }
      else if (/(?:…|\.\.\.)\s*$/.test(L[i].trim()) || /(?:^|\s)…(?=\s|$)/.test(L[i])) { E[i] = { etat: 'suspendre', raison: 'phrase trouée', de: i }; bouge = true; }
      else if (titre(L[i]) && z !== undefined && !titre(L[z]) && ( V.slice(k + 1).filter((j, q, T) => !T.slice(0, q + 1).some(x => titre(L[x]))).every(hors) && V.slice(k + 1).some((j, q) => q === 0 && !titre(L[j])))) { E[i] = { etat: 'suspendre', raison: 'titre sans contenu', de: z ?? i }; bouge = true; } }); }
  return E;
}
/** Un filtre a coupé dans une ligne : si la limite, la négation ou l'auteur a pu partir, la ligne entière part. */
export { graphe, propager };
