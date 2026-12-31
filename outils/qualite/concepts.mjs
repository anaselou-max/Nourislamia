// outils/qualite/concepts.mjs — Compare huit façons de chercher, sans IA et sans dépense : node outils/qualite/concepts.mjs [--ecrire <fichier>] [--detail]
// Jeux : les 45 questions du 30/12/2026 (connues), 72 questions en six langues (écrites avant le dictionnaire, par la même IA), 26 hors sujet. « juste » : page attendue. Les listes de pages attendues sont incomplètes : la précision est donc un minimum.
import { readFileSync, writeFileSync } from 'node:fs';
import * as C from '../../api/_corpus.js';
import * as A from '../../api/_arabe.js';
import { comprendre } from '../../api/_question.js';
import { dictionnaire, reconnaitre } from '../../api/_concepts.js';
const lire = f => JSON.parse(readFileSync(f)).questions, Q = [...lire('docs/qualite/v3/2c/robustesse.json').map(x => ({ id: x.id, jeu: x.groupes.length ? 'connues' : 'hors sujet', q: x.q, groupes: x.groupes })), ...lire('docs/qualite/v3/2d/recherche-langues.json').map(x => ({ id: x.id, jeu: x.pages.length ? x.langue : 'hors sujet', q: x.q, groupes: x.pages.length ? [x.pages] : [] }))];
await C.chauffer(); const LIVRES = await C.ouvrages('generation'), PAR = { mustalah: ['ibnsalah', 'nukhba'], fiqh: ['bidayamujtahid', 'malik'], hadith: ['malik', 'ibnsalah', 'nukhba'] }, CONTRE = ['divergence', 'exception', 'refute', 'cause'];
const cle = x => `${x.livre}/${x.u.ref}`, unir = l => [...new Map(l.flat().map(x => [cle(x), x])).values()];
const lexique = q => { const c = comprendre(q); return c.sous.filter(s => s.requetes.length).map(s => ({ d: s.d, r: s.requetes })); }, themes = q => reconnaitre(q).themes.slice(0, 5).map(t => ({ d: t.d, r: t.requetes }));
const chercher = async (S, o = {}) => unir(await Promise.all(S.map(async s => (await C.chercher(s.r, { livres: (PAR[s.d] || LIVRES).filter(i => LIVRES.includes(i)), max: 4, ...o })).pris)));
const formes = q => { const { concepts } = dictionnaire(), ids = reconnaitre(q).concepts; return concepts.filter(c => ids.includes(c.id)).flatMap(c => c.formes.filter(f => f.preuves.length && A.mots(f.mot).length > 1).map(f => f.mot)); };
const STRATEGIES = {
  '1. lexicale initiale (V3)': q => chercher(lexique(q)), '2. concepts': q => chercher(themes(q)), '3. concepts, racines seules (sans synonymes)': q => chercher(themes(q), { synonymes: false }),
  '4. expressions écrites telles quelles': async q => { const F = [...themes(q).flatMap(t => t.r), ...formes(q)]; return chercher(themes(q), { filtre: u => F.some(f => A.contient(u.t, f)) }); },
  '5. fusion (1 et 2)': async q => unir([await chercher(themes(q)), await chercher(lexique(q))]),
  '6. concepts d\'abord, sinon lexicale': async q => { const l = await chercher(themes(q)); return l.length ? l : chercher(lexique(q)); },
  '7. la 6, puis recherche complémentaire si un sujet reste vide': async q => { const l = []; for (const t of themes(q).length ? themes(q) : lexique(q)) { let r = await chercher([t]); if (!r.length) r = await chercher([t], { livres: LIVRES, seuil: .36, max: 2 }); l.push(r); } return unir(l); },
  '8. la 6, avec limites et avis contraires': async q => { const S = themes(q).length ? themes(q) : lexique(q); return unir([await chercher(S), await chercher(S, { max: 1, filtre: u => u.marques.some(m => CONTRE.includes(m)) })]); }
};
const jeux = [...new Set(Q.map(x => x.jeu))], B = {}, detail = {};
const seule = process.argv.find(a => /^--strategie=/.test(a))?.slice(12);
for (const [nom, f] of Object.entries(STRATEGIES).filter(([n]) => !seule || seule.includes(n[0]))) { B[nom] = {}; for (const j of jeux) { let ok = 0, part = 0, justes = 0, total = 0, vides = 0, t0 = performance.now(); const l = Q.filter(x => x.jeu === j); for (const x of l) { const p = (await f(x.q)).map(cle), n = x.groupes.filter(g => g.some(k => p.includes(k))).length; if (!p.length) vides++; if (x.groupes.length && n === x.groupes.length) ok++; else if (n) part++; justes += p.filter(k => x.groupes.flat().includes(k)).length; total += p.length; (detail[x.id] ||= {})[nom[0]] = { trouve: n, attendu: x.groupes.length, passages: p }; } B[nom][j] = j === 'hors sujet' ? { questions: l.length, 'avec un passage': l.length - vides } : { questions: l.length, 'page attendue trouvée': ok, partielles: part, 'aucun passage': vides, 'précision (au moins)': total ? Math.round(justes / total * 100) / 100 : null, 'ms par question': Math.round((performance.now() - t0) / l.length) }; } }
for (const [n, b] of Object.entries(B)) console.log(n.padEnd(66), jeux.map(j => j === 'hors sujet' ? `HS ${b[j]['avec un passage']}/${b[j].questions}` : `${j} ${b[j]['page attendue trouvée']}/${b[j].questions} p${b[j]['précision (au moins)']}`).join(' | '));
if (process.argv.includes('--detail')) for (const x of Q) { const d = detail[x.id][5] || Object.values(detail[x.id])[0]; if (d.trouve < d.attendu || (!d.attendu && d.passages.length)) console.log(x.id, x.q.slice(0, 60), '|', reconnaitre(x.q).themes.map(t => t.id).join(','), '|', d.passages.join(' ')); }
const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ dictionnaire: dictionnaire().version, bilan: B, detail }, null, 1) + '\n');
