// outils/graphe/v2.mjs — Graphe de connaissances V2. Local, gratuit, relié à rien dans l'app : node outils/graphe/v2.mjs [--ecrire]
// Il réunit le prototype (graphe.json), les relations lues dans les livres des écoles (ajouts-v2.json), le registre des ouvrages et le dictionnaire.
// Il ne dit jamais « vrai ». Il dit d'où vient une relation, et refuse ce qu'elle ne permet pas de conclure. Sans relation connue, il se tait.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as A from '../../api/_arabe.js';
import * as C from '../../api/_corpus.js';
import * as X from '../../api/_lexique.js';
const json = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), serre = s => A.pliee(s).replace(/\s+/g, ' '), plat = s => X.plat(X.ouvrirElision(s));
export const VERSION = '2026-12-30.3a';
// « transmetteurs », « commentaires » et « validation » sont prévus et vides : aucune chaîne complète ni aucune relecture humaine n'a été saisie
export const TYPES = ['concept', 'ouvrage', 'edition', 'auteur', 'savant', 'savants', 'hadith', 'recit', 'formulation', 'transmetteur', 'compagnon', 'passage', 'verset', 'commentaire', 'classification', 'avis', 'ecole', 'condition', 'exception', 'divergence', 'accord', 'validation'];
// Ce que chaque relation permet de conclure. Tout le reste est refusé, y compris pour une relation inconnue.
const PERMIS = { attribue_a: ['adopte', 'attribution'], avis_de_l_ecole_selon: ['position_ecole_selon_auteur'], valide_par: ['authentifie'], conteste_par: ['affaiblit'], cite_dans: ['presence'], mentionne: ['presence'], rapporte_par: ['rapport'], ecrit_par: ['auteur'], proche_de: ['ressemblance'], diverge_de: ['divergence'], exception_a: ['exception'], defini_dans: ['definition'], divergence_signalee: ['divergence_a_lire'], a_distinguer: ['distinction'], a_edition: ['edition'], avis_contraire_de: ['adopte', 'attribution'] };
export const permet = (relation, conclusion) => (PERMIS[relation] || []).includes(conclusion);

