// essai-recherche.mjs — Comparer les méthodes et les formes de demande sur un lot ouvert : node outils/coran4f1/essai-recherche.mjs <developpement|validation> [--voir forme/methode]
import { readFileSync } from 'node:fs'; import '../../langues.js';
import { mesurer, METHODES, FORMES } from './mesures.mjs';
const lot = process.argv[2]; if (lot === 'finale') throw new Error('lot gelé'); const L = JSON.parse(readFileSync(`docs/science/phase-4f1/bancs/${lot}.json`)).questions, voir = process.argv[4] || '';
for (const f of Object.keys(FORMES)) for (const m of Object.keys(METHODES)) { const r = await mesurer(L, f, m); if (!r) continue; console.log(`${f}/${m}`.padEnd(34), r.resume); if (voir === `${f}/${m}`) for (const x of r.cas) console.log('  ', x.id, x.rang || '—', x.rappel, x.question.slice(0, 60), '|', x.i.join(' '), '→', x.trouves.slice(0, 6).join(' ')); }
