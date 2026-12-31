// api/_nonresolues.js — Registre des questions scientifiques non résolues : ce qu'une personne qualifiée pourrait éclairer. Relié à rien, aucune base, personne n'est contacté.
// Aucune situation personnelle n'y entre. Aucun statut ne dit « validée » : une personne agit sur un passage précis, jamais sur une réponse entière.
import { createHash } from 'node:crypto';
import { plat } from './_lexique.js';
import { CODES } from './_lacunes.js';

export const STATUTS = { ouverte: 'Personne ne l’a encore examinée', 'en examen': 'Une personne nommée a commencé', 'avis partagés': 'Des spécialistes ne disent pas la même chose', close: 'Une personne nommée l’a close, avec son motif' };
export const COMPETENCES = { mustalah: 'spécialiste de la science du hadith', hadith: 'spécialiste du hadith (takhrij et jugement)', fiqh: 'juriste formé dans l’école concernée', tafsir: 'spécialiste du tafsir', langue: 'traducteur qui connaît la discipline', edition: 'spécialiste des manuscrits et des éditions', inconnu: 'à déterminer' };
export const GESTES = { 'ajouter une référence': 'reference', 'corriger une définition': 'definition', 'identifier une divergence': 'divergence', 'ajouter une exception': 'exception', 'signaler une erreur': 'erreur', 'contester une attribution': 'attribution', 'valider un passage': 'passage' };
const CHAMPS = ['concept', 'discipline', 'source_manquante', 'difficulte', 'documents', 'question', 'priorite'];
// Une question se garde seulement si elle ne raconte la vie de personne : ni « je », ni proche, ni date, ni contact, ni nom suivi d'une initiale
const PERSONNEL = /(?:^| )(?:je|j|moi|mon|ma|mes|nous|notre|nos|i|im|my|me|our|we|saya|aku|suami|istri|انا|عندي|زوجي|زوجتي|ابي|امي|ابني|بنتي|اخي|اختي|طلقني|طلقت|خاصني|ديالي|نعاود|میں|میرا|میری|میرے|ميں|ميرا|ميري|ميرے)(?= |$)/u, IDENTIFIANT = /@|\d{6,}|\b\d{1,2} (?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)|\p{Lu}\p{Ll}+ \p{Lu}\./u;
export function ouvrir(x) {
  const refuser = m => { throw new Error('question refusée : ' + m); }; for (const k of Object.keys(x)) if (!CHAMPS.includes(k)) refuser('champ interdit ' + k); if (!/^[a-z][a-z0-9_:~/.-]{1,59}$/.test(x.concept || '')) refuser('le concept n’est pas un identifiant'); if (!CODES[x.difficulte]) refuser('difficulté inconnue');
  const q = String(x.question || '').trim().slice(0, 300); if (IDENTIFIANT.test(q) || IDENTIFIANT.test(plat(q))) refuser('un identifiant s’y trouve'); if (PERSONNEL.test(' ' + plat(q.replace(/['’ʼ]/g, ' ')).replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ')) refuser('situation personnelle'); const d = COMPETENCES[x.discipline] ? x.discipline : 'inconnu', documents = (x.documents || []).filter(k => /^[a-z]+\/[\d:~]+$/.test(k));
  return Object.freeze({ id: 'nr:' + createHash('sha256').update([x.concept, x.difficulte, d].join('|')).digest('hex').slice(0, 10), concept: x.concept, discipline: d, source_manquante: x.source_manquante || 'inconnue', difficulte: x.difficulte, dit: CODES[x.difficulte], documents, question: q, priorite: [1, 2, 3].includes(x.priorite) ? x.priorite : 3, competence: COMPETENCES[d], statut: 'ouverte', gestes: Object.freeze([]) });
}
// Du moteur au registre : un code et un sujet, jamais les mots du lecteur
export const depuisLacunes = l => l.map(x => ouvrir({ concept: x.sujet, discipline: x.discipline, difficulte: x.code, priorite: x.priorite, documents: [], question: '' }));
export function agir(q, g, membres) {
  const refuser = m => { throw new Error('geste refusé : ' + m); }, p = membres.get(g.membre); if (!GESTES[g.geste]) refuser('geste inconnu'); if (!p) refuser('personne inconnue du Conseil'); if (p.genre !== 'humain') refuser('un programme ou une IA n’agit jamais'); if (!p.actif || !p.identite_verifiee || !p.qualification) refuser('identité ou qualification non établie');
  if (!String(g.motif || '').trim()) refuser('motif absent'); if (g.geste === 'valider un passage' && !/^[a-z]+\/[\d:~]+$/.test(g.cible || '')) refuser('dire quel passage précis'); if (!['signaler une erreur', 'contester une attribution'].includes(g.geste) && !p.domaines?.includes(q.discipline)) refuser('hors du domaine de cette personne');
  return Object.freeze({ ...q, statut: 'en examen', gestes: Object.freeze([...q.gestes, Object.freeze({ geste: g.geste, sur: GESTES[g.geste], cible: g.cible || '', membre: g.membre, motif: String(g.motif).trim().slice(0, 4000), le: g.le })]) });
}
