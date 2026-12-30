// Les sept architectures sur les mêmes questions, avec les mêmes plans et les mêmes passages. Réglages figés : docs/qualite/v5/protocole.json
// node outils/recherche/sept.mjs <jeu.json> <plans.json> <sortie.json> [livres de distraction, séparés par des virgules]
// Demande NOUR_SENS_DOSSIER et NOUR_SENS_ADRESSE. Aucun appel à une IA payante.
import { readFileSync, writeFileSync } from 'node:fs'; import * as C from '../../api/_corpus.js'; import * as M from '../../api/_moteur.js'; import * as S from '../../api/_sens.js'; import * as R from '../../api/_recherche.js'; import { demandes } from '../../api/_planificateur.js';
const [jeu, plans, sortie, plus = ''] = process.argv.slice(2), Q = JSON.parse(readFileSync(jeu)).questions, P = new Map(JSON.parse(readFileSync(plans)).filter(x => x.plan).map(x => [x.id, x.plan])), livres = ['malik', 'nukhba', 'ibnsalah', 'bidayamujtahid', 'muyassar', ...plus.split(',').filter(Boolean)], arabe = s => /[\u0621-\u064a]{3}/.test(s);
await C.chauffer(livres); const memoire = new Map(), local = S.serviceLocal(), plonger = async l => { const r = []; for (const t of l) { if (!memoire.has(t)) memoire.set(t, (await local([t]))[0]); r.push(memoire.get(t)); } return r; };
await S.chercher((await plonger(['.']))[0], { livres }); const L = {}, T = {}, X = {}; for (const k of 'ABCDEFG') { L[k] = {}; T[k] = []; }
const mesurer = async (k, id, f) => { const d = performance.now(); L[k][id] = (await f()).slice(0, 40); T[k].push(performance.now() - d); };
for (const q of Q) { const plan = P.get(q.id); if (!plan) continue; memoire.clear(); const D = demandes(plan).slice(0, 24), id = q.id; let d, e;
  await mesurer('A', id, async () => [...(await M.documenter({ question: q.q, plan: { recherches: arabe(q.q) && q.langue !== 'ur' ? [q.q] : [] } })).passages.keys()]);
  await mesurer('B', id, async () => arabe(q.q) ? R.parMots(q.q, livres) : []);
  let c; await mesurer('C', id, async () => (c = await R.parSens([q.q], [1], { livres, plonger })).map(x => x.cle)); memoire.clear();
  await mesurer('D', id, async () => { const l = []; for (const x of D) l.push([await R.parMots(x.q, livres), x.poids]); return d = R.fondre(l); });
  await mesurer('E', id, async () => e = (await R.parSens([q.q, ...D.map(x => x.q)], [2, ...D.map(x => x.poids)], { livres, plonger })).map(x => x.cle));
  await mesurer('F', id, async () => R.fondre([[d, 1], [e, 1]])); memoire.clear();
  let r; await mesurer('G', id, async () => { r = await R.adaptative({ question: q.q, plan, livres, sens: (t, p) => R.parSens(t, p, { livres, plonger }) }); return r.dossier.preuves.map(x => x.cle); });
  X[id] = { proximite: c[0]?.proximite, etapes: r.etapes, manques: r.dossier.manques, complements: r.dossier.complements, ecartes: r.dossier.ecartes.slice(0, 40).map(({ cle, niveau, manque }) => ({ cle, niveau, manque })), signes: Object.fromEntries(r.dossier.preuves.map(p => [p.cle, p.signes])) }; }
const n = l => l.reduce((a, b) => a + b, 0) / l.length, ms = Object.fromEntries(Object.entries(T).map(([k, l]) => [k, +n(l).toFixed(0)])); ms.F += ms.D + ms.E;
writeFileSync(sortie, JSON.stringify({ livres, reglage: S.REGLAGE, ms, memoire_mo: Math.round(process.memoryUsage().rss / 1e6), listes: L, details: X })); console.log(ms);
