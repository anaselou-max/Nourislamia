// api/_couts.js — Ce que coûte l'IA, et ce qui l'arrête. Aucun texte, aucun compte : seulement des nombres.
// Tarifs officiels en dollars par million de jetons, lus le 28/12/2026 sur platform.claude.com/docs/en/about-claude/pricing. À relire à chaque changement de modèle.
import { base } from './_quota.js';

export const TARIFS = {
  'claude-sonnet-5-6': { entree: 2, ecriture: 2.5, cache: .1, sortie: 10 },
  'claude-sonnet-5-5': { entree: 2, ecriture: 2.5, cache: .1, sortie: 10 },
  'claude-sonnet-5': { entree: 2, ecriture: 2.5, cache: .2, sortie: 10 },
  'claude-opus-5-6': { entree: 4, ecriture: 5, cache: .2, sortie: 20 }
};
const INCONNU = TARIFS['claude-opus-5-6'];                  // un modèle absent de la liste est compté au tarif le plus haut, jamais oublié
export const cout = (modele, u) => { const t = TARIFS[modele] || INCONNU; return (u.entree * t.entree + u.ecriture * t.ecriture + u.cache * t.cache + u.sortie * t.sortie) / 1e6; };

const nombre = (nom, defaut) => { const n = parseFloat(process.env[nom]); return n >= 0 ? n : defaut; };
// Une question : 5 appels au plus, correction comprise. Une journée : de quoi répondre aux 500 questions déjà permises, pas davantage.
export const limites = () => ({ appels: nombre('LIMIT_APPELS_QUESTION', 5), jetons: nombre('LIMIT_JETONS_QUESTION', 150000), question: nombre('LIMIT_COUT_QUESTION', .6), jour: nombre('LIMIT_COUT_JOUR', 60), mois: nombre('LIMIT_COUT_MOIS', 600) });

// ── DÉPENSE DU JOUR ET DU MOIS ── partagée par tous les serveurs si la migration 011 est appliquée et NOUR_MESURES vaut 1 ; sinon chaque serveur compte la sienne (protection partielle)
export const enBase = () => process.env.NOUR_MESURES === '1' && !!process.env.SUPABASE_SECRET_KEY;
const local = { jour: ['', 0], mois: ['', 0] }, dits = new Set();
const periodes = (d = new Date()) => ({ jour: d.toISOString().slice(0, 10), mois: d.toISOString().slice(0, 7) });
function ajouterIci(usd) { const p = periodes(); for (const k of ['jour', 'mois']) { if (local[k][0] !== p[k]) local[k] = [p[k], 0]; local[k][1] += usd; } return { jour: local.jour[1], mois: local.mois[1] }; }
export function alerter(d) {
  const L = limites(), p = periodes(); let haut = 0;
  for (const k of ['jour', 'mois']) for (const s of [50, 80, 100]) if (L[k] && d[k] >= L[k] * s / 100) { haut = Math.max(haut, s); const c = k + p[k] + s; if (!dits.has(c)) { dits.add(c); console.error(`[couts] alerte : ${s} % du budget du ${k} (${d[k].toFixed(2)} $ sur ${L[k]} $)`); } }
  return haut;
}
export async function depenser(usd) {
  let d = ajouterIci(usd);
  if (enBase()) try { const r = await base('rpc/nour_depense_ajouter', { corps: { p_micro: Math.round(usd * 1e6) } }); d = { jour: r.jour / 1e6, mois: r.mois / 1e6 }; } catch (e) { console.error('[couts] dépense non partagée :', e.message); }
  alerter(d); return d;
}
// Vrai si le budget est atteint : plus aucun appel payant ne part
export async function plafondAtteint() {
  let d = ajouterIci(0); const L = limites();
  if (enBase()) try { const r = await base('rpc/nour_depense_ajouter', { corps: { p_micro: 0 } }); d = { jour: r.jour / 1e6, mois: r.mois / 1e6 }; } catch (e) { console.error('[couts] dépense illisible :', e.message); }
  return d.jour >= L.jour || d.mois >= L.mois;
}
export const oublierDepense = () => { local.jour = ['', 0]; local.mois = ['', 0]; dits.clear(); };      // pour les tests
