// outils/corpus/indexer.mjs — Prépare l'index de chaque ouvrage connecté : assets/corpus/index/<ouvrage>.json.gz
//   node outils/corpus/indexer.mjs [ouvrage…]        à relancer après tout changement d'un livre, de api/_arabe.js ou du découpage
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const C = await import('../../api/_corpus.js'), A = await import('../../api/_arabe.js'), r = (await C.registre()).ouvrages;
mkdirSync('assets/corpus/index', { recursive: true });
for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(r).filter(i => r[i].connecte)) {
  const d = performance.now(), L = await C.livre(id), index = A.serrer(A.construire(C.documents(L.U))), o = gzipSync(JSON.stringify({ version: C.VERSION_INDEX, empreinte: r[id].empreinte, index }), { level: 9 });
  writeFileSync(`assets/corpus/index/${id}.json.gz`, o); console.log(id.padEnd(16), String(L.U.length).padStart(6), 'unités', String(Object.keys(index.termes).length).padStart(7), 'termes', (o.length / 1024).toFixed(0).padStart(5), 'Ko', Math.round(performance.now() - d), 'ms');
}
