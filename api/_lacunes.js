// api/_lacunes.js — Pourquoi une question reste sans réponse complète. Règles pures, reliées à aucune base : rien n'est enregistré aujourd'hui.
// Une lacune ne contient jamais un mot de la question : un code, un sujet pris dans une liste connue, une discipline, une langue. Une conversation n'ajoute jamais rien au corpus.
import { createHash } from 'node:crypto';
export const CODES = { SOURCE_ABSENTE: 'aucun livre de la bibliothèque ne peut répondre', SOURCE_INCOMPLETE: 'le livre est là, une partie manque', PASSAGE_NON_RETROUVE: 'le sujet est reconnu, aucun passage n’a été retrouvé', CONCEPT_INCONNU: 'le sujet n’est pas dans le dictionnaire', TRADUCTION_INSUFFISANTE: 'le mot manque dans une langue de lecture', ATTRIBUTION_INCERTAINE: 'on ne sait pas avec certitude de qui vient cet avis ou ce récit', DIVERGENCE_NON_DOCUMENTEE: 'les avis d’une école manquent', EDITION_NON_IDENTIFIEE: 'l’édition imprimée du texte est inconnue', DROITS_NON_CONFIRMES: 'le droit de reprendre ce texte n’est pas établi', VALIDATION_HUMAINE_REQUISE: 'une personne qualifiée doit relire', CONTEXTE_UTILISATEUR_INSUFFISANT: 'la personne n’a pas dit ce qui change la réponse' };
// Un sujet est un identifiant du programme, jamais une phrase
const SUJET = /^[a-z][a-z0-9_:~/.-]{1,59}$/, CHAMPS = ['code', 'sujet', 'discipline', 'langue', 'origine', 'preuve', 'priorite'], ORIGINES = ['mesure', 'registre', 'dictionnaire', 'moteur'];
export function fiche(x) {
  for (const k of Object.keys(x)) if (!CHAMPS.includes(k)) throw new Error('lacune refusée : champ interdit ' + k); if (!CODES[x.code]) throw new Error('code inconnu : ' + x.code); if (!SUJET.test(x.sujet || '')) throw new Error('lacune refusée : le sujet n’est pas un identifiant'); const origine = x.origine || 'moteur'; if (!ORIGINES.includes(origine)) throw new Error('lacune refusée : origine ' + origine);
  return { id: 'lac:' + createHash('sha256').update([x.code, x.sujet, x.langue || ''].join('|')).digest('hex').slice(0, 10), code: x.code, sujet: x.sujet, discipline: x.discipline || 'inconnu', langue: x.langue || '', origine, preuve: x.preuve || '', priorite: x.priorite || 3, etat: 'ouverte', nombre: 1 };
}
// Un dossier préparé par _moteur.js → ses lacunes. Le texte de la question n'est jamais lu ici.
export function lacunes(D) {
  const l = [], c = D.compris, langue = ['darija', 'ar'].includes(c.langue) ? c.langue : '', sujetsDe = s => [...(s.sujets || []), ...(c.concepts?.themes || [])].filter(x => SUJET.test(x));
  for (const s of D.sous) if (!s.preuves?.length) { const t = sujetsDe(s); if (t.length) l.push(fiche({ code: 'PASSAGE_NON_RETROUVE', sujet: t[0], discipline: s.d, langue })); else if (!c.vague) l.push(fiche({ code: 'CONCEPT_INCONNU', sujet: 'non-reconnu', discipline: s.d, langue })); }
  if (c.situation?.question) l.push(fiche({ code: 'CONTEXTE_UTILISATEUR_INSUFFISANT', sujet: c.situation.id, discipline: 'fiqh', langue })); else if (c.vague) l.push(fiche({ code: 'CONTEXTE_UTILISATEUR_INSUFFISANT', sujet: 'question-vague', langue }));
  for (const [e, x] of Object.entries(D.ecoles || {})) if (!x.avis?.length) l.push(fiche({ code: 'DIVERGENCE_NON_DOCUMENTEE', sujet: 'ecole:' + e, discipline: 'fiqh', langue })); return l;
}
export function reunir(l) { const M = new Map(); for (const x of l) { const y = M.get(x.id); if (y) y.nombre += x.nombre; else M.set(x.id, { ...x }); } return [...M.values()].sort((a, b) => a.priorite - b.priorite || b.nombre - a.nombre || (a.id < b.id ? -1 : 1)); }
