// outils/qualite/robustesse.mjs — Une même question dite autrement : le programme trouve-t-il encore la preuve ? Gratuit, sans IA. node outils/qualite/robustesse.mjs [--ecrire <fichier>]
// Sans l'IA qui prépare les recherches, c'est le cas le plus dur : en vrai, elle ajoute ses propres recherches en arabe.
import { readFileSync, writeFileSync } from 'node:fs';
const M = await import('../../api/_moteur.js'), { comprendre } = await import('../../api/_question.js'), A = await import('../../api/_arabe.js'); await import('../../api/_corpus.js').then(C => C.chauffer());
const { questions } = JSON.parse(readFileSync('docs/qualite/v3/2c/robustesse.json')), l = [];
for (const x of questions) {
  const compris = comprendre(x.q), arabe = (x.q.match(/[\u0621-\u064a]/g) || []).length > 5, plan = { recherches: arabe ? [x.q] : [] }, D = await M.documenter({ question: x.q, plan, compris, concepts: !process.argv.includes('--sans-concepts') }), P = [...D.passages.keys()], ok = x.groupes.filter(g => g.some(k => P.includes(k))).length;
  l.push({ id: x.id, type: x.type, q: x.q, sujets: compris.sujets.map(s => s.id), passages: P, trouves: ok, attendus: x.groupes.length });
}
const T = {}; for (const x of l) { const t = T[x.type] ||= { questions: 0, completes: 0, partielles: 0, 'sujet non reconnu': 0, 'avec passages': 0 }; t.questions++; if (x.attendus && x.trouves === x.attendus) t.completes++; else if (x.trouves) t.partielles++; if (!x.sujets.length) t['sujet non reconnu']++; if (x.passages.length) t['avec passages']++; }
for (const x of l) if (x.trouves < x.attendus || (!x.attendus && x.passages.length)) console.log(x.id, x.type, '|', x.q.slice(0, 70), '|', x.sujets.join(','), '|', x.passages.slice(0, 5).join(' ')); console.table(T);
const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ bilan: T, questions: l }, null, 1) + '\n');
