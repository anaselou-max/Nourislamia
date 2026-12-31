// outils/recherche/nommes-3c.mjs — Le bon passage est-il parmi ceux que l'app retient dans un livre nommé par le plan ? Sans IA, sur les plans et les questions de la phase 3C (jeu connu).
// node outils/recherche/nommes-3c.mjs <part> <parts> ; plusieurs parts se lancent en même temps
import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const N = await import('../../api/_nommes.js'), jeu = JSON.parse(readFileSync('docs/qualite/v5/jeu.json')).questions, plans = new Map(JSON.parse(readFileSync('docs/qualite/v5/essais/plans.json')).map(x => [x.id, x.plan]));
const [i, n] = process.argv.slice(2).map(Number), r = [];
for (const [j, q] of jeu.entries()) { if (j % n !== i) continue; const p = plans.get(q.id); if (!p) continue; for (const L of new Set(q.pages.map(x => x.split('/')[0]))) { if (!p.ouvrages.includes(L) || L === 'muyassar') continue; const { choix } = await N.ouvrirLesNommes({ ...p, ouvrages: [L] }), rang = choix.findIndex(c => q.pages.includes(c.cle)) + 1; r.push({ id: q.id, livre: L, retenus: choix.length, rang }); } }
console.log(JSON.stringify(r));
