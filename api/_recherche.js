// api/_recherche.js — La recherche en cinq étapes, toujours les mêmes, une seule fois chacune : aucune boucle, aucun appel à l'IA. EXPÉRIMENTALE : reliée à rien en production.
// Large au début, exigeante à la fin. Le plan vient d'ailleurs (_planificateur.js) ; les vecteurs aussi (_sens.js). Chaque étape est chronométrée et peut s'éteindre seule.
import * as A from './_arabe.js';
import * as C from './_corpus.js';
import { demandes } from './_planificateur.js';
import { controler, ABSENCE } from './_pertinence.js';
import * as S from './_sens.js';

export const ETAPES = ['mots', 'sens', 'fusion', 'conditions', 'dossier'];
const uniques = l => [...new Set(l)], K = 60, PROFONDEUR = 40, MAX = 24;
export async function parMots(q, livres, n = PROFONDEUR) { return uniques((await C.chercher([q], { livres, max: n, parLivre: n, seuil: 0, synonymes: false })).pris.map(x => `${x.livre}/${x.u.ref}`)); }
// listes : [[repères du meilleur au moins bon, poids], …]
export function fondre(listes, n = PROFONDEUR) { const T = new Map(); for (const [l, poids] of listes) l.slice(0, PROFONDEUR).forEach((c, i) => T.set(c, (T.get(c) || 0) + poids / (K + i))); return [...T].sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); }
// Chaque texte cherché par le sens, puis les listes fondues. proximite : toujours celle de la question d'origine, jamais celle d'une demande que l'IA a écrite.
export async function parSens(textes, poids, { livres, plonger = S.serviceLocal(), chercher = S.chercher, ...o } = {}) { const V = [], P = new Map(), l = []; for (let i = 0; i < textes.length; i += 4) V.push(...await plonger(textes.slice(i, i + 4))); for (const [i, v] of V.entries()) { const r = await chercher(v, { livres, ...o, max: i ? PROFONDEUR : Infinity }); if (!i) for (const x of r) P.set(x.cle, x.proximite); l.push([r.slice(0, PROFONDEUR).map(x => x.cle), poids[i]]); } return fondre(l).map(cle => ({ cle, proximite: P.get(cle) ?? 0 })); }
// Architecture D de la phase 3C, telle que mesurée : chaque recherche du plan par les mots, sans seuil, puis une seule liste. par : la recherche qui a le mieux placé chaque passage.
export async function parPlan(plan, livres, max = PROFONDEUR) { const l = [], par = new Map(); for (const d of demandes(plan).slice(0, MAX)) { const r = await parMots(d.q, livres); r.forEach((c, i) => { if (!(par.get(c)?.rang <= i)) par.set(c, { q: d.q, rang: i }); }); l.push([r, d.poids]); } return fondre(l, max).map(cle => ({ cle, q: par.get(cle).q })); }
const places = new Map(); async function passage(cle) { const [id, ...r] = cle.split('/'), L = await C.livre(id); if (!places.has(id)) { const m = new Map(); for (const u of L.U) (m.get(u.ref) || m.set(u.ref, []).get(u.ref)).push(u); places.set(id, m); } const l = places.get(id).get(r.join('/')); return l && { cle, livre: id, titre: l[0].titre, t: l.map(u => u.t).join(' '), natures: uniques(l.map(u => u.nature)), L, premiere: l[0], derniere: l.at(-1) }; }
const voisins = p => [p.L.U[p.premiere.i - 1], p.L.U[p.derniere.i + 1]].filter(u => u && u.chapitre === p.premiere.chapitre);

