// textes-sens.mjs — Prépare l'essai local du sens : node outils/coran4f1/textes-sens.mjs <sortie.json> <lot> [lot…]
import { readFileSync, writeFileSync } from 'node:fs'; import '../../langues.js';
const { sensDe } = await import('../../api/_imam.js'), { unFonds } = await import('../../api/_livres.js'), { textesDe } = await import('../../livres-donnees.js'), { lemushaf } = await import('../../api/_mushaf.js');
const [sortie, ...lots] = process.argv.slice(2), net = t => t.map(v => (Array.isArray(v) ? v[0] : v).replace(/\[\d+\]/g, '').slice(0, 900)), f = await unFonds();
writeFileSync(sortie, JSON.stringify({ refs: (await lemushaf()).versets.map(v => v.ref), versets: { fr: net(await sensDe('fr')), en: net(await sensDe('en')), muyassar: (await f.tranche('muyassar', 'ar', 0, 6236)).map(s => textesDe(s).join(' ').slice(0, 900)) }, questions: lots.flatMap(l => JSON.parse(readFileSync(`docs/science/phase-4f1/bancs/${l}.json`)).questions.map(x => ({ id: x.id, q: x.question }))) }));
