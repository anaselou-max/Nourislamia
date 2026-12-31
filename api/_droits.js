// api/_droits.js — Ce qui peut être envoyé au fournisseur d'IA. La lecture dans l'app n'est jamais concernée.
// NOUR_EXCLURE_IA : « incertains » (tout livre dont le droit d'usage par une IA n'est pas « oui » dans registre.json), ou des livres nommés, séparés par des virgules.
// Vide : rien ne change. Le choix revient au propriétaire (docs/qualite/v2/confidentialite.md).
import { lire } from './_langues.js';
const demande = () => (process.env.NOUR_EXCLURE_IA || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
export async function incertain(id) { const r = await lire('assets/livres/registre.json'), e = Object.hasOwn(r.editions, id) && r.editions[id]; return !e || r.sources[e.s]?.d?.index_ia !== 'oui'; }
export async function transmissible(id) { const l = demande(); return !l.includes(id) && !(l.includes('incertains') && await incertain(id)); }
// Les tafsirs lus en direct sur d'autres sites (Quran.com, QuranEnc) n'ont aucun droit écrit pour l'IA : « incertains » les écarte aussi
export const siteTransmissible = () => !demande().includes('incertains');
