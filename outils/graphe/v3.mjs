// outils/graphe/v3.mjs — Graphe de connaissances V3 : V2, les ouvrages malikites, et ce qu'un chemin de relations permet de conclure. Local, gratuit, relié à rien : node outils/graphe/v3.mjs [--ecrire]
// Il ne dit jamais « vrai ». Une conclusion vaut ce que vaut son maillon le plus faible. Une relation proposée n'est pas une preuve.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { construire, permet } from './v2.mjs';
export const VERSION = '2026-12-30.3b';
// Ce que l'on serait tenté de déduire, et pourquoi c'est refusé
export const INTERDITS = {
  'commente>adopte': 'commenter un livre n’est pas adopter ses avis : un commentateur peut le corriger', 'commente>position_ecole': 'un commentaire donne la lecture de son auteur, pas la décision de l’école', 'enseigne_dans>position_ecole': 'un livre enseigné n’est pas une position officielle de l’école ni de l’État', 'enseigne_dans>authentifie': 'être enseigné ne juge pas les hadiths que le livre contient',
  'cite_dans>authentifie': 'citer un récit n’est pas le juger authentique', 'attribue_a>position_ecole': 'l’avis d’un fondateur n’est pas toujours l’avis retenu par son école', 'proche_de>identique': 'deux récits proches ne sont pas le même récit', 'ecrit_par>adopte': 'un auteur expose aussi les avis des autres', 'divergence_signalee>contradiction': 'une divergence entre savants n’est pas une contradiction entre textes' };
// Les seules suites permises : un commentaire porte sur son livre, et sur le livre que celui-ci commente
const SUITES = { porte_sur: ['commente'], etudie_dans: ['enseigne_dans'] };
export async function construire3() {
  const V = await construire(), plus = JSON.parse(readFileSync(new URL('ajouts-v3.json', import.meta.url))), N = new Map(V.noeuds.map(n => [n.id, n])); for (const n of plus.noeuds) if (!N.has(n.id)) N.set(n.id, n);
  const R = plus.relations.map(r => { for (const k of [r.de, r.vers]) if (!N.has(k)) throw new Error('nœud absent : ' + k); return { id: 'rel:' + createHash('sha256').update([r.de, r.type, r.vers, r.source].join('|')).digest('hex').slice(0, 12), ...r, passage: 'aucun', provenance: 'titre ou notice, lu par IA', statut: 'lecture non relue', version: VERSION }; });
  return { version: VERSION, noeuds: [...N.values()], relations: [...V.relations, ...R], refusees: V.refusees, propositions: [] };
}
// Une proposition reste à part, avec celui qui l'a faite. Rien ne la fait passer dans les relations.
export const proposer = (G, { de, type, vers, par }) => ({ ...G, propositions: [...G.propositions, Object.freeze({ de, type, vers, par, statut: 'proposée, jamais une preuve' })] });
export function conclure(G, de, conclusion, vers) {
  const non = (pourquoi, plus = {}) => ({ permis: false, pourquoi, ...plus }), directes = G.relations.filter(r => r.de === de && r.vers === vers), ok = directes.find(r => permet(r.type, conclusion) || SUITES[conclusion]?.includes(r.type)); if (ok) return { permis: true, chemin: [ok.id], statut: ok.statut };
  const suite = SUITES[conclusion]; if (suite) { let file = [[de, []]]; const vus = new Set([de]); while (file.length) { const s = []; for (const [n, c] of file) for (const r of G.relations) if (r.de === n && suite.includes(r.type) && !vus.has(r.vers)) { const d = [...c, r]; if (r.vers === vers) return { permis: true, chemin: d.map(x => x.id), statut: d.find(x => /non relu|à valider|écrit par IA/.test(x.statut + x.provenance))?.statut || d.at(-1).statut }; vus.add(r.vers); s.push([r.vers, d]); } file = s; } }
  for (const r of directes) if (INTERDITS[`${r.type}>${conclusion}`]) return non(INTERDITS[`${r.type}>${conclusion}`], { relation: r.id }); if (directes.length) return non(`la relation « ${directes[0].type} » ne permet pas cette conclusion`, { relation: directes[0].id });
  return G.propositions.some(p => p.de === de && p.vers === vers) ? non('relation seulement proposée : elle attend une lecture et une personne') : non('aucune relation connue entre les deux : on se tait');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const G = await construire3(); console.log('nœuds', G.noeuds.length, 'relations', G.relations.length, 'propositions', G.propositions.length, 'déductions refusées', Object.keys(INTERDITS).length); if (process.argv.includes('--ecrire')) writeFileSync(new URL('graphe-v3.json', import.meta.url), `{"version":"${G.version}","statut":"Relié à rien. Aucune relation validée par une personne.","noeuds":[\n${G.noeuds.map(x => JSON.stringify(x)).join(',\n')}\n],"relations":[\n${G.relations.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`); }
