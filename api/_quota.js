// api/_quota.js — Compte les demandes. Avec la clé secrète Supabase, le compte est partagé par tous les serveurs.
// Sans elle (ou si la base ne répond pas), chaque serveur compte seul : protection partielle seulement.
import { createHmac } from 'node:crypto';

const JOUR = 86400, MINUTE = 60;
const nombre = (nom, defaut) => { const n = parseInt(process.env[nom], 10); return n >= 0 ? n : defaut; };

// Une adresse IPv6 désigne un appareil : on compte par réseau (/64), sinon il suffirait d'en changer
export function reseau(ip) {
  ip = String(ip || '').trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/, '');
  if (!ip.includes(':')) return ip || 'inconnue';
  const [g, d] = ip.split('::'), a = g ? g.split(':') : [], b = d ? d.split(':') : [];
  const tout = d === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return tout.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}

// L'adresse n'est jamais enregistrée : seulement une empreinte
function empreinte(ip) {
  const sel = process.env.SUPABASE_SECRET_KEY || process.env.ANTHROPIC_API_KEY || '';
  return createHmac('sha256', sel).update(reseau(ip)).digest('hex').slice(0, 32);
}

export function regles({ mode, ip, userId }) {
  const qui = userId ? 'u:' + userId : 'v:' + empreinte(ip);
  const parJour = mode === 'translate'
    ? nombre('LIMIT_TRANSLATE_DAY', 60)
    : userId ? nombre('LIMIT_ACCOUNT_DAY', 40) : nombre('LIMIT_GUEST_DAY', 15);
  return [
    { nom: 'minute', cle: 'min:' + qui, max: nombre('LIMIT_MINUTE', 6), duree: MINUTE },
    { nom: 'jour', cle: mode + ':' + qui, max: parJour, duree: JOUR },
    { nom: 'total', cle: 'total', max: nombre('LIMIT_TOTAL_DAY', 500), duree: JOUR }
  ];
}

const memoire = new Map();
export function prendreEnMemoire(liste, maintenant = Date.now()) {
  if (memoire.size > 5000) for (const [k, v] of memoire) if (v.fin <= maintenant) memoire.delete(k);
  const cases = liste.map(r => {
    const debut = Math.floor(maintenant / 1000 / r.duree) * r.duree, id = r.cle + '@' + debut;
    return { r, id, v: memoire.get(id) || { n: 0, fin: (debut + r.duree) * 1000 } };
  });
  const plein = cases.find(c => c.v.n >= c.r.max);
  if (plein) return plein.r.nom;
  for (const c of cases) { c.v.n++; memoire.set(c.id, c.v); }
  return null;
}

let averti = false;
// Renvoie null si la demande passe, sinon le nom de la limite atteinte
export async function prendre(liste) {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const cle = (process.env.SUPABASE_SECRET_KEY || '').trim();
  if (url && cle) {
    try {
      const headers = { 'Content-Type': 'application/json', apikey: cle };
      if (!cle.startsWith('sb_')) headers.Authorization = 'Bearer ' + cle;      // ancienne clé service_role
      const r = await fetch(url + '/rest/v1/rpc/nour_quota_take', {
        method: 'POST', headers, body: JSON.stringify({ p_rules: liste }), signal: AbortSignal.timeout(3000)
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { console.error('[quota] base injoignable, comptage local :', e.message); }
  } else if (!averti) { averti = true; console.warn('[quota] SUPABASE_SECRET_KEY absente : comptage local, protection partielle'); }
  return prendreEnMemoire(liste);
}
