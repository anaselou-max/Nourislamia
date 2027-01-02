// node outils/coran-04d/couts.mjs — six architectures et la facture selon le nombre de personnes. « mesuré » : payé lors d'un essai passé. « calculé » : tailles réelles × tarif, jamais payé. Aucun appel.
import { writeFileSync } from 'node:fs';
const M = 'mesuré', C = 'calculé', X = 'mesuré puis projeté';
// [appels min–max, $ bas, moyen, haut, secondes, entrée, sortie (jetons, moyenne), nature, ce qui manque]
export const ARCHI = {
  'A. Version publiée': [2, 2, .0155, .0487, .1225, '15 à 40 (estimé)', 9700, 2900, C, 'plan pauvre, aucun contrôle du raisonnement, rien ne prévient quand une phrase retirée change le sens'],
  'B. Moteur 4F.2': [4, 7, .134, .29, .53, '45 à 130', 75000, 10000, X, 'trop cher et lent ; conditions encore perdues ; relit tout, puis réécrit'],
  'C. Version publiée + liens': [2, 2, .0164, .0527, .1339, '+ 2 (estimé)', 10000, 3300, C, 'liens de la vraie IA jamais vus ; plan pauvre'],
  'C+. C + plan 4F.2': [2, 2, .024, .060, .125, '+ 3 (estimé)', 12100, 3600, C, 'même réserve ; recherche plus large non essayée en ligne'],
  'D. 4F.2 + liens': [4, 7, .136, .295, .545, '50 à 135', 75300, 10400, C, 'comme B ; les liens rendent une partie de la relecture inutile, non prouvé'],
  'E. 4F.2 + auditeur 4E': [6, 10, .23, .51, .85, '70 à 165', 112000, 24000, X, 'hors de prix ; 5 passages trompeurs sur 44 non vus par l’auditeur'],
  'F. C+ et auditeur si besoin (6 %)': [2, 5, .024, .073, .345, '+ 3 ; + 25 si audité', 14300, 4400, C, 'la règle qui décide « cas complexe » n’a pas d’essai réel'] };
export const factures = () => { const T = []; for (const u of [1000, 10000, 100000]) for (const q of [2, 5, 10, 20, 40]) T.push({ utilisateurs: u, 'questions par mois': q, ...Object.fromEntries(Object.entries(ARCHI).map(([k, a]) => [k.split('.')[0], Math.round(u * q * a[3])])) }); return T; };
if (import.meta.url === 'file://' + process.argv[1]) { const d = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 4 }); let s = '| Architecture | Appels | Entrée / sortie (jetons) | Coût bas / moyen / haut | Durée (s) | Nature | Ce qui manque |\n|---|---|---|---|---|---|---|\n'; for (const [k, a] of Object.entries(ARCHI)) s += `| ${k} | ${a[0]}${a[1] > a[0] ? ' à ' + a[1] : ''} | ${d(a[6])} / ${d(a[7])} | ${d(a[2])} / **${d(a[3])}** / ${d(a[4])} $ | ${a[5]} | ${a[8]} | ${a[9]} |\n`; const F = factures(), K = Object.keys(F[0]).slice(2); s += `\n| Personnes | Questions par mois | ${K.join(' | ')} |\n|${'---|'.repeat(K.length + 2)}\n` + F.map(r => `| ${d(r.utilisateurs)} | ${r['questions par mois']} | ${K.map(k => d(r[k]) + ' $').join(' | ')} |`).join('\n') + '\n'; writeFileSync(new URL('../../docs/science/coran-04d/couts-tableaux.md', import.meta.url), s); console.log(s); }
