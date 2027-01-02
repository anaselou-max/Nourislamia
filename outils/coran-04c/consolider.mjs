// consolider.mjs — compétence 07, v1. Réunit les contrôles gratuits et, si elle existe, la déclaration de l'IA qui écrit. Prototype, branché à rien, sans IA.
// Priorités : une certitude lue dans le texte n'est jamais levée par une déclaration ; une déclaration sûre peut lever un simple doute de voisinage ; une déclaration douteuse n'apporte que des avis.
import { liens, appliquer } from './dependances.mjs'; import { situer } from './situations.mjs'; import { valider } from './structure.mjs';
const RAISON = { condition: 'une condition a disparu', exception: 'une exception a disparu', restriction: 'une restriction a disparu', 'négation': 'une négation a disparu', 'avis opposé': 'l’avis opposé a disparu', cadre: 'le cas ou la personne dont on parlait a disparu', preuve: 'une preuve a disparu', renvoi: 'renvoie au passage retiré' };
// Un lien déclaré avertit. Une limite déclarée vaut dans les deux sens : si elle part, la règle qu'elle limitait devient trop large.
const declares = V => { const par = new Map(V.blocs.map(b => [b.ligne, b])), L = V.liens.map(x => ({ ...x, force: 'probable', raison: RAISON[x.type] || 'lien déclaré', par: 'IA' })); return [...L, ...L.filter(x => par.get(x.de).nature === 'e').map(x => ({ de: x.vers, vers: x.de, type: 'limite', force: 'probable', raison: 'une limite de cette phrase a disparu', par: 'IA' }))]; };
/** mode D : liens déclarés seuls, crus sur parole · E : déclarés + règles, sans arbitrage · F : arbitrage. structure : résultat de lire(). */
export function consolider(lignes, retirees, lang, structure, mode = 'F', o = {}) {
  const V = structure && valider(structure, o); if (mode === 'D') return appliquer(lignes, retirees, { S: situer(lignes), L: V ? declares(V) : [] });
  const { S, L } = liens(lignes, lang, { large: mode === 'F', ...o }); if (!V || !V.utilisable) return appliquer(lignes, retirees, { S, L });      // structure absente ou invalide : les règles seules
  const D = declares(V); if (mode === 'E') return appliquer(lignes, retirees, { S, L: [...L, ...D] });
  const par = new Map(V.blocs.map(b => [b.ligne, b])), sur = i => par.get(i)?.liens && !V.douteux.has(i), lie = new Set(D.map(x => x.de + '>' + x.vers));
  // Un doute entre deux lignes voisines tombe si l'IA a déclaré les liens de la phrase, et que celui-là n'y est pas. Il reste si le passage retiré est une limite.
  const garde = x => x.force !== 'probable' || lie.has(x.de + '>' + x.vers) || !sur(x.de) || !['voisinage', 'voisinage avant', 'présentation', 'étapes', 'mot commun', 'reprise lointaine', 'précision', 'rangée'].includes(x.type) || ['e'].includes(par.get(x.vers)?.nature);
  const E = appliquer(lignes, retirees, { S, L: [...L.filter(garde), ...D] });
  // Une conclusion dont tous les appuis déclarés sont partis ne tient plus à rien
  for (const b of V.blocs) if (['c', 's'].includes(b.nature) && b.liens.length && E[b.ligne].etat === 'signaler') { const A = V.liens.filter(x => x.de === b.ligne); if (A.length && A.every(x => ['retiree', 'suspendre'].includes(E[x.vers].etat))) E[b.ligne] = { ...E[b.ligne], etat: 'suspendre', raison: 'tous les appuis de cette conclusion ont disparu', par: '07' }; }
  return E;
}
