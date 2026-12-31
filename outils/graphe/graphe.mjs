// outils/graphe/graphe.mjs — Prototype : un petit graphe de preuves pour R04, R07, R10 et R12. Local, gratuit, relié à rien dans l'app : node outils/graphe/graphe.mjs [--ecrire <fichier>]
// Il ne dit jamais « vrai » : il dit si une attribution ou un degré correspond à une relation écrite dans un passage, la contredit, ou lui est inconnu.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as A from '../../api/_arabe.js';
import * as C from '../../api/_corpus.js';
import { plat } from '../../api/_lexique.js';
export const G = JSON.parse(readFileSync(new URL('./graphe.json', import.meta.url), 'utf8'));
const N = new Map(G.noeuds.map(n => [n.id, n])), serre = s => A.pliee(s).replace(/\s+/g, ' ');
// Chaque relation doit retrouver ses mots dans son passage ; sinon elle est refusée. Une relation sans passage le dit dans son statut.
export async function verifierGraphe() {
  const { par } = await (await import('../../api/_imam.js')).recueil(), l = [];
  for (const r of G.relations) { const x = { ...r, defaut: '' }; if (!N.has(r.de) || !N.has(r.vers)) x.defaut = 'nœud inconnu'; else if (r.ref) { const [i, p] = r.ref.split('/'), h = p ? null : par.get(r.ref), t = p ? (await C.livre(i)).U.filter(u => u.ref === p).map(u => u.t).join(' ') : h ? `${h.c || ''} ${h.t}` : ''; x.defaut = !t ? 'passage absent' : serre(t).includes(serre(r.mots)) ? '' : 'mots absents du passage'; x.statut = x.defaut ? 'refusée' : 'mots retrouvés dans le passage, lecture à valider'; } else if (!r.statut) x.defaut = 'sans provenance'; l.push(x); } return l;
}
// « Abou Omar Ibn Abd al-Barr » n'est pas 'Umar ; celui qui rapporte (« Ibn Rushd rapporte que, pour Malik… ») n'est pas celui dont c'est l'avis
const RAPPORTE = /^\W*(?:il |selon |d.?apres )?(?:ibn rushd|averroes|ibn kathir|malik)[^,.;:]{0,30}(?:rapporte|mentionne|cite|explique)/;
const mot = (t, s) => new RegExp(`(?<![\\p{L}])${plat(s).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u').test(t);
const DEGRES = [['faible', /(?<!\p{L})(?:faible|daif|da.if|weak)/u], ['authentique', /(?<!\p{L})(?:authentique|authentifi|sahih|authentic)/u]], PROPHETE = /(?:le prophete|messager dallah|messager d.allah|hadith du prophete)/;
// Une phrase : les récits, avis et personnes qu'elle nomme, puis ce que le graphe en sait. sujet : le récit dont parle la phrase quand elle n'en nomme aucun.
export function controler(phrase, sujet = null) {
  const t = plat(phrase).replace(/ab[ou]{1,2}.{0,2}[uo]mar (?=ibn .?abd al-barr)/g, ''), rapporteur = RAPPORTE.exec(t)?.[0] || '', nomme = n => [n.nom, ...(n.autres || [])].some(x => mot(t, x)), objets = G.noeuds.filter(n => n.signes?.some(s => t.includes(plat(s)))), personnes = G.noeuds.filter(n => /savant|compagnon/.test(n.type) && nomme(n)).filter((n, _, l) => !l.some(m => m !== n && m.nom.includes(n.nom) && m.nom !== n.nom)), O = objets.length ? objets : sujet && N.has(sujet) && /^\W*(?:ce|cette|le meme) (?:recit|hadith|version|parole|avis)|^\W*il (?:a ete|est) /.test(t) ? [N.get(sujet)] : [], R = G.relations, l = [];
  const d = DEGRES.filter(([, r]) => r.test(t)).map(x => x[0]);
  if (d.length) for (const o of O.filter(o => /hadith|recit|formulation/.test(o.type))) { const c = R.filter(r => r.de === o.id && r.classement); if (!c.length) l.push({ etat: 'inconnu', quoi: `aucun degré rapporté pour « ${o.nom} » dans le graphe`, sujet: o.id }); else for (const p of personnes) { const r = c.find(r => r.vers === p.id); if (!r) l.push({ etat: 'inconnu', quoi: `aucun degré donné par ${p.nom}`, sujet: o.id }); else if (d.length === 1 && r.classement !== d[0]) l.push({ etat: 'contredit', quoi: `${p.nom} : ${r.classement}, pas ${d[0]}`, ref: r.ref, sujet: o.id }); else l.push({ etat: 'conforme', ref: r.ref, sujet: o.id }); } }
  if (!d.length) for (const o of O) { const c = R.filter(r => r.de === o.id && ['attribue_a', 'rapporte_par'].includes(r.type)); for (const p of personnes.filter(p => !/savants/.test(p.type) && !(rapporteur && [p.nom, ...(p.autres || [])].some(x => mot(rapporteur, x)) && personnes.length > 1))) { if (c.some(r => r.vers === p.id)) l.push({ etat: 'conforme', ref: c.find(r => r.vers === p.id).ref, sujet: o.id }); else if (c.length && !R.some(r => r.de === o.id && r.type === 'cite_dans' && R.some(e => e.de === r.vers && e.vers === p.id))) l.push({ etat: 'contredit', quoi: `« ${o.nom} » est attribué à ${c.map(r => N.get(r.vers).nom).join(', ')}, pas à ${p.nom}`, ref: c[0].ref, sujet: o.id }); } if (PROPHETE.test(t) && /Compagnon/.test(o.nature || '')) l.push({ etat: 'contredit', quoi: `« ${o.nom} » : ${o.nature}`, sujet: o.id }); if (/a dit|parole|hadith/.test(t) && PROPHETE.test(t) && o.type === 'formulation') l.push({ etat: 'inconnu', quoi: `« ${o.nom} » : ${o.nature}`, sujet: o.id }); }
  return { objets: O.map(o => o.id), avis: l, bloquer: l.some(x => x.etat !== 'conforme') };
}
export const ESSAIS = JSON.parse(readFileSync(new URL('./essais.json', import.meta.url), 'utf8')).cas;
export async function mesurer() {
  const V = await import('../../api/_verifier.js'), { contexteDe } = await import('../qualite/contresens/banc.mjs'), l = [];
  for (const x of ESSAIS) { const K = await contexteDe(x.t, 'fr'), A0 = await V.analyser(x.t, K), sans = A0.U.some(u => u.t.includes(x.phrase || x.t.slice(0, 30)) && u.fautes.length), g = controler(x.phrase || x.t, x.sujet); l.push({ id: x.id, juste: x.juste, sans_graphe: sans, avec_graphe: sans || g.bloquer, avis: g.avis }); }
  const n = (f, c) => l.filter(x => !x.juste === f && x[c]).length, F = l.filter(x => !x.juste).length; return { bilan: { fautes: F, justes: l.length - F, 'fautes vues par le programme seul': n(true, 'sans_graphe'), 'fautes vues avec le graphe': n(true, 'avec_graphe'), 'justes refusées par le programme seul': n(false, 'sans_graphe'), 'justes refusées avec le graphe': n(false, 'avec_graphe') }, cas: l };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const r = await verifierGraphe(), m = await mesurer(); console.log('nœuds', G.noeuds.length, '· relations', r.length, '· refusées', r.filter(x => x.defaut).map(x => `${x.de} → ${x.vers} : ${x.defaut}`)); console.log(m.bilan); for (const x of m.cas) if (x.juste === x.avec_graphe) console.log(x.id, x.juste ? 'refusée à tort' : 'non vue', JSON.stringify(x.avis)); const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ relations: r, ...m }, null, 1) + '\n'); }
