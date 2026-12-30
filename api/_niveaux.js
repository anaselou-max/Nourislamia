// api/_niveaux.js — Phase 2, préparée et éteinte : une recherche plus large, et trois niveaux de travail selon la question.
// Allumée seulement hors production, avec NOUR_PHASE2=1. En production, ce réglage est ignoré : l'activer demandera un accord et un changement de code.
import { ECOLES, CONSENSUS, voit } from './_lexique.js';
import { versetExiste } from './_livres.js';
export const phase2 = () => process.env.NOUR_PHASE2 === '1' && process.env.VERCEL_ENV !== 'production';
// Le plan de recherche (_planificateur.js), dans le même appel que l'analyse : version d'essai seulement, et jamais essayé avec la vraie IA
// Recherche fondue (_hybride.js) : jusqu'à deux passages de plus par sous-question. Version d'essai seulement ; jamais essayée avec la vraie IA.
export const fondue = () => phase2() && process.env.NOUR_HYBRIDE === '1';
export const planifie = () => phase2() && process.env.NOUR_PLAN === '1';
// Plan complet mesuré en phase 3C (architecture D : plan, puis mots) : un appel à part, relié à la rédaction en phase 4A. Version d'essai seulement.
export const planComplet = () => phase2() && process.env.NOUR_PLAN === 'complet';
// Appels à l'IA au plus, seconde lecture et correction comprises
export const NIVEAUX = { 1: { appels: 2, effort: 'low' }, 2: { appels: 3, effort: 'medium' }, 3: { appels: 5, effort: 'high' } };
// Niveau 1 : la question donne elle-même sa référence, la recherche se fait sans IA. Rend le plan, ou rien.
export async function planSimple(question, sensible) {
  if (sensible || question.length > 160 || Object.values(ECOLES).some(r => voit(r, question)) || voit(CONSENSUS, question)) return null;
  const versets = [...question.matchAll(/(?<![\d:])(\d{1,3})\s?:\s?(\d{1,3})(?![\d:])/g)].map(m => `${+m[1]}:${+m[2]}`).slice(0, 2); for (const v of versets) if (!await versetExiste(v)) return null;
  return versets.length ? { recherches: [], references: [], versets } : null;
}
// Niveau 3 : sujet sensible, avis des écoles, accord des savants, longue question ou demande jugée difficile à la préparation
export const niveauDe = ({ question, sensible, plan }) => (sensible || plan?.difficile || question.length > 700 || Object.values(ECOLES).some(r => voit(r, question)) || voit(CONSENSUS, question) ? 3 : 2);
// Trois profondeurs préparées, sans réglage dans l'app : seule « essentiel » sert aujourd'hui. preuves, contraires, ecoles : passages au plus ; contexte et total : en caractères.
export const PROFONDEURS = {
  essentiel: { preuves: 3, contraires: 1, ecoles: 1, contexte: 2600, total: 26000, longueur: 'courte' },
  approfondi: { preuves: 5, contraires: 2, ecoles: 2, contexte: 4000, total: 48000, longueur: 'développée' },
  chercheur: { preuves: 8, contraires: 3, ecoles: 3, contexte: 6000, total: 90000, longueur: 'complète, avec les références et les divergences entre textes' }
};
