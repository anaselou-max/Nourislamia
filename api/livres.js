// api/livres.js — La bibliothèque côté serveur : ce qui est retiré, les erreurs signalées sur un passage, et la traduction d'un passage à la demande.
// Un signalement est rangé dans la file des relecteurs (supabase/009_livres.sql), sans adresse ni email. Personne ne peut la lire depuis l'app.
import { admise, message, lire } from './_langues.js';
import { regles, prendre, rendre, base } from './_quota.js';
import { origineAdmise, lectureAdmise, compte } from './_acces.js';
import { laisserPasser } from './_livres.js';
import { morceau, connue, traduire } from './_traduire.js';
import { mesurer } from './_mesures.js';
import { plafondAtteint } from './_couts.js';

const REF = /^[\w:~,-]{1,24}$/;
export function controler(b, editions) {
  if (!b || b.type !== 'signaler' || typeof b.message !== 'string' || typeof b.passage !== 'string' || typeof b.edition !== 'string') return false;
  return Object.hasOwn(editions, b.edition) && REF.test(b.passage) && admise(b.langue) && b.message.trim().length > 0 && b.message.length <= 2000;
}
const ip = req => req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.socket?.remoteAddress;
// ?traduire=bulugh&bloc=0&lot=3&langue=fr&v=<empreinte du bloc>
async function traduction(req, res, p, refuser) {
  const q = { livre: p.get('traduire'), bloc: +p.get('bloc'), lot: +p.get('lot'), langue: p.get('langue'), v: p.get('v') };
  if (!/^[a-z]+$/.test(q.livre) || !/^\d{1,3}$/.test(p.get('bloc')) || !/^\d{1,4}$/.test(p.get('lot')) || !/^[0-9a-f]{12}$/.test(q.v) || !admise(q.langue) || q.langue === 'ar') return refuser(400, 'forme');
  laisserPasser(req); let m, liste;
  const rendu = r => { res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000'); return res.status(200).json(r); };      // gardée par le réseau de Vercel : le lecteur suivant ne la paie pas
  try { m = await morceau(q); } catch (e) { if (e.code === 'interdit' || e.code === 'perime') return refuser(404, 'forme'); console.error('[livres] morceau', e.message); return refuser(503, 'panne'); }
  const deja = await connue(q); if (deja) return rendu(deja);
  if (!lectureAdmise(req)) return refuser(403, 'origine');
  if (!process.env.ANTHROPIC_API_KEY) return refuser(503, 'panne');
  if (await plafondAtteint()) return refuser(503, 'total');
  liste = regles({ mode: 'livre', ip: ip(req) }); const limite = await prendre(liste); if (limite) return refuser(limite === 'total' ? 503 : 429, limite);
  try { return rendu(await mesurer({ mode: 'livre', langue: q.langue }, async s => { const r = await traduire(q, m); await s.finir('fait'); return r; })); }
  catch (e) { console.error('[livres] traduction', e.message); if (process.env.SUPABASE_SECRET_KEY) await rendre(e.gratuit ? liste : liste.filter(r => r.nom === 'jour')); return refuser(502, 'panne'); }
}
export default async function handler(req, res) {
  let lang = 'fr'; const refuser = async (statut, code) => res.status(statut).json({ error: { type: code, message: await message(lang, code) } });
  const demande = new URL(req.url || '/', 'http://nour').searchParams;
  if (req.method === 'GET' && demande.has('traduire')) { res.setHeader('Cache-Control', 'no-store'); if (admise(demande.get('langue'))) lang = demande.get('langue'); return traduction(req, res, demande, refuser); }
  if (req.method === 'GET') { res.setHeader('Cache-Control', 'public, max-age=60'); return res.status(200).json({ retires: (await lire('assets/livres/retraits.json')).retires }); }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return refuser(405, 'forme'); }
  if (!origineAdmise(req)) return refuser(403, 'origine');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'forme');
  let b; try { b = req.body; } catch (e) { return refuser(400, 'forme'); }
  if (b && admise(b.langue)) lang = b.langue;
  if (!controler(b, (await lire('assets/livres/registre.json')).editions)) return refuser(400, 'forme');
  if (!process.env.SUPABASE_SECRET_KEY) return refuser(503, 'panne');            // la page garde alors le message sur l'appareil, et le dit
  const { email } = await compte(req), limite = await prendre(regles({ mode: 'signaler', ip: ip(req), email }));
  if (limite) return refuser(limite === 'total' || limite === 'panne' ? 503 : 429, limite);
  try { await base('nour_livres_signalements', { corps: { edition: b.edition, passage: b.passage, langue: b.langue, message: b.message.trim() } }); return res.status(200).json({ ok: true }); }
  catch (e) { console.error('[livres]', e.message); return refuser(503, 'panne'); }
}