export async function construire() {
  const { par } = await (await import('../../api/_imam.js')).recueil(), v1 = json('graphe.json'), plus = json('ajouts-v2.json'), reg = json('../../assets/corpus/registre.json').ouvrages, dico = json('../../assets/corpus/dictionnaire.json').concepts;
  const N = new Map(), R = [], refusees = [], noeud = n => N.has(n.id) || N.set(n.id, n), lien = r => { const id = 'rel:' + createHash('sha256').update([r.de, r.type, r.vers, r.passage, r.selon || ''].join('|')).digest('hex').slice(0, 12); if (!R.some(x => x.id === id)) R.push({ id, ...r, version: VERSION }); };
  for (const n of [...v1.noeuds, ...plus.noeuds]) noeud({ ...n, type: n.type === 'exception' ? 'exception' : n.type });
  for (const r of [...v1.relations, ...plus.relations]) {
    if (!r.ref) { lien({ de: r.de, type: r.type, vers: r.vers, source: r.type === 'ecrit_par' ? 'notice de l’ouvrage' : 'aucune', passage: 'aucun', provenance: 'écrit par IA', statut: r.statut }); continue; }
    const [i, p] = r.ref.split('/'), h = p ? null : par.get(r.ref), t = p ? (await C.livre(i)).U.filter(u => u.ref === p).map(u => u.t).join(' ') : h ? `${h.c || ''} ${h.t}` : ''; if (!serre(t).includes(serre(r.mots))) { refusees.push({ ...r, defaut: t ? 'mots absents' : 'passage absent' }); continue; }
    lien({ de: r.de, type: r.type, vers: r.vers, source: i, passage: r.ref, mots: r.mots, ...(r.classement && { classement: r.classement }), ...(r.selon && { selon: r.selon }), provenance: 'lu par IA dans le passage ; les mots y sont retrouvés par programme', statut: 'lecture à valider' });
  }
  const connus = new Map([...N.values()].filter(n => n.edition).map(n => [n.edition, n.id]));
  for (const o of Object.values(reg)) { const w = connus.get(o.id) || 'ouvrage:' + o.id; noeud({ id: w, type: 'ouvrage', nom: o.titres_autres[0] || o.titre, edition: o.id }); if (o.edition !== 'inconnu') { noeud({ id: 'edition:' + o.edition, type: 'edition', nom: `${o.provenance}, ${o.completude}` }); lien({ de: w, type: 'a_edition', vers: 'edition:' + o.edition, source: 'registre', passage: 'aucun', provenance: 'registre des ouvrages', statut: 'édition imprimée non comparée' }); }
    if (!connus.has(o.id) && o.auteur_affiche && o.auteur_affiche !== 'inconnu') { const a = 'auteur:' + plat(o.auteur_affiche).trim().replace(/[^\p{L}\d]+/gu, '-'); noeud({ id: a, type: 'auteur', nom: o.auteur_affiche }); lien({ de: w, type: 'ecrit_par', vers: a, source: 'registre', passage: 'aucun', provenance: 'registre des ouvrages', statut: 'attribution du registre, non relue' }); } }
  const page = k => { const id = 'passage:' + k; noeud({ id, type: 'passage', nom: k }); return id; };
  for (const c of dico) { const id = 'concept:' + c.id; noeud({ id, type: 'concept', nom: c.terme, discipline: c.discipline }); }
  for (const c of dico) { const id = 'concept:' + c.id, de = k => k.split('/')[0]; if (c.definition !== 'inconnu') lien({ de: id, type: 'defini_dans', vers: page(c.definition.passage), source: de(c.definition.passage), passage: c.definition.passage, mots: c.definition.texte, provenance: 'découpé dans le livre par programme', statut: 'choix de la phrase à valider' }); for (const k of c.divergences) lien({ de: id, type: 'divergence_signalee', vers: page(k), source: de(k), passage: k, provenance: 'mot de divergence repéré par programme', statut: 'à lire : le mot ne dit pas sur quoi porte la divergence' }); for (const d of c.distinguer) lien({ de: id, type: 'a_distinguer', vers: 'concept:' + d.id, source: 'dictionnaire', passage: 'aucun', provenance: 'écrit par IA', statut: 'à relire' }); }
  return { version: VERSION, noeuds: [...N.values()], relations: R, refusees };
}

