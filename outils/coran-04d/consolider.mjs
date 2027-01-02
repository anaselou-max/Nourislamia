// consolider.mjs — CORAN 04D, v2. Un seul contrôle après la rédaction : règles gratuites + liens déclarés. Prototype, branché à aucune IA.
// Ce qui change depuis 04C, chaque fois pour une cause générale et non pour un exemple :
//  1. un avis suit une chaîne de renvois (A → B → C : si C part, A est averti, pas seulement B) ; 2. opposition et démenti valent dans les deux sens ;
//  3. une ligne qui prolonge une limite en fait partie ; 4. les doutes de voisinage ne servent plus que là où la déclaration manque ou se contredit.
//  Essayé et coupé (REGLAGE.cadre, .limite, .avant) : un cas de plus sur 202 pour 15 à 40 avis inutiles de plus.
import { liens, appliquer } from '../coran-04c/dependances.mjs'; import { valider } from './structure.mjs';
const RAISON = { condition: 'une condition a disparu', exception: 'une exception a disparu', restriction: 'une restriction a disparu', 'négation': 'un démenti a disparu', 'avis opposé': 'l’avis ou le cas opposé a disparu', cadre: 'le cas ou la personne dont on parlait a disparu', preuve: 'une preuve a disparu', renvoi: 'renvoie au passage retiré' };
const DOUTES = new Set(['voisinage', 'voisinage avant', 'présentation', 'étapes', 'mot commun', 'reprise lointaine', 'précision', 'rangée', 'limite']), CHAINE = new Set(['renvoi', 'cadre', 'condition']);
export const REGLAGE = { chaine: 1, par: ['cadre', 'condition'], avant: false, limite: false, symetrie: true, prolonge: true, cadre: false, confiance: .25 };
export function declares(V, g = REGLAGE) {
  const par = new Map(V.blocs.map(b => [b.ligne, b])), nat = i => par.get(i)?.nature, L = V.liens.map(x => ({ ...x, force: 'probable', raison: RAISON[x.type] || 'lien déclaré', par: 'IA' })), plus = (de, vers, type, raison) => L.push({ de, vers, type, raison, force: 'probable', par: 'IA', deduit: true });
  for (const x of V.liens) { if (nat(x.de) === 'e') plus(x.vers, x.de, 'limite', 'une limite de cette phrase a disparu');
    if (g.symetrie && ['avis opposé', 'négation'].includes(x.type)) plus(x.vers, x.de, x.type, RAISON[x.type]);
    if (g.prolonge && nat(x.vers) === 'e' && ['r', 'e'].includes(nat(x.de)) && ['renvoi', 'restriction'].includes(x.type)) plus(x.vers, x.de, 'limite', 'une partie de cette limite a disparu'); }
  if (g.cadre) for (const x of V.liens) if (x.type === 'cadre' && nat(x.vers) !== 't' && V.liens.some(y => y.type === 'avis opposé' && (y.de === x.de || y.vers === x.de) && V.liens.some(z => z.type === 'cadre' && z.vers === x.vers && z.de === (y.de === x.de ? y.vers : y.de)))) plus(x.vers, x.de, 'limite', 'un des cas annoncés a disparu');
  return L;
}
// La compétence 01 (situations) est coupée : son retrait ne change aucun résultat, ni avec de bons liens, ni avec 30 % d'altération ; sans liens, un seul avis inutile de plus (DECISIONS.md)
export function consolider(lignes, retirees, lang, structure, o = {}) {
  o = { ...o, sans: ['01', ...(o.sans || [])] }; const g = { ...REGLAGE, ...o.reglage }, { S, L } = liens(lignes, lang, { large: true, ...o }), R = S.R;
  if (!structure) return appliquer(lignes, retirees, liens(lignes, lang, o));
  const V = valider(structure, L.filter(x => x.force === 'certaine' && x.type !== 'titre'), o); if (!V.utilisable) return appliquer(lignes, retirees, liens(lignes, lang, o));
  const D = declares(V, g), par = new Map(V.blocs.map(b => [b.ligne, b])), lie = new Set(D.map(x => x.de + '>' + x.vers)), fiable = V.part <= g.confiance, nat = i => par.get(i)?.nature, sur = i => par.get(i)?.liens && !V.douteux.has(i);
  // Ligne bien déclarée : ses liens déclarés suffisent, les simples doutes de voisinage tombent. Ligne mal déclarée, ou déclaration peu fiable : les règles gratuites reprennent la main.
  const doute = x => x.force === 'probable' && DOUTES.has(x.type), garde = x => !doute(x) || lie.has(x.de + '>' + x.vers) || (x.type !== 'voisinage avant' || g.avant) && !(fiable && sur(x.de)) || g.limite && x.type !== 'voisinage avant' && nat(x.vers) === 'e';
  const E = appliquer(lignes, retirees, { S, L: [...L.filter(garde), ...D] });
  // Chaîne : A renvoie à B, et B dépendait du passage retiré. A est averti aussi. Un simple voisinage ne se propage jamais.
  if (g.chaine) { let src = new Set(D.filter(x => !x.deduit && retirees.has(x.vers) && g.par.includes(x.type)).map(x => x.de)); for (let k = 0; k < g.chaine; k++) { const suite = new Set(); for (const x of D) if (!x.deduit && CHAINE.has(x.type) && src.has(x.vers) && !retirees.has(x.de) && !R[x.de].titre && nat(x.de) !== 'e') { if (E[x.de].etat === 'garder') E[x.de] = { etat: 'signaler', raison: 'dépend d’une phrase touchée par le retrait', de: x.vers, type: x.type, par: '04D' }; suite.add(x.de); } src = suite; } }
  for (const b of V.blocs) if (['c', 's'].includes(b.nature) && b.liens?.length && E[b.ligne].etat === 'signaler') { const A = V.liens.filter(x => x.de === b.ligne); if (A.length && A.every(x => ['retiree', 'suspendre'].includes(E[x.vers].etat))) E[b.ligne] = { ...E[b.ligne], etat: 'suspendre', raison: 'tous les appuis de cette conclusion ont disparu', par: '07' }; }
  return E;
}
