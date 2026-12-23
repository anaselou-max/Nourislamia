// api/_quota.js — Compte les demandes. Avec la clé secrète Supabase, le compte est partagé par tous les serveurs.
// Sans elle, les questions des comptes sont refusées ; le reste est compté par chaque serveur (protection partielle).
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

// Ni l'adresse ni l'email ne sont enregistrés : seulement une empreinte
function hacher(texte) {
  const sel = process.env.SUPABASE_SECRET_KEY || process.env.ANTHROPIC_API_KEY || '';
  return createHmac('sha256', sel).update(texte).digest('hex').slice(0, 32);
}

// Avec un compte : tant de questions par mois civil (UTC). Le compte est tenu par email, sous forme d'empreinte :
// supprimer puis recréer son compte ne remet pas le compteur à zéro.
export function regles({ mode, ip, email }, date = new Date()) {
  const qui = email ? 'u:' + hacher(email.toLowerCase()) : 'v:' + hacher(reseau(ip));
  // Les PDF ont leurs propres compteurs : ils n'entament ni les questions du mois, ni la limite du jour
  if (mode === 'pdf') return [
    { nom: 'minute', cle: 'pdfmin:' + qui, max: nombre('LIMIT_PDF_MINUTE', 6), duree: MINUTE },
    { nom: 'jour', cle: 'pdf:' + qui, max: nombre('LIMIT_PDF_DAY', 60), duree: JOUR },
    { nom: 'total', cle: 'pdftotal', max: nombre('LIMIT_PDF_TOTAL_DAY', 500), duree: JOUR }
  ];
  const principale = mode === 'translate' ? { nom: 'jour', cle: 'translate:' + qui, max: nombre('LIMIT_TRANSLATE_DAY', 60), duree: JOUR }
    : email ? { nom: 'mois', cle: 'chat:' + qui + ':' + date.toISOString().slice(0, 7), max: nombre('LIMIT_ACCOUNT_MONTH', 40), duree: 0 }
    : { nom: 'jour', cle: 'chat:' + qui, max: nombre('LIMIT_GUEST_DAY', 15), duree: JOUR };
  return [
    { nom: 'minute', cle: 'min:' + qui, max: nombre('LIMIT_MINUTE', 6), duree: MINUTE },
    principale,
    { nom: 'total', cle: 'total', max: nombre('LIMIT_TOTAL_DAY', 500), duree: JOUR }
  ];
}

const memoire = new Map();
export function prendreEnMemoire(liste, maintenant = Date.now()) {
  if (memoire.size > 5000) for (const [k, v] of memoire) if (v.fin <= maintenant) memoire.delete(k);
  const cases = liste.map(r => {
    const duree = r.duree || 32 * JOUR, debut = r.duree ? Math.floor(maintenant / 1000 / duree) * duree : 0, id = r.cle + '@' + debut;
    return { r, id, v: memoire.get(id) || { n: 0, fin: r.duree ? (debut + duree) * 1000 : maintenant + duree * 1000 } };
  });
  const plein = cases.find(c => c.v.n >= c.r.max);
  if (plein) return plein.r.nom;
  for (const c of cases) { c.v.n++; memoire.set(c.id, c.v); }
  return null;
}

async function base(fonction, liste) {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const cle = (process.env.SUPABASE_SECRET_KEY || '').trim();
  if (!url || !cle) throw new Error('SUPABASE_URL ou SUPABASE_SECRET_KEY absente');
  const headers = { 'Content-Type': 'application/json', apikey: cle };
  if (!cle.startsWith('sb_')) headers.Authorization = 'Bearer ' + cle;      // ancienne clé service_role
  const r = await fetch(url + '/rest/v1/rpc/' + fonction, {
    method: 'POST', headers, body: JSON.stringify({ p_rules: liste }), signal: AbortSignal.timeout(3000)
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.status === 204 ? null : r.json();
}

// Renvoie null si la demande passe, sinon le nom de la limite atteinte.
// strict : si le compte partagé est impossible, on refuse (« panne ») au lieu de compter localement.
export async function prendre(liste, strict) {
  try { return await base('nour_quota_take', liste); }
  catch (e) { console.error('[quota] compte partagé impossible :', e.message); }
  return strict ? 'panne' : prendreEnMemoire(liste);
}

// La réponse n'est jamais arrivée : la question est rendue
export async function rendre(liste) {
  await base('nour_quota_give', liste).catch(e => console.error('[quota] question non rendue :', e.message));
}
