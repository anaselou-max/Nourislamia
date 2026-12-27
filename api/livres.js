// api/livres.js — La bibliothèque côté serveur : ce qui est retiré, et les erreurs signalées sur un passage.
// Un signalement est rangé dans la file des relecteurs (supabase/009_livres.sql), sans adresse ni email. Personne ne peut la lire depuis l'app.
import { admise, message, lire } from './_langues.js';
import { regles, prendre, base } from './_quota.js';
import { origineAdmise, compte } from './_acces.js';

const REF = /^[\w:~,-]{1,24}$/;
export function controler(b, editions) {
  if (!b || b.type !== 'signaler' || typeof b.message !== 'string' || typeof b.passage !== 'string' || typeof b.edition !== 'string') return false;
  return Object.hasOwn(editions, b.edition) && REF.test(b.passage) && admise(b.langue) && b.message.trim().length > 0 && b.message.length <= 2000;
}
export default async function handler(req, res) {
  let lang = 'fr'; const refuser = async (statut, code) => res.status(statut).json({ error: { type: code, message: await message(lang, code) } });
  if (req.method === 'GET') { res.setHeader('Cache-Control', 'public, max-age=60'); return res.status(200).json({ retires: (await lire('assets/livres/retraits.json')).retires }); }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return refuser(405, 'forme'); }
  if (!origineAdmise(req)) return refuser(403, 'origine');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'forme');
  let b; try { b = req.body; } catch (e) { return refuser(400, 'forme'); }
  if (b && admise(b.langue)) lang = b.langue;
  if (!controler(b, (await lire('assets/livres/registre.json')).editions)) return refuser(400, 'forme');
  if (!process.env.SUPABASE_SECRET_KEY) return refuser(503, 'panne');            // la page garde alors le message sur l'appareil, et le dit
  const { email } = await compte(req), limite = await prendre(regles({ mode: 'signaler', ip: req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.socket?.remoteAddress, email }));
  if (limite) return refuser(limite === 'total' || limite === 'panne' ? 503 : 429, limite);
  try { await base('nour_livres_signalements', { corps: { edition: b.edition, passage: b.passage, langue: b.langue, message: b.message.trim() } }); return res.status(200).json({ ok: true }); }
  catch (e) { console.error('[livres]', e.message); return refuser(503, 'panne'); }
}
