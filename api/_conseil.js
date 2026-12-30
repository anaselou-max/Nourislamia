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

// ── STRUCTURES 3A ── les gestes prévus pour les spécialistes. Toujours relié à rien ; la table 012 devra être élargie avant tout usage.
export const GESTES = { 'valider une définition': ['definition', 'valider'], 'contester une attribution': ['attribution', 'contester'], 'corriger une traduction': ['traduction', 'corriger'], 'contrôler une édition': ['edition', 'valider'], 'identifier une divergence': ['affirmation', 'diverger'], 'proposer une source': ['source', 'proposer'], 'examiner une lacune': ['lacune', 'examiner'], 'comparer des réponses': ['reponse', 'comparer'], 'consulter les versions': ['*', 'consulter'], 'signaler une erreur critique': ['*', 'signaler'] };
export const OBJETS_PLUS = [...OBJETS, 'definition', 'edition', 'source', 'lacune', 'divergence'], DECISIONS_PLUS = [...DECISIONS, 'diverger', 'signaler'];
// Une décision vise un seul champ d'un seul objet. Signaler ou contester est ouvert à tout membre ; le reste demande son domaine.
export function deciderPlus(d, membres) {
  const refuser = m => { throw new Error('décision refusée : ' + m); }, p = membres.get(d.membre); if (!OBJETS_PLUS.includes(d.objet)) refuser('objet inconnu'); if (!DECISIONS_PLUS.includes(d.decision)) refuser('décision inconnue'); if (!d.champ) refuser('périmètre absent : dire quel champ'); if (!d.ref || !d.empreinte) refuser('référence ou empreinte absente');
  if (!p) refuser('personne inconnue du Conseil'); if (p.genre !== 'humain') refuser('un programme ou une IA ne décide jamais'); if (!p.actif || !p.identite_verifiee || !p.qualification) refuser('identité ou qualification non établie');
  if (!['signaler', 'contester'].includes(d.decision) && !p.domaines?.includes(d.domaine)) refuser('hors du domaine de cette personne'); if (d.decision !== 'valider' && !String(d.motif || '').trim()) refuser('motif absent'); if (d.decision === 'corriger' && !d.nouvelle_empreinte) refuser('nouvelle version absente');
  return Object.freeze({ objet: d.objet, ref: d.ref, champ: d.champ, empreinte: d.empreinte, decision: d.decision, membre: d.membre, domaine: d.domaine || '', motif: String(d.motif || '').trim().slice(0, 4000), gravite: d.decision === 'signaler' ? (d.gravite === 'critique' ? 'critique' : 'mineure') : '', nouvelle_empreinte: d.nouvelle_empreinte || null, le: d.le });
}
// L'état d'un champ. Des avis opposés sur la même version restent côte à côte : le programme ne les compte pas et ne choisit pas.
export function avisDe(decisions, { champ, actuelle }) {
  const l = decisions.filter(d => d.champ === champ), alerte = l.filter(d => d.decision === 'signaler' && d.gravite === 'critique'), levee = a => l.slice(l.indexOf(a) + 1).some(d => d.decision === 'valider' && d.empreinte !== a.empreinte && d.empreinte === actuelle), ouverte = alerte.find(a => !levee(a));
  const derniers = new Map(); for (const d of l) if (['valider', 'diverger', 'contester'].includes(d.decision) && d.empreinte === actuelle) derniers.set(d.membre, d); const avis = [...derniers.values()].map(d => ({ membre: d.membre, decision: d.decision, motif: d.motif, le: d.le })), pour = avis.filter(a => a.decision === 'valider'), autres = avis.filter(a => a.decision !== 'valider');
  if (ouverte) return { etat: 'erreur_critique', affichable: false, humain: false, avis, alerte: { membre: ouverte.membre, motif: ouverte.motif } };
  if (pour.length && autres.length) return { etat: 'desaccord', dit: 'Des spécialistes ne sont pas du même avis : les deux avis sont à montrer', affichable: true, humain: false, avis };
  const e = etatDe(l.filter(d => DECISIONS.includes(d.decision)), actuelle); return { ...e, avis };
}
export function versions(l) { let avant = null; return l.map((x, i) => { const v = Object.freeze({ numero: i + 1, contenu: x, empreinte: empreinte(x), precedente: avant }); avant = v.empreinte; return v; }); }
// Une source proposée reste dehors tant que droits, édition et intégrité ne sont pas établis, puis relus
export function proposer({ titre, auteur, raison, droits = 'inconnu', edition = 'inconnu', integrite = 'inconnu' }) { if (!titre || !auteur || !raison) throw new Error('proposition incomplète'); return { titre, auteur, raison, droits, edition, integrite, admise: false, reste: [...Object.entries({ droits, edition, integrite }).filter(([, v]) => v === 'inconnu').map(([k]) => k), 'relecture humaine'] }; }
// L'ordre dépend du texte seul, pour que le lecteur ne devine pas la version ; la clé se donne après son avis
export function comparer(l) { const F = l.map(({ version, ...x }) => ({ version, f: figer(x) })).sort((a, b) => (a.f.empreinte < b.f.empreinte ? -1 : 1)); return { a_lire: F.map(({ f }, i) => ({ nom: 'Réponse ' + 'ABCDEFGH'[i], question: f.question, texte: f.texte, preuves: f.preuves, empreinte: f.empreinte })), cle: Object.fromEntries(F.map((x, i) => ['Réponse ' + 'ABCDEFGH'[i], x.version])) }; }
