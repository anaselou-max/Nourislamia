// outils/qualite/recherche.mjs — Mesure la recherche dans les ouvrages, sans aucun appel à l'IA et sans dépense.
//   node outils/qualite/recherche.mjs [--balayage] [--detail] [--ecrire]
// Les demandes de « reglage » servent à fixer le seuil (REGLAGES, api/_corpus.js) ; celles de « controle » servent seulement à mesurer.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const C = await import('../../api/_corpus.js'), I = await import('../../api/_imam.js');
const { demandes } = JSON.parse(readFileSync('docs/qualite/v3/recherches.json')), veut = o => process.argv.includes('--' + o), LIVRES = ['nukhba', 'ibnsalah', 'malik', 'bidayamujtahid'];
const Ls = await Promise.all(LIVRES.map(C.livre)), cle = (b, u) => `${b}/${u.ref}`, moy = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null, arr = x => x === null ? null : Math.round(x * 1000) / 1000;

// L'ancienne recherche (V2) : mêmes textes, classement par mots d'api/_imam.js, aucun seuil
const unites = Ls.flatMap(L => L.U.map(u => ({ k: cle(L.id, u), t: [[u.t, 1], [u.titre, 1.5]] }))), ancien = I.indexer(unites.map(u => u.t));
const v2 = q => { const s = new Set(); return [...ancien(q)].sort((a, b) => b[1] - a[1]).slice(0, 60).map(x => unites[x[0]].k).filter(k => !s.has(k) && s.add(k)); };
async function v3(q, synonymes = true) { const s = new Map(); for (const L of Ls) { for (const x of await C.noter(L, q, { synonymes })) { const k = cle(L.id, x.u), n = C.classement(x); if (!s.has(k) || s.get(k)[1] < n) s.set(k, [x.pertinence, n]); } } return [...s].sort((a, b) => b[1][1] - a[1][1]).map(([k, [p]]) => ({ k, p })); }

function mesurer(L, listes, seuil) {
  const o = { r5: [], r10: [], p5: [], mrr: [], ndcg: [], muets: 0, ecartees: 0, attendues: 0, hors: 0, horsN: 0, n: 0, juste: 0 };
  for (const d of L) {
    const l = listes.get(d.id).filter(x => seuil === null || x.p === undefined || x.p >= seuil).map(x => x.k ?? x), A = d.attendus, forts = Object.keys(A).filter(k => A[k] === 2);
    if (!Object.keys(A).length) { o.horsN++; if (l.length) o.hors++; continue; }
    o.n++; if (!l.length) o.muets++; const n = k => l.slice(0, k).filter(x => forts.includes(x)).length;
    o.r5.push(n(5) / Math.min(5, forts.length)); o.r10.push(n(10) / Math.min(10, forts.length)); o.p5.push(l.length ? l.slice(0, 5).filter(x => A[x]).length / Math.min(5, l.length) : 0); const i = l.findIndex(x => forts.includes(x)); o.mrr.push(i < 0 ? 0 : 1 / (i + 1)); if (i >= 0 && i < 5) o.juste++;
    const g = v => v.reduce((s, r, j) => s + (2 ** r - 1) / Math.log2(j + 2), 0), id = g(Object.values(A).sort((a, b) => b - a).slice(0, 10)); o.ndcg.push(g(l.slice(0, 10).map(x => A[x] || 0)) / id);
    if (seuil !== null) { const tout = listes.get(d.id).filter(x => forts.includes(x.k)); o.attendues += tout.length; o.ecartees += tout.filter(x => x.p < seuil).length; }
  }
  return { demandes: o.n, 'rappel@5': arr(moy(o.r5)), 'rappel@10': arr(moy(o.r10)), 'précision@5': arr(moy(o.p5)), MRR: arr(moy(o.mrr)), 'nDCG@10': arr(moy(o.ndcg)), 'preuve dans les 5 premiers': `${o.juste}/${o.n}`, 'hors sujet avec résultat': `${o.hors}/${o.horsN}`, 'abstention à tort': `${o.muets}/${o.n}`, 'preuves écartées par le seuil': seuil === null ? null : `${o.ecartees}/${o.attendues}` };
}
const V2 = new Map(demandes.map(d => [d.id, v2(d.q)])), V3 = new Map(), SANS = new Map(); let ms = 0; for (const d of demandes) { const t = performance.now(); V3.set(d.id, await v3(d.q)); ms += performance.now() - t; SANS.set(d.id, await v3(d.q, false)); }
const jeu = j => demandes.filter(d => d.jeu === j);
if (veut('balayage')) for (let s = .3; s < .8; s += .04) { const m = mesurer(jeu('reglage'), V3, s); console.log(s.toFixed(2), JSON.stringify(m)); }
if (veut('detail')) for (const d of demandes) { const l = V3.get(d.id), forts = Object.keys(d.attendus).filter(k => d.attendus[k] === 2), x = forts.map(k => { const i = l.findIndex(y => y.k === k); return `${k}#${i + 1}(${i < 0 ? '-' : l[i].p.toFixed(2)})`; }); console.log(d.id, d.jeu[0], d.q, '|', l[0]?.p.toFixed(2), l.slice(0, 3).map(y => y.k).join(' '), '|', x.join(' ')); }
const s = C.REGLAGES.seuil, r = { date: new Date().toISOString().slice(0, 10), seuil: s, temps_moyen_ms: Math.round(ms / demandes.length), methodes: {} };
for (const [nom, l, x] of [['V2 (mots, sans seuil)', V2, null], ['V3 sans synonymes, avec seuil', SANS, s], ['V3 sans seuil', V3, null], ['V3 avec seuil', V3, s]]) r.methodes[nom] = { reglage: mesurer(jeu('reglage'), l, x), controle: mesurer(jeu('controle'), l, x) };
console.log(JSON.stringify(r, null, 1)); if (veut('ecrire')) writeFileSync('docs/qualite/v3/recherche-resultats.json', JSON.stringify(r, null, 1) + '\n');
