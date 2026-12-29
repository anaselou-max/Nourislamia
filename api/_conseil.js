// api/_conseil.js — Conseil scientifique المجلس العلمي : ce qu'une personne qualifiée pourra valider, contester, corriger ou retirer. PRÉPARÉ, relié à rien.
// Règles pures, sans base ni réseau. La table est dans supabase/012_conseil.sql, non appliquée. Aucun membre n'existe encore : aucun contenu de l'app n'est validé.
import { createHash } from 'node:crypto';

export const OBJETS = ['passage', 'attribution', 'traduction', 'affirmation', 'reponse'];
export const DECISIONS = ['valider', 'contester', 'corriger', 'retirer', 'retablir'];
// Un contrôle automatique et une décision humaine ne partagent aucun mot
export const ETATS = { ia: 'Contrôlé par programme et par IA, sans relecture humaine', valide: 'Validé par une personne qualifiée nommée', conteste: 'Contesté : à ne pas utiliser avant réponse', corrige: 'Corrigé : une nouvelle version attend sa validation', retire: 'Retiré', perime: 'Validation d’une ancienne version : à refaire' };
export const empreinte = x => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 24);

// Une réponse figée garde tout ce qui permet de la rejuger : son texte exact, ses preuves et leurs éditions, les versions
export function figer({ question, texte, preuves = [], versions = {} }) { const c = { question, texte, preuves, versions }; return Object.freeze({ ...c, empreinte: empreinte(c) }); }

// Vérifie une décision avant de l'ajouter. Rend la décision propre, ou lève une erreur qui dit pourquoi.
export function decider(d, membres) {
  const refuser = m => { throw new Error('décision refusée : ' + m); }, p = membres.get(d.membre);
  if (!OBJETS.includes(d.objet)) refuser('objet inconnu'); if (!DECISIONS.includes(d.decision)) refuser('décision inconnue'); if (!d.ref || !d.empreinte) refuser('référence ou empreinte absente');
  if (!p) refuser('personne inconnue du Conseil'); if (p.genre !== 'humain') refuser('un programme ou une IA ne décide jamais'); if (!p.actif || !p.identite_verifiee || !p.qualification) refuser('identité ou qualification non établie');
  if (d.decision !== 'valider' && !String(d.motif || '').trim()) refuser('motif absent'); if (d.decision === 'corriger' && !d.nouvelle_empreinte) refuser('nouvelle version absente');
  if (d.decision === 'valider' && p.domaines && !p.domaines.includes(d.domaine)) refuser('hors du domaine de cette personne');
  return { objet: d.objet, ref: d.ref, empreinte: d.empreinte, decision: d.decision, membre: d.membre, domaine: d.domaine || '', motif: String(d.motif || '').trim().slice(0, 4000), nouvelle_empreinte: d.nouvelle_empreinte || null, le: d.le };
}
// L'état d'un objet, d'après toutes ses décisions, de la plus ancienne à la plus récente. Rien ne s'efface : une décision en suit une autre.
export function etatDe(decisions, actuelle) {
  let e = 'ia', par = null, version = null;
  for (const d of decisions) {
    if (d.decision === 'retirer') { e = 'retire'; par = d; continue; } if (e === 'retire' && d.decision !== 'retablir') continue;      // un retrait tient jusqu'à ce qu'une personne le lève
    if (d.decision === 'retablir') { e = 'ia'; par = null; version = null; } else if (d.decision === 'contester') { e = 'conteste'; par = d; } else if (d.decision === 'corriger') { e = 'corrige'; par = d; version = d.nouvelle_empreinte; }
    else if (d.decision === 'valider') { if (e === 'conteste' && d.membre === par.membre && d.empreinte !== par.empreinte) { /* la même personne lève sa contestation sur une nouvelle version */ } else if (e === 'conteste' && d.membre !== par.membre) continue; e = 'valide'; par = d; version = d.empreinte; }
  }
  if (e === 'valide' && actuelle !== version) e = 'perime'; return { etat: e, dit: ETATS[e], par: par?.membre || null, affichable: !['conteste', 'retire'].includes(e), humain: e === 'valide' };
}
