// api/_langues.js — Langues côté serveur : les mêmes fichiers que la page (langues.js, langues/, contenus/commun.json).
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import '../langues.js';

export const N = globalThis.NOUR_LANGUES;
export const LANGUES = N.CODES;
// En production, seules les langues publiées sont servies ; l'aperçu et les tests ont aussi celles qui attendent une relecture
export const admise = c => typeof c === 'string' && N.connue(c) && (N.publiee(c) || process.env.VERCEL_ENV !== 'production');

const memoire = new Map();
export function lire(fichier) {
  if (!memoire.has(fichier)) memoire.set(fichier, readFile(join(process.cwd(), fichier), 'utf8').then(JSON.parse).catch(e => { memoire.delete(fichier); throw e; }));
  return memoire.get(fichier);
}
// Textes d'une langue, ou de sa langue de secours tant qu'elle n'est pas traduite ; un texte isolé qui manque reste en français
export const textes = async c => {
  const l = N.disponible('textes', c);
  return l === 'fr' ? lire('langues/fr.json') : N.fondre(await lire('langues/fr.json'), await lire(`langues/${l}.json`));
};
// Message d'erreur montré au lecteur, dans sa langue
export async function message(c, code) {
  try { return (await textes(c)).serveur[code]; } catch (e) { console.error('[langues]', e.message); return 'Service indisponible.'; }
}
