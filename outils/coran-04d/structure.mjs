// structure.mjs — CORAN 04D, format v2. Même étiquette que la v1 (04C), avec plusieurs auteurs par ligne. Prototype, branché à aucune IA.
// Défaut trouvé en 04C : deux auteurs sur une ligne rendaient l'étiquette illisible, et l'exception déclarée était perdue avec elle.
import { readFileSync } from 'node:fs'; import { lire as lire1, valider as valider1 } from '../coran-04c/structure.mjs';
export function lire(brut) { const A = [], D = lire1(brut.split('\n').map(l => l.replace(/((?: @[\p{L}\p{M}\p{N}_-]{1,40})+)((?: \?)?⟧\s*)$/u, (m, a, f) => { const x = a.trim().split(' ').map(y => y.slice(1).replace(/_/g, '-')); A.push(x); return ` @${A.length}` + f; })).join('\n'));
  for (const b of D.blocs) if (b.auteur) { b.auteurs = A[+b.auteur - 1]; b.auteur = b.auteurs[0]; } return D; }
/** Contrôle v2 : la v1, plus les désaccords entre la déclaration et les liens certains lus dans le texte. certains : liens « certaine » des règles gratuites. */
export function valider(D, certains = [], o = {}) { const V = valider1(D, o), lie = new Set(V.liens.flatMap(x => [x.de + '>' + x.vers, x.vers + '>' + x.de])), par = new Map(V.blocs.map(b => [b.ligne, b]));
  // Un lien certain du texte que l'IA n'a pas déclaré : sa déclaration de cette ligne est incomplète, elle ne peut plus lever un doute
  for (const x of certains) if (!lie.has(x.de + '>' + x.vers) && par.get(x.de)?.liens) { V.fautes.push({ ligne: x.de, faute: 'lien visible dans le texte, non déclaré' }); V.douteux.add(x.de); }
  for (const b of V.blocs) if (b.nature === 'e' && b.liens && !b.liens.length) { V.fautes.push({ ligne: b.ligne, faute: 'limite qui ne limite rien' }); V.douteux.add(b.ligne); }
  const n = V.blocs.length || 1; V.part = new Set(V.fautes.map(f => f.ligne)).size / n; return V; }
