// api/_niveaux.js — Phase 2, préparée et éteinte : une recherche plus large, et trois niveaux de travail selon la question.
// Allumée seulement hors production, avec NOUR_PHASE2=1. En production, ce réglage est ignoré : l'activer demandera un accord et un changement de code.
import { ECOLES, CONSENSUS, voit } from './_lexique.js';
import { versetExiste } from './_livres.js';
export const phase2 = () => process.env.NOUR_PHASE2 === '1' && process.env.VERCEL_ENV !== 'production';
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