// sens(textes, poids) : une liste [{cle, proximite}], voir parSens, ou rien. Rend le dossier : preuves, passages écartés avec leur raison, et ce qui manque.
export async function adaptative({ question, plan, livres, sens = null, eteintes = [], max = 10 }) {
  const etapes = [], jouer = async (nom, f) => { const d = performance.now(); let r = {}; try { r = eteintes.includes(nom) ? { etat: 'éteinte' } : await f(); } catch (e) { r = { etat: 'en panne' }; } etapes.push({ nom, etat: 'faite', ...r, ms: +(performance.now() - d).toFixed(1) }); };
  const D = demandes(plan).filter(x => A.mots(x.q).length).slice(0, MAX), listes = [], proximites = new Map(); let large = [], P = [], complements = [], dossier = null;
  // 1. Les mots : les recherches du plan, telles quelles
  await jouer('mots', async () => { const l = []; for (const d of D) l.push([await parMots(d.q, livres), d.poids]); const f = fondre(l); listes.push([f, 1]); return { demandes: D.length, trouves: f.length }; });
  // 2. Le sens : pour ce que les mots ne nomment pas
  await jouer('sens', async () => { if (!sens) return { etat: 'absente' }; const l = await sens([question, ...D.map(d => d.q)], [2, ...D.map(d => d.poids)]), avant = new Set(listes.flatMap(x => x[0])); for (const x of l) proximites.set(x.cle, x.proximite); listes.push([l.map(x => x.cle), 1]); return { trouves: l.length, nouveaux: l.filter(x => !avant.has(x.cle)).length }; });
  // 3. Une seule liste, et le texte de chaque passage avec ses voisins du même chapitre
  await jouer('fusion', async () => { large = fondre(listes); P = (await Promise.all(large.map(passage))).filter(Boolean); return { trouves: P.length }; });
  // 4. Ce qui limite la règle : conditions, exceptions, avis opposé. Ajouté à côté, jamais mêlé au classement.
  await jouer('conditions', async () => { const q = uniques([...(plan.conditions || []), ...(plan.exceptions || []), ...(plan.contraires || [])]).slice(0, 3), l = []; for (const x of q) for (const c of (await parMots(x, livres, 5)).slice(0, 5)) { const p = await passage(c); if (p && !P.slice(0, max).some(y => y.cle === c) && controler(p, { plan: { ...plan, sous_questions: [{ recherches: [x] }] } }).garde) l.push({ cle: c, demande: x }); } complements = l.filter((x, i) => l.findIndex(y => y.cle === x.cle) === i).slice(0, 4); return { demandes: q.length, trouves: complements.length }; });
  // 5. Le dossier : seulement ce qui passe le contrôle. Rien ne passe : il reste vide et le dit.
  await jouer('dossier', async () => { const l = P.map(p => ({ cle: p.cle, livre: p.livre, titre: p.titre, t: p.t, ...controler(p, { plan, proximite: proximites.has(p.cle) ? proximites.get(p.cle) : null, voisins: voisins(p).map(u => u.t).join(' ') }) })), preuves = l.filter(x => x.garde).slice(0, max), pris = [...preuves.map(p => p.t + ' ' + p.titre)];
    const manques = (plan.sous_questions || []).filter(s => s.recherches.length && !preuves.some(p => s.recherches.some(q => controler(p, { plan: { sous_questions: [{ recherches: [q] }] } }).garde))).map(s => ({ genre: 'sous-question sans passage', texte: s.texte || s.recherches[0] })); for (const [g, k] of [['condition', 'conditions'], ['exception', 'exceptions']]) for (const x of preuves.length ? uniques((plan[k] || []).filter(q => !preuves.some(p => p[k].find(y => y.q === q)?.vue))) : []) manques.push({ genre: g + ' cherchée, non trouvée', texte: x });
    // Un sujet que le plan dit récent : ces livres anciens n'en donnent pas la règle. Ce qui ressemble est rangé à part, jamais présenté comme une preuve.
    if (plan.recent) { dossier = { preuves: [], analogies: preuves, complements, ecartes: l.filter(x => !x.garde).map(({ t, ...x }) => x), manques, a_verifier: plan.premisse || '', absence: ABSENCE }; return { trouves: 0, analogies: preuves.length, ecartes: l.length - preuves.length }; }
    dossier = { preuves, analogies: [], complements, ecartes: l.filter(x => !x.garde).map(({ t, ...x }) => x), manques, a_verifier: plan.premisse || '', absence: preuves.length ? '' : ABSENCE }; return { trouves: preuves.length, ecartes: l.length - preuves.length }; });
  return { etapes, large, dossier: dossier || { preuves: [], analogies: [], complements: [], ecartes: [], manques: [], a_verifier: '', absence: ABSENCE } };
}
