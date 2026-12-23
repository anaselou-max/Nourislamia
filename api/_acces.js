// api/_acces.js — Contrôles communs aux fonctions du site : d'où vient la demande, et de quel compte.

// Seules les pages du site peuvent appeler le relais (ALLOWED_ORIGINS : adresses en plus, séparées par des virgules)
export function origineAdmise(req) {
  const origine = req.headers.origin;
  if (!origine) return false;
  if ((process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean).includes(origine)) return true;
  try { return new URL(origine).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch (e) { return false; }
}

// Une simple lecture (GET) n'a pas d'en-tête Origin : le navigateur dit lui-même si elle vient du site
export function lectureAdmise(req) {
  if (req.headers.origin) return origineAdmise(req);
  if (req.headers['sec-fetch-site']) return req.headers['sec-fetch-site'] === 'same-origin';
  try { return new URL(req.headers.referer).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch (e) { return false; }
}

// Demande à Supabase à qui appartient le jeton.
// Renvoie { actif: false } si les comptes ne sont pas configurés, sinon { actif, email } ou { actif, panne }.
export async function compte(req) {
  const jeton = /^Bearer ([\w.-]{20,4096})$/.exec(req.headers.authorization || '');
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const cle = (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
  if (!url || !cle) return { actif: false };
  if (!jeton) return { actif: true };
  try {
    const r = await fetch(url + '/auth/v1/user', { headers: { apikey: cle, Authorization: 'Bearer ' + jeton[1] }, signal: AbortSignal.timeout(3000) });
    if (r.status >= 500) return { actif: true, panne: true };
    const u = r.ok ? await r.json() : {};
    return { actif: true, email: u.email_confirmed_at ? u.email : undefined };
  } catch (e) { return { actif: true, panne: true }; }
}
