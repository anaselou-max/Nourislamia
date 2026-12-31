// outils/corpus/recits.mjs — Les récits que l'IA ne lit pas : inventaire et index de signalement.
//   node outils/corpus/recits.mjs
// Écrit assets/corpus/recits.json.gz (références, natures et mots, jamais le texte) et docs/qualite/v3/recits.json (le bilan).
// Le recueil contrôlé ne garde que des paroles directes du Prophète ﷺ. Un acte, une approbation ou une description en est donc absent.
// Ici, le programme sait seulement qu'un récit existe et où. Il ne le transmet pas, ne le juge pas et ne le présente jamais comme preuve.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const C = await import('../../api/_corpus.js'), A = await import('../../api/_arabe.js'), { unFonds } = await import('../../api/_livres.js'), { recueil } = await import('../../api/_imam.js');
const LIVRES = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'], f = await unFonds(), { l } = await recueil(), lus = new Set(l.map(h => h.i)), refs = [], natures = [], docs = [], bilan = { livres: {}, total: {}, controle: l.length, reserves_imam: l.filter(h => h.m).length }, N = Object.keys(C.NATURES);
for (const id of LIVRES) {
  const x = await f.sommaire(id), S = await f.tranche(id, 'ar', 0, x.n), compte = {}; let deja = 0;
  // Un hadith par numéro : sa nature est celle de son premier morceau qui rapporte quelque chose du Prophète ﷺ
  const par = new Map(); for (const u of C.decouper(id, S, x, { forme: 'transmission' })) (par.get(u.ref) || par.set(u.ref, []).get(u.ref)).push(u);
  for (const [ref, U] of par) {
    const i = `${id}:${ref}`; if (lus.has(i)) { deja++; continue; }
    const u = U.find(v => C.DU_PROPHETE.includes(v.nature)) || U[0]; compte[u.nature] = (compte[u.nature] || 0) + 1; bilan.total[u.nature] = (bilan.total[u.nature] || 0) + 1;
    if (!['acte', 'approbation', 'description', 'mention', 'compagnon', 'parole'].includes(u.nature)) continue; refs.push(i); natures.push(N.indexOf(u.nature)); docs.push([[U.map(v => v.t).join(' '), 1], [u.titre, 1]]);
  }
  bilan.livres[id] = { recits: par.size, 'dans le recueil contrôlé': deja, 'non lus par l’IA, par nature estimée': compte };
}
const o = gzipSync(JSON.stringify({ version: C.VERSION_INDEX, empreintes: Object.fromEntries(LIVRES.map(i => [i, f.registre.editions[i].h])), refs, natures, index: A.serrer(A.construire(docs)) }), { level: 9 });
writeFileSync('assets/corpus/recits.json.gz', o);
// Le recueil contrôlé, avec le même outil de recherche : il sert à écarter un hadith hors sujet, jamais à en ajouter un
const { createHash } = await import('node:crypto'), { readFileSync } = await import('node:fs');
writeFileSync('assets/corpus/recueil.json.gz', gzipSync(JSON.stringify({ version: C.VERSION_INDEX, empreinte: createHash('sha256').update(readFileSync('assets/imam/hadiths.json.gz')).digest('hex').slice(0, 12), index: A.serrer(A.construire(l.map(h => [[h.t, 1], [h.k, 1]]))) }), { level: 9 }));
bilan.signales = refs.length; bilan.note = 'Natures estimées par programme, sans relecture humaine. « acte » veut dire : le texte rapporte un fait du Prophète ﷺ sans parole directe reconnue.';
writeFileSync('docs/qualite/v3/recits.json', JSON.stringify(bilan, null, 1) + '\n'); console.log(JSON.stringify(bilan), (o.length / 1024).toFixed(0) + ' Ko');
