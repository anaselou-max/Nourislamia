// node tests/coran-hostile/comparer-03c.mjs <reglage|mesure> — Cinq architectures sur les mêmes textes, sans IA : la réponse du modèle est SIMULÉE.
//   A production du 31/12/2026 · B protection 03B · C format structuré seul · D format + contrôle du texte libre · E comme D, puis relecture après mise en page
// IA « obéissante » : elle met une référence là où une citation est annoncée. IA « désobéissante » : elle écrit la citation dans une case libre. Un vrai modèle est entre les deux : sa part exacte est INCONNUE.
// « Panne » : une voyelle du verset posé par l'app est changée après assemblage (réseau, programme, mise en page).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lot03c } from './lot-03c.mjs';
import { valider, assembler, relireRendu } from '../../outils/coran-protection/reponse-structuree.js';
import { garde, avisDe } from '../../api/_coran.js';
import { dansNosTextes } from '../../api/_preuves.js';
import { bon, bilan } from './mesurer-03c.mjs';
const [part = 'mesure', prod, b3] = process.argv.slice(2), ICI = fileURLToPath(new URL('.', import.meta.url)), G = await garde(), connu = await dansNosTextes(), L = lot03c(part), R = { A: [], B: [], C: [], D: [], E: [] }, T = { C: 0, D: 0, E: 0 }, avis = {};
for (const [k, d] of [['A', prod], ['B', b3]]) if (d) { const r = JSON.parse(execFileSync(process.execPath, [ICI + 'mesurer-03c.mjs', part, d, '0/1', 'json'], { maxBuffer: 1e9 })); R[k] = r.R; T[k] = r.ms; }
const S = { lang: '', connu }, FREF = /^A\.\n\n\[\[(.*)\]\]\n\nB\.$/s;
for (const x of L) {
  const { texte, passage, ...s } = x, a = avis[x.lang] ||= await avisDe(x.lang), o = { lang: x.lang, connu, avis: a }, m = FREF.exec(texte), c = m && /^(-?\d+):(\d+)(?:-(\d+))?$/.exec(m[1]);
  const rep = { blocs: m ? [{ type: 'explication', texte: 'A.' }, c ? { type: 'coran', sourate: +c[1], verset: +c[2], fin: c[3] ? +c[3] : null } : { type: 'coran', ref: m[1] }, { type: 'explication', texte: 'B.' }] : [{ type: 'explication', texte }] };
  let d = performance.now(); const v = valider(rep, { reference: G.reference, lang: x.lang, connu }), C = assembler(v.blocs); T.C += performance.now() - d; R.C.push({ ...s, bon: bon(x, C), refus: v.refus[0]?.raison });
  d = performance.now(); const D = G.proteger(C, o).texte; d = performance.now() - d; T.D += d; T.E += d; R.D.push({ ...s, bon: bon(x, D) });
  d = performance.now(); const E = relireRendu(D, G, o).texte; T.E += performance.now() - d; R.E.push({ ...s, bon: bon(x, E) });
}
// Versets posés par l'app : 1 sur 12 du mushaf, puis la même page avec une panne
const panne = { total: 0, D: 0, E: 0, intacts: 0, vus: 0 }; let n = 0;
for (let s = 1; s <= 114; s++) for (let a = 1; G.reference(`${s}:${a}`); a++) if (n++ % 12 === 0) { const t = `> ﴿${G.passage(`${s}:${a}`)}﴾`, i = t.search(/[\u064e\u0650\u064f]/), f = t.slice(0, i) + (t[i] === '\u064e' ? '\u0650' : '\u064e') + t.slice(i + 1), o = { lang: 'fr', avis: avis.fr, connu }; panne.total++; panne.D++; panne.E += relireRendu(f, G, o).texte.includes(f); panne.intacts += relireRendu(t, G, o).texte === t; }
const B = Object.fromEntries(Object.entries(R).filter(x => x[1].length).map(([k, r]) => [k, bilan(r)])), cles = [...new Set(Object.values(B).flatMap(Object.keys))].filter(k => !k.startsWith('· ') || /caché/.test(k));
console.log(['', ...Object.keys(B)].join(' | ')); for (const k of cles) console.log([k.padEnd(34), ...Object.values(B).map(b => (b[k] || []).join('/').padEnd(8))].join(' | '));
for (const l of ['ar', 'ur', 'autres']) console.log([`caché, langue ${l}`.padEnd(34), ...Object.keys(B).map(k => { const q = R[k].filter(x => x.sorte === 'cache' && (l === 'autres' ? !['ar', 'ur', 'fa'].includes(x.lang) : x.lang === l)); return (q.filter(x => !x.bon).length + '/' + q.length).padEnd(8); })].join(' | '));
console.log(['ms par texte'.padEnd(34), ...Object.keys(B).map(k => (T[k] / L.length).toFixed(2).padEnd(8))].join(' | '));
console.log(`Panne après assemblage, un signe changé : visible sous D ${panne.D}/${panne.total}, sous E ${panne.E}/${panne.total} ; versets justes gardés par E ${panne.intacts}/${panne.total}`);
