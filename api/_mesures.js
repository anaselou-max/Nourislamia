// api/_mesures.js — Mesure chaque travail de l'IA : modèle réellement servi, jetons, durées, preuves, coût.
// Jamais une question, une réponse, un nom, une adresse, un compte ni un thème : la liste CHAMPS est la seule qui sorte d'ici.
import { AsyncLocalStorage } from 'node:async_hooks';
import { cout, depenser, limites, enBase } from './_couts.js';
import { base } from './_quota.js';

const fil = new AsyncLocalStorage();
export const suivi = () => fil.getStore();
export const CHAMPS = ['mode', 'langue', 'version', 'niveau', 'modeles', 'appels', 'jetons_entree', 'jetons_cache', 'jetons_sortie', 'ms_total', 'ms_etapes', 'sources_trouvees', 'sources_citees', 'statuts', 'corrections', 'retirees', 'abstention', 'resultat', 'cout_micro_usd'];

export function creerSuivi({ mode, langue = '', plafond = {} } = {}) {
  const L = { ...limites(), ...plafond }, debut = performance.now(), appels = [], etapes = {}; let clos = false;
  const s = {
    mode, langue, version: '', niveau: 0, sources_trouvees: 0, sources_citees: 0, statuts: {}, corrections: 0, retirees: 0, abstention: false, appels, etapes, limites: L,
    total: () => appels.reduce((t, a) => ({ entree: t.entree + a.entree, cache: t.cache + a.cache, ecriture: t.ecriture + a.ecriture, sortie: t.sortie + a.sortie, usd: t.usd + a.usd }), { entree: 0, cache: 0, ecriture: 0, sortie: 0, usd: 0 }),
    reste: () => Math.max(0, L.appels - appels.length),
    // Une correction n'aide que si elle peut être relue : elle renvoie tout le dossier, plus la première réponse. Au-delà de la limite, elle serait payée puis jetée (essai du 30/12/2026, Q12).
    relisible() { const r = appels.findLast(a => a.role === 'reponse'); if (!r) return true; const t = s.total(); return t.entree + t.cache + t.ecriture + t.sortie + (r.entree + r.cache + r.ecriture) * 1.05 + r.sortie < L.jetons && t.usd + r.usd * 1.1 < L.question; },
    // Demandé avant chaque appel payant : au-delà d'une limite, l'appel ne part pas
    // Essai payant (version d'essai seulement) : un appel ne part que si son coût le plus élevé possible tient encore dans le plafond ; un appel sans facture lisible compte pour ce maximum
    plafond: 0, engage: () => appels.reduce((t, a) => t + (['end_turn', 'max_tokens', 'refusal', 'stop_sequence'].includes(a.motif) ? a.usd : a.pire || 0), 0),
    permettre(pire = 0) { if (s.plafond && s.engage() + pire > s.plafond) throw Object.assign(new Error('plafond de l\'essai atteint'), { budget: true, gratuit: !appels.length }); const t = s.total(); if (appels.length >= L.appels || t.entree + t.cache + t.ecriture + t.sortie >= L.jetons || t.usd >= L.question) throw Object.assign(new Error('limite de la demande atteinte'), { budget: true, gratuit: !appels.length }); },
    ouvrir(role, modele) { const a = { role, modele, entree: 0, cache: 0, ecriture: 0, sortie: 0, usd: 0, ms: 0, motif: '' }, d = performance.now(); appels.push(a); return { usage: (m, u) => compter(a, m, u), fin: motif => { a.ms = Math.round(performance.now() - d); if (motif) a.motif = motif; } }; },
    async etape(nom, f) { const d = performance.now(); try { return await f(); } finally { etapes[nom] = (etapes[nom] || 0) + Math.round(performance.now() - d); } },
    // Une seule ligne, faite des seuls champs permis ; rend cette ligne
    async finir(resultat) {
      if (clos) return null; clos = true; const t = s.total(), l = { mode: s.mode, langue: s.langue, version: s.version, niveau: s.niveau, modeles: [...new Set(appels.map(a => a.modele))].join(','), appels: appels.length, jetons_entree: t.entree + t.ecriture, jetons_cache: t.cache, jetons_sortie: t.sortie, ms_total: Math.round(performance.now() - debut), ms_etapes: etapes, sources_trouvees: s.sources_trouvees, sources_citees: s.sources_citees, statuts: s.statuts, corrections: s.corrections, retirees: s.retirees, abstention: s.abstention, resultat, cout_micro_usd: Math.round(t.usd * 1e6) };
      if (appels.length) { console.info('[mesure]', JSON.stringify(l)); await depenser(t.usd); if (enBase()) await base('nour_mesures', { corps: l, headers: { Prefer: 'return=minimal' } }).catch(e => console.error('[mesure] non gardée :', e.message)); }
      return l;
    }
  };
  return s;
}
// usage.iterations dit chaque essai et son modèle quand un modèle de secours a repris la demande ; sinon les totaux suffisent
function compter(a, modele, u) {
  if (!u) return; const lire = x => ({ entree: x.input_tokens || 0, cache: x.cache_read_input_tokens || 0, ecriture: x.cache_creation_input_tokens || 0, sortie: x.output_tokens || 0 });
  if (modele) a.modele = modele; const it = Array.isArray(u.iterations) ? u.iterations.filter(x => x && (x.input_tokens || x.output_tokens)) : [];
  if (it.length) { const l = it.map(x => [x.model || a.modele, lire(x)]); for (const k of ['entree', 'cache', 'ecriture', 'sortie']) a[k] = l.reduce((t, [, x]) => t + x[k], 0); a.usd = l.reduce((t, [m, x]) => t + cout(m, x), 0); return; }
  const n = lire(u); for (const k of ['entree', 'cache', 'ecriture', 'sortie']) a[k] = Math.max(a[k], n[k]); a.usd = cout(a.modele, a);      // les nombres du flux sont cumulés : le plus grand est le dernier
}
export async function mesurer(infos, f) { const s = creerSuivi(infos); return fil.run(s, async () => { try { return await f(s); } finally { await s.finir('interrompu').catch(() => {}); } }); }
