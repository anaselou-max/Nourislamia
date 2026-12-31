// api/_nommes.js — Ouvrir vraiment les livres que le plan nomme. Sans IA, une seule passe par livre et une relance au plus.
// Phase 4A : le plan nommait le bon livre et le moteur n'en ouvrait qu'un passage, ou aucun ; 15 passages utiles ont manqué.
// Un livre inconnu, retiré ou dont les droits ne sont pas établis n'est pas consulté : la trace le dit, et ce n'est jamais « ce livre n'en parle pas ».
import * as C from './_corpus.js';
import * as A from './_arabe.js';
import { demandes } from './_planificateur.js';
import { unFonds } from './_livres.js';
import { identite } from './_references.js';
import { contexteCible } from './_version.js';

// Réglés sur les plans de la phase 3C (113 recherches dans un livre nommé, docs/qualite/v7/recherche-3c.json), pas sur les passages manqués de la 4A
export const TETE = 3, MIN_LIVRE = 5, MAX_LIVRE = 7, PLACE = 26000;        // passages de tête ; au moins, au plus par livre ; place à part, en caractères, pour que ces livres ne chassent pas ce qui est déjà trouvé
// Le passage qui porte mot pour mot l'expression attendue, trouvé puis écarté faute de place : en 4C, l'un d'eux répondait à la question. Il a une petite place à part, la taille moyenne des commentaires inutiles retirés (2 836 caractères), et ne chasse rien.
export const RESERVE = 3000;
const ASSEZ = C.REGLAGES.seuil, ENTIERE = .95, K = 60;

