// outils/qualite/evaluer.mjs — Mesure la recherche documentaire, sans IA et sans dépense : node outils/qualite/evaluer.mjs <jeu.json> [--sans-concepts] [--ecrire <fichier>] [--muet]
// Le rang d'un passage est sa place dans le dossier. Pages attendues larges (un chapitre) : le rappel est calculé sur la réussite, une page suffit. Ce n'est pas une note de raisonnement.
import { readFileSync, writeFileSync } from 'node:fs';
const M = await import('../../api/_moteur.js'), { reconnaitre } = await import('../../api/_concepts.js'); await (await import('../../api/_corpus.js')).chauffer();
const { questions } = JSON.parse(readFileSync(process.argv[2])), concepts = !process.argv.includes('--sans-concepts'), l = [], log2 = x => Math.log(x) / Math.log(2);
for (const x of questions) {
  // Une question arabe se cherche telle quelle ; les autres n'ont que le programme, sans la traduction que l'IA ferait en vrai
  const D = await M.documenter({ question: x.q, plan: { recherches: x.langue === 'ar' ? [x.q] : [] }, concepts }), P = [...D.passages.keys()], bon = P.map(k => x.pages.includes(k)), r = bon.indexOf(true);
  const dcg = bon.slice(0, 10).reduce((s, b, i) => s + (b ? 1 / log2(i + 2) : 0), 0), ideal = Array(Math.min(10, x.pages.length)).fill(0).reduce((s, _, i) => s + 1 / log2(i + 2), 0);
  l.push({ id: x.id, groupe: x.groupe, langue: x.langue, discipline: x.discipline, famille: x.famille, sujets: concepts ? reconnaitre(x.q).themes.map(t => t.id) : [], passages: P, rang: r + 1, r5: r >= 0 && r < 5, r10: r >= 0 && r < 10, p5: P.length ? bon.slice(0, 5).filter(Boolean).length / Math.min(5, P.length) : null, rr: r < 0 ? 0 : 1 / (r + 1), ndcg: ideal ? dcg / ideal : null, vide: !P.length });
}
const moy = (t, f) => { const v = t.map(f).filter(y => y !== null); return v.length ? +(v.reduce((a, b) => a + +b, 0) / v.length).toFixed(2) : null; };
const bilan = t => { const a = t.filter(x => x.groupe !== 'sans'), s = t.filter(x => x.groupe === 'sans'); return { questions: a.length, trouvees: a.filter(x => x.rang).length, 'Recall@5': moy(a, x => x.r5), 'Recall@10': moy(a, x => x.r10), 'Precision@5': moy(a, x => x.p5), MRR: moy(a, x => x.rr), nDCG: moy(a, x => x.ndcg), 'sans résultat': a.filter(x => x.vide).length, 'faux résultat seul': a.filter(x => !x.vide && !x.rang).length, ...(s.length && { 'à laisser vides': s.length, 'abstention justifiée': s.filter(x => x.vide).length }) }; };
const par = k => Object.fromEntries([...new Set(l.map(x => x[k]))].map(v => [v, bilan(l.filter(x => x[k] === v))])), B = { ensemble: bilan(l), groupe: par('groupe'), langue: par('langue'), discipline: par('discipline') };
if (!process.argv.includes('--muet')) { console.table({ ensemble: B.ensemble, ...B.groupe }); console.table(B.langue); } const i = process.argv.indexOf('--ecrire');
if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ concepts, dictionnaire: reconnaitre('x').version, bilan: B, questions: l }, null, 1) + '\n');