// ── CONCLUSIONS ABUSIVES ── une phrase française et le passage qu'elle cite
const ADOPTE = /(?:considere|soutient|est d avis|retient|defend|adopte|pense|estime|prefere|juge que)/, RAPPORTE = /(?:rapporte|cite|mentionne|expose|ecrit que|signale|selon|d apres)/, AUTHENTIFIE = /(?:authentifi|authenticit|juge authentique|jug[a-z ]{0,8}authentique|juge faible|affaibli)/, MEME = /(?:meme hadith|un seul (?:et meme )?hadith|identique a)/, NIE = /(?:n est pas|ne sont pas|different)/;
export function abus(phrase, ref, G) {
  const t = plat(phrase).replace(/['’-]/g, ' ').replace(/\s+/g, ' '), ici = G.relations.filter(r => r.passage === ref), l = [], N = new Map(G.noeuds.map(n => [n.id, n])), dit = (regle, quoi) => l.push({ regle, quoi });
  const dans = x => new RegExp(`(?<!\\p{L})${plat(x).replace(/['’-]/g, ' ').trim()}(?!\\p{L})`, 'u').test(t), gens = G.noeuds.filter(n => ['savant', 'compagnon', 'savants'].includes(n.type) && [n.nom, ...(n.autres || [])].some(dans)).filter((n, _, L) => !L.some(m => m !== n && m.nom.includes(n.nom)));
  const livre = G.noeuds.find(n => n.type === 'ouvrage' && n.edition === ref.split('/')[0]), auteur = livre && G.relations.find(r => r.de === livre.id && r.type === 'ecrit_par')?.vers, tete = gens.map(n => ({ n, i: t.indexOf(plat(n.nom).replace(/['’-]/g, ' ').trim()) })).sort((a, b) => a.i - b.i)[0]?.n;
  // Citer un avis n'est pas l'adopter
  if (tete && tete.id === auteur && ADOPTE.test(t) && !RAPPORTE.test(t) && ici.some(r => permet(r.type, 'adopte')) && !ici.some(r => permet(r.type, 'adopte') && r.vers === tete.id)) dit('citer≠adopter', `${tete.nom} rapporte ici l'avis de ${[...new Set(ici.filter(r => permet(r.type, 'adopte')).map(r => N.get(r.vers).nom))].join(', ')}`);
  // Rapporter un récit n'est pas l'authentifier
  if (tete && AUTHENTIFIE.test(t) && ici.some(r => r.type === 'cite_dans') && !ici.some(r => (permet(r.type, 'authentifie') || permet(r.type, 'affaiblit')) && r.vers === tete.id)) dit('rapporter≠authentifier', `aucun degré donné par ${tete.nom} dans ce passage`);
  // Mentionner un accord ne l'établit pas : celui qui le rapporte est nommé
  if (X.voit(X.CONSENSUS, phrase) && !NIE.test(t) && !(tete && RAPPORTE.test(t)) && ici.some(r => /^(?:consensus|divergence):/.test(r.de))) dit('mention≠consensus', ici.some(r => r.de.startsWith('divergence:')) ? 'le passage rapporte aussi une divergence' : `accord rapporté par ${N.get(ici.find(r => r.de.startsWith('consensus:')).vers).nom}, à dire ainsi`);
  if (MEME.test(t) && !NIE.test(t)) dit('proche≠même', 'aucune relation n’établit l’identité de deux récits');
  // L'avis d'un auteur n'est pas la position de son école
  const E = Object.keys(X.ECOLES).filter(e => X.voit(X.ECOLES[e], X.ouvrirElision(phrase))); if (E.length && /ecole|ites?(?!\p{L})/u.test(t)) for (const e of E) { const r = ici.filter(r => r.type === 'avis_de_l_ecole_selon' && r.vers === 'ecole:' + e); if (r.length ? !r.some(x => gens.some(g => g.id === x.selon)) : ici.some(x => x.type === 'attribue_a')) dit('auteur≠école', r.length ? `position de l'école d'après ${N.get(r[0].selon).nom} : à dire ainsi` : 'le passage donne l’avis d’une personne, pas la position de l’école'); }
  return l;
}
export async function mesurer(G) {
  const l = json('essais-v2.json').cas.map(x => { const a = abus(x.t, x.ref, G); return { ...x, vue: a.length > 0, abus: a }; }), F = l.filter(x => !x.juste), J = l.filter(x => x.juste);
  return { bilan: { fautes: F.length, 'fausses attributions évitées': F.filter(x => x.vue).length, justes: J.length, 'justes refusées': J.filter(x => x.vue).length, ...Object.fromEntries([...new Set(l.map(x => x.regle))].map(r => [r, `${F.filter(x => x.regle === r && x.vue).length}/${F.filter(x => x.regle === r).length}`])) }, cas: l };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const G = await construire(), m = await mesurer(G), n = k => Object.fromEntries(Object.entries(Object.groupBy(k === 'noeuds' ? G.noeuds : G.relations, x => x.type)).map(([t, l]) => [t, l.length])); console.log('nœuds', G.noeuds.length, n('noeuds')); console.log('relations', G.relations.length, n('relations')); console.log('refusées', G.refusees); console.log(m.bilan); for (const x of m.cas) if (x.juste === x.vue) console.log(x.id, x.juste ? 'refusée à tort' : 'non vue', x.abus.map(a => a.quoi).join());
  if (process.argv.includes('--ecrire')) { writeFileSync(new URL('graphe-v2.json', import.meta.url), `{"version":"${G.version}","statut":"Relié à rien. Aucune relation validée par une personne.","noeuds":[\n${G.noeuds.map(x => JSON.stringify(x)).join(',\n')}\n],"relations":[\n${G.relations.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`); writeFileSync('docs/qualite/v4/graphe-v2-mesures.json', JSON.stringify(m, null, 1) + '\n'); }
}
