// api/_quota.js — Compte les demandes. Avec la clé secrète Supabase, le compte est partagé par tous les serveurs.
// Sans elle, les questions des comptes sont refusées ; le reste est compté par chaque serveur (protection partielle).
import { createHmac } from 'node:crypto';

const JOUR = 86400, MINUTE = 60;
const nombre = (nom, defaut) => { const n = parseInt(process.env[nom], 10); return n >= 0 ? n : defaut; };
// Questions gratuites d'un compte par mois : la limite appliquée ici est aussi celle que l'écran d'inscription annonce
export const questionsDuMois = () => nombre('LIMIT_ACCOUNT_MONTH', 40);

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

// nom+1@… et nom+2@… arrivent dans la même boîte : une seule boîte, un seul compteur
const boite = e => { const [n, d = ''] = e.trim().toLowerCase().split(/@(?=[^@]*$)/), s = n.split('+')[0] || n; return (/^(gmail|googlemail)\.com$/.test(d) ? s.replace(/\./g, '') + '@gmail.com' : s + '@' + d); };

// Avec un compte : tant de questions par mois civil (UTC). Le compte est tenu par email, sous forme d'empreinte :
// supprimer puis recréer son compte ne remet pas le compteur à zéro.
export function regles({ mode, ip, email }, date = new Date()) {
  const qui = email ? 'u:' + hacher(boite(email)) : 'v:' + hacher(reseau(ip));
  // Les PDF ont leurs propres compteurs : ils n'entament ni les questions du mois, ni la limite du jour
  if (mode === 'pdf') return [
    { nom: 'minute', cle: 'pdfmin:' + qui, max: nombre('LIMIT_PDF_MINUTE', 6), duree: MINUTE },
    { nom: 'jour', cle: 'pdf:' + qui, max: nombre('LIMIT_PDF_DAY', 60), duree: JOUR },
    { nom: 'total', cle: 'pdftotal', max: nombre('LIMIT_PDF_TOTAL_DAY', 500), duree: JOUR }
  ];
  // Erreurs signalées dans un livre
  if (mode === 'signaler') return [
    { nom: 'minute', cle: 'sigmin:' + qui, max: nombre('LIMIT_SIGNALER_MINUTE', 3), duree: MINUTE },
    { nom: 'jour', cle: 'sig:' + qui, max: nombre('LIMIT_SIGNALER_DAY', 20), duree: JOUR },
    { nom: 'total', cle: 'sigtotal', max: nombre('LIMIT_SIGNALER_TOTAL_DAY', 300), duree: JOUR }
  ];
  // Traductions des livres : une traduction déjà faite n'est pas comptée
  if (mode === 'livre') return [
    { nom: 'minute', cle: 'livmin:' + qui, max: nombre('LIMIT_LIVRE_MINUTE', 8), duree: MINUTE },
    { nom: 'jour', cle: 'liv:' + qui, max: nombre('LIMIT_LIVRE_DAY', 40), duree: JOUR },
    { nom: 'total', cle: 'livtotal', max: nombre('LIMIT_LIVRE_TOTAL_DAY', 300), duree: JOUR }
  ];
  // Explications des savants : seules celles qui restent à écrire sont comptées
  if (mode === 'savants') return [
    { nom: 'minute', cle: 'savmin:' + qui, max: nombre('LIMIT_SAVANTS_MINUTE', 5), duree: MINUTE },
    { nom: 'jour', cle: 'sav:' + qui, max: nombre('LIMIT_SAVANTS_DAY', 30), duree: JOUR },
    { nom: 'total', cle: 'savtotal', max: nombre('LIMIT_SAVANTS_TOTAL_DAY', 120), duree: JOUR }
  ];
  // Espace Imam : les prêches écrits, puis les contrôles, reprises et recherches, sans entamer les questions du mois
  if (mode === 'imam' || mode === 'imamplus') {
    const plus = mode === 'imamplus', nom = plus ? 'IMAM_PLUS' : 'IMAM', tete = plus ? 'imp' : 'ima';
    return [
      { nom: 'minute', cle: tete + 'min:' + qui, max: nombre(`LIMIT_${nom}_MINUTE`, plus ? 8 : 2), duree: MINUTE },
      email ? { nom: 'mois', cle: tete + ':' + qui + ':' + date.toISOString().slice(0, 7), max: nombre(`LIMIT_${nom}_MONTH`, plus ? 120 : 12), duree: 0 } : { nom: 'jour', cle: tete + ':' + qui, max: nombre(`LIMIT_${nom}_GUEST_DAY`, plus ? 40 : 8), duree: JOUR },
      { nom: 'total', cle: tete + 'total', max: nombre(`LIMIT_${nom}_TOTAL_DAY`, plus ? 600 : 80), duree: JOUR }
    ];
  }
  const principale = mode === 'translate' ? { nom: 'jour', cle: 'translate:' + qui, max: nombre('LIMIT_TRANSLATE_DAY', 60), duree: JOUR }
    : email ? { nom: 'mois', cle: 'chat:' + qui + ':' + date.toISOString().slice(0, 7), max: questionsDuMois(), duree: 0 }
    : { nom: 'jour', cle: 'chat:' + qui, max: nombre('LIMIT_GUEST_DAY', 15), duree: JOUR };
  return [
    { nom: 'minute', cle: 'min:' + qui, max: nombre('LIMIT_MINUTE', 6), duree: MINUTE },
    principale,
    // Les traductions, ouvertes sans compte, ont leur propre total : elles ne peuvent pas couper les questions
    mode === 'translate' ? { nom: 'total', cle: 'trtotal', max: nombre('LIMIT_TRANSLATE_TOTAL_DAY', 200), duree: JOUR } : { nom: 'total', cle: 'total', max: nombre('LIMIT_TOTAL_DAY', 500), duree: JOUR }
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

// Appelle la base avec la clé secrète du serveur : une lecture, ou une écriture si un corps est donné
export async function base(chemin, { corps, headers: plus } = {}) {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const cle = (process.env.SUPABASE_SECRET_KEY || '').trim();
  if (!url || !cle) throw new Error('SUPABASE_URL ou SUPABASE_SECRET_KEY absente');
  const headers = { 'Content-Type': 'application/json', apikey: cle, ...plus };
  if (!cle.startsWith('sb_')) headers.Authorization = 'Bearer ' + cle;      // ancienne clé service_role
  const r = await fetch(url + '/rest/v1/' + chemin, {
    method: corps ? 'POST' : 'GET', headers, body: corps && JSON.stringify(corps), signal: AbortSignal.timeout(3000)
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.status === 201 || r.status === 204 ? null : r.json();
}

// Renvoie null si la demande passe, sinon le nom de la limite atteinte.
// strict : si le compte partagé est impossible, on refuse (« panne ») au lieu de compter localement.
export async function prendre(liste, strict) {
  try { return await base('rpc/nour_quota_take', { corps: { p_rules: liste } }); }
  catch (e) { console.error('[quota] compte partagé impossible :', e.message); }
  return strict ? 'panne' : prendreEnMemoire(liste);
}

// La réponse n'est jamais arrivée : la question est rendue
export async function rendre(liste) {
  await base('rpc/nour_quota_give', { corps: { p_rules: liste } }).catch(e => console.error('[quota] question non rendue :', e.message));
}
