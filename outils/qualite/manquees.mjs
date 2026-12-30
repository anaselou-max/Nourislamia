// outils/qualite/manquees.mjs — Pourquoi chaque recherche a échoué avant les concepts : rang et score mesurés de la page attendue. node outils/qualite/manquees.mjs <sortie.json>
import { readFileSync, writeFileSync } from 'node:fs';
import * as C from '../../api/_corpus.js';
import { comprendre } from '../../api/_question.js';
import { reconnaitre } from '../../api/_concepts.js';
const { questions } = JSON.parse(readFileSync('docs/qualite/v3/2c/robustesse.json')), apres = new Map(JSON.parse(readFileSync('docs/qualite/v3/2d/robustesse-apres.json')).questions.map(x => [x.id, x])), avant = new Map(JSON.parse(readFileSync('docs/qualite/v3/2c/robustesse-v3.json')).questions.map(x => [x.id, x])), l = [];
await C.chauffer();
for (const x of questions.filter(x => x.groupes.length)) {
  const a = avant.get(x.id), p = apres.get(x.id); if (a.trouves >= a.attendus) continue; const c = comprendre(x.q), R = c.sous.flatMap(s => s.requetes), rangs = [];
  for (const g of x.groupes) { let m = null; for (const id of [...new Set(g.map(k => k.split('/')[0]))]) { const L = await C.livre(id); for (const q of R) { const n = await C.noter(L, q); n.forEach((y, i) => { if (g.includes(`${id}/${y.u.ref}`) && (!m || y.pertinence > m.score)) m = { page: `${id}/${y.u.ref}`, rang: i + 1, score: +y.pertinence.toFixed(2) }; }); } } rangs.push(m); }
  l.push({ id: x.id, type: x.type, q: x.q, sujets_avant: c.sujets.map(s => s.id), recherches_avant: R.length, page_attendue: rangs, trouvees_avant: `${a.trouves}/${a.attendus}`, concepts: reconnaitre(x.q).themes.map(t => t.id), trouvees_apres: `${p.trouves}/${p.attendus}` });
}
writeFileSync(process.argv[2], JSON.stringify(l, null, 1) + '\n'); for (const x of l) console.log(x.id, '|', x.sujets_avant.join(',') || '—', '|', x.recherches_avant, '|', x.page_attendue.map(m => (m ? `${m.rang} (${m.score})` : 'jamais')).join(' ; '), '|', x.trouvees_avant, '→', x.trouvees_apres, '|', x.concepts.join(','));