// Deux classements qui ne se trompent pas aux mêmes endroits : la somme des ressemblances (un passage très proche d'une seule demande monte), et la fusion des rangs (un passage souvent bien placé monte)
const parForce = l => { const T = new Map(); for (const [r, poids] of l) { const vus = new Set(); for (const x of r) if (!vus.has(x.cle)) { vus.add(x.cle); T.set(x.cle, (T.get(x.cle) || 0) + poids * x.p * x.p); } } return [...T].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
const parRang = l => { const T = new Map(); for (const [r, poids] of l) [...new Set([...r].sort((a, b) => b.c - a.c).map(x => x.cle))].slice(0, 40).forEach((k, i) => T.set(k, (T.get(k) || 0) + poids / (K + i))); return [...T].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
const tresser = L => { const r = []; for (let i = 0; i < 40; i++) for (const l of L) if (l[i] && !r.includes(l[i])) r.push(l[i]); return r; };

// L'ordre des passages d'un livre pour un plan : trois de tête d'après tout le plan ; puis le premier de chaque sous-question prise seule, pour qu'aucune ne soit noyée ; puis le premier
// des recherches de limite (condition, exception, avis opposé), car une règle ne vaut qu'avec elles. nombre : combien de passages cela fait.
export async function classer(id, plan, { synonymes = false } = {}) {
  const L = await C.livre(id), M = new Map(), lire = async q => { if (!M.has(q)) M.set(q, (await C.noter(L, q, { synonymes })).map(x => ({ cle: `${id}/${x.u.ref}`, u: x.u, p: x.pertinence, c: C.classement(x) }))); return M.get(q); };
  const D = demandes(plan), tout = []; for (const d of D) tout.push([await lire(d.q), d.poids]); const parSous = []; for (const s of plan.sous_questions || []) { const l = []; for (const q of s.recherches) l.push([await lire(q), 1]); if (l.length) parSous.push(parForce(l)); }
  const bornes = []; for (const q of [...(plan.conditions || []), ...(plan.exceptions || []), ...(plan.contraires || [])]) bornes.push([await lire(q), 1]);
  const a = tresser([parForce(tout), parRang(tout)]), tete = a.slice(0, TETE), neuf = l => { const x = l.find(k => !tete.includes(k)); if (x && !l.slice(0, 1).some(k => tete.includes(k))) tete.push(x); }; parSous.forEach(neuf); if (bornes.length) neuf(parForce(bornes));
  const exactes = new Set(); for (const q of plan.expressions || []) { const x = [...await lire(q)].sort((a, b) => b.c - a.c)[0]; if (x?.p >= ENTIERE && A.mots(q).length >= 2) exactes.add(x.cle); if (x?.p >= ENTIERE && !tete.includes(x.cle)) tete.push(x.cle); }      // la suite de mots attendue par le plan est là, presque entière
  const nombre = Math.max(MIN_LIVRE, Math.min(MAX_LIVRE, tete.length)), ordre = [...new Set([...tete, ...a])], meilleur = new Map();
  for (const [q, r] of M) for (const x of r) if (!(meilleur.get(x.cle)?.p >= x.p)) meilleur.set(x.cle, { ...x, q });
  return { nombre, exactes, ordre: ordre.map(k => meilleur.get(k)), vus: meilleur.size, requetes: D.map(d => d.q) };
}

// L'état d'un livre nommé, lu au registre avant toute recherche
export async function etat(id) {
  const f = await unFonds(), o = await C.fiche(id), e = Object.hasOwn(f.registre.editions, id); if (!o && !e) return { ouvrage: id, identifiant: null, statut: 'absent de la bibliothèque', autorise: false };
  const identifiant = o?.edition || `${id}@${f.registre.editions[id].h}`; if (f.retires.has(id)) return { ouvrage: id, identifiant, statut: 'retiré', autorise: false };
  if (await C.generable(id)) return { ouvrage: id, identifiant, statut: o.completude.startsWith('complet') ? 'texte sans partie manquante connue, jamais comparé à un imprimé' : `${o.completude.startsWith('incomplet') ? 'texte incomplet' : o.completude} : ` + (typeof o.parties_absentes === 'string' ? o.parties_absentes : 'parties manquantes'), autorise: true };
  return { ouvrage: id, identifiant, statut: o && !o.connecte ? 'lisible dans l’app, non relié à la recherche' : 'droit de transmission à l’IA non établi', autorise: false };
}

// Rend les passages à transmettre, et une ligne de trace par livre et par sous-question
export async function ouvrirLesNommes(plan, { parLivre = MAX_LIVRE } = {}) {
  const trace = [], choix = [], sous = plan.sous_questions?.length ? plan.sous_questions : [{ texte: '', recherches: demandes(plan).map(d => d.q) }], concept = (plan.concepts || []).filter(c => c.role === 'principal').map(c => c.arabe).join(' ; ');
  for (const id of new Set(plan.ouvrages || [])) {
    const e = await etat(id), ligne = (i, o) => { const t = { sous_question: i + 1, concept, ...e, requetes: [], resultats: 0, selectionnes: [], transmis: [], rejets: [], absence: '', ...o }; trace.push(t); return t; };
    if (!e.autorise) { sous.forEach((s, i) => ligne(i, { absence: 'livre non consulté : ' + e.statut })); continue; }
    let r = await classer(id, plan), relance = false; if (!r.ordre.some(x => x.p >= ASSEZ)) { r = await classer(id, plan, { synonymes: true }); relance = true; }      // une relance, avec les synonymes contrôlés ; jamais deux
    const bons = []; for (const x of r.ordre) { if (bons.length >= Math.min(parLivre, r.nombre)) break; if (x.p < ASSEZ) continue; const c = await identite(x.cle); if (!c.resolue) { ligne(0, { rejets: [{ passage: x.cle, cause: 'référence non résolue : ' + c.cause }] }); continue; } bons.push(x); }
    const de = x => { const i = sous.findIndex(s => s.recherches.includes(x.q)); return i < 0 ? 0 : i; };
    sous.forEach((s, i) => { const miens = bons.filter(x => de(x) === i), t = ligne(i, { requetes: i ? s.recherches : r.requetes.filter(q => !sous.slice(1).some(y => y.recherches.includes(q))), resultats: r.vus, relance, selectionnes: miens.map(x => x.cle) });
      if (!i) t.rejets = r.ordre.slice(0, 15).filter(x => !bons.includes(x)).map(x => ({ passage: x.cle, cause: x.p < ASSEZ ? 'ressemblance trop faible' : 'moins bien classé' }));
      if (!bons.length) t.absence = 'rien d’assez proche avec ces mots ; cela ne dit pas que le livre n’en parle pas'; else if (!miens.length) t.absence = 'aucun passage propre à cette sous-question ; voir les autres'; choix.push(...miens.map(x => ({ livre: id, u: x.u, cle: x.cle, q: x.q, pertinence: Math.round(x.p * 100) / 100, sous: i, rang: bons.indexOf(x), ...(contexteCible() && r.exactes.has(x.cle) && { exacte: true }), trace: t }))); });
  }
  return { choix: choix.sort((a, b) => a.rang - b.rang), trace };      // si la place manque, chaque livre garde d'abord ses meilleurs passages
}
// Une page imprimée peut commencer au milieu d'un cas : la page d'avant vient avec elle si elle ne finit pas sa phrase
export function avantCoupe(L, u) { const p = L.U[u.i - 1]; return p && p.ouverte && p.chapitre === u.chapitre && !/^\s*(?:باب|كتاب|فصل)/.test(A.fine(u.t)) ? p : null; }
