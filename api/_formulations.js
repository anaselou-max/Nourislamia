// api/_formulations.js — Une parole attribuée au Prophète ﷺ : ses formulations, ses recueils, ses jugements. Sans IA, et sans rien conclure.
// Une formulation proche n'authentifie jamais la formulation citée. Un jugement porte toujours le nom de celui qui l'a donné.
import * as A from './_arabe.js';
import { jugements } from '../attributions-hadith.js';
import { prochesDuRecueil, signaler } from './_corpus.js';

export const STATUTS = { exacte: 'formulation retrouvée dans le recueil contrôlé', proche: 'formulation proche seulement : elle n’authentifie pas celle qui est citée', absente: 'non retrouvée dans les textes consultés : cela ne prouve pas qu’elle n’existe pas' };
const simple = s => A.pliee(s).replace(/[^\u0621-\u064a ]/g, ' ').replace(/\s+/g, ' ').trim();
// Ce qui manque et ce qui est en plus, mot à mot, racines simplifiées
export function comparer(cherchee, texte) { const a = A.mots(cherchee), b = A.mots(texte), R = l => new Set(l.map(A.radical)), ra = R(a), rb = R(b); return { communs: a.filter(m => rb.has(A.radical(m))), manquants: a.filter(m => !rb.has(A.radical(m))), ajoutes: Math.max(0, [...rb].filter(m => !ra.has(m)).length) }; }
export async function formulations(phrase, { max = 5 } = {}) {
  const f = simple(phrase); if (f.split(' ').length < 2) return { cherchee: phrase, statut: STATUTS.absente, exactes: [], proches: [], signalees: [], recueils: [], a_etablir: [] };
  const l = (await prochesDuRecueil(phrase, { max: 12, seuil: .5 })).map(h => ({ ref: h.i, exacte: (' ' + simple(h.t) + ' ').includes(' ' + f + ' '), transmetteur: h.r?.[1] || '', ...(({ avis, divergence, reserve }) => ({ jugements: avis.map(x => ({ auteur: x.nom, degre: x.degre, ...(x.probable && { attribution: 'probable' }), ...(x.reserve && { reserve: true }) })), divergence, reserve }))(jugements(h.i, h.g)), chaine: !!h.c, ecart: comparer(phrase, h.t) }));
  const exactes = l.filter(x => x.exacte), proches = l.filter(x => !x.exacte).slice(0, max), vus = new Set(l.map(x => x.ref)), signalees = (await signaler([phrase], { natures: ['parole', 'acte', 'mention'], seuil: .9, max: 6 })).filter(x => !vus.has(x.ref)).map(({ ref, nature }) => ({ ref, nature, note: 'référence non contrôlée : texte ni transmis, ni jugé' }));
  return { cherchee: phrase, statut: exactes.length ? STATUTS.exacte : proches.length ? STATUTS.proche : STATUTS.absente, exactes, proches, signalees, recueils: [...new Set([...exactes, ...proches].map(x => x.ref.split(':')[0]))],
    // Ce que nos données ne contiennent pas : à établir par une personne compétente, jamais à compléter de mémoire
    a_etablir: ['comparaison des chaînes', 'fiabilité des transmetteurs', 'jugements des anciens', ...(l.some(x => x.divergence) ? ['raison des jugements différents'] : [])] };
}
