// api/savants.js — Explication d'une sourate par les savants.
// Le serveur va chercher les tafsirs, l'IA les lit puis les résume, et chaque numéro du texte renvoie au passage exact du savant.
// Une explication terminée est gardée : elle n'est écrite, et payée, qu'une fois par sourate et par langue.
import { consignesSavants } from './_consignes.js';
import { admise, message } from './_langues.js';
import { regles, prendre, rendre, base } from './_quota.js';
import { lectureAdmise } from './_acces.js';
import { reunir, sourate } from './_tafsirs.js';
import { gardien, morceaux } from './_coran.js';

const VERSION = 1;                                         // à augmenter pour faire réécrire toutes les explications
// Mots propres à cet écran, puis ceux qui sont communs à tout le serveur
const PROPRES = { sources: 'savSources', panne: 'savPanne' };

// ── EXPLICATIONS DÉJÀ ÉCRITES ─────────────────────
// En mémoire, puis dans la base si la table existe (supabase/004_savants.sql). Sans elle, tout marche : c'est seulement réécrit plus souvent.
const memoire = new Map();
async function connue(n, langue) {
  const m = memoire.get(n + langue); if (m) return { corps: m };
  if (!process.env.SUPABASE_SECRET_KEY) return {};
  try {
    const l = await base(`nour_savants?select=corps&sourate=eq.${n}&langue=eq.${langue}&version=eq.${VERSION}`);
    return { table: true, corps: l[0] && l[0].corps };
  } catch (e) { console.error('[savants] lecture :', e.message); return {}; }
}
async function garder(n, langue, corps, table) {
  memoire.set(n + langue, corps);
  if (table) await base('nour_savants', { corps: { sourate: n, langue, version: VERSION, corps }, headers: { Prefer: 'resolution=ignore-duplicates' } }).catch(e => console.error('[savants] écriture :', e.message));
}

export async function relue(corps, langue) {
  const l = []; const m = morceaux(await gardien({ lang: langue, ou: 'savants gardé' }), o => l.push(o)); let fini = false;
  for (const x of corps.split('\n').filter(Boolean)) { const o = JSON.parse(x); if (o.sources) l.push(o); else if (o.fin) { m.finir(); fini = true; l.push(o); } else m.ajouter(o); }
  if (!fini) m.finir(); return m.retires ? reunis(l) : corps;
}
// Les morceaux de texte qui se suivent n'en font qu'un
const reunis = l => { const r = []; for (const o of l) typeof o.t === 'string' && typeof r.at(-1)?.t === 'string' ? r.at(-1).t += o.t : r.push({ ...o }); return r.map(o => JSON.stringify(o) + '\n').join(''); };

// ── ÉCRITURE PAR L'IA ─────────────────────────────
const versets = b => (b.a === b.b ? b.a : b.a + '-' + b.b);
export async function demande(n, langue, documents) {
  const s = sourate(n), { elider } = await gardien({ lang: langue });      // une citation du Coran abîmée dans un tafsir reçu n'est pas donnée à l'IA
  return {
    model: 'claude-sonnet-5-6', max_tokens: 16000, stream: true, fallbacks: 'default', output_config: { effort: 'medium' }, system: await consignesSavants(langue, s.versets),
    messages: [{ role: 'user', content: [
      ...documents.map(d => ({
        type: 'document', title: d.nom, ...(d.extraits && { context: 'Extraits : ce tafsir est trop long pour être donné en entier.' }), citations: { enabled: true },
        source: { type: 'content', content: d.blocs.map(b => ({ type: 'text', text: `[${versets(b)}] ${elider(b.x).texte}` })) }
      })),
      { type: 'text', text: `Explique la sourate ${n}, ${s.nom}, ${s.versets} versets.` }
    ] }]
  };
}
// Le passage montré au lecteur est repris du tafsir reçu, pas des mots de l'IA
export function citation(c, documents) {
  const d = c && c.type === 'content_block_location' && documents[c.document_index], l = d ? d.blocs.slice(c.start_block_index, c.end_block_index) : [];
  return l.length ? { s: c.document_index, a: Math.min(...l.map(b => b.a)), b: Math.max(...l.map(b => b.b)), x: l.map(b => b.x).join('\n') } : null;
}
async function* evenements(flux) {
  const dec = new TextDecoder(); let reste = '';
  for await (const m of flux) {
    const l = (reste + dec.decode(m, { stream: true })).split('\n'); reste = l.pop();
    for (const x of l) if (x.startsWith('data:')) yield JSON.parse(x.slice(5));
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const q = new URL(req.url, 'http://nour').searchParams, n = /^\d{1,3}$/.test(q.get('sourate')) ? +q.get('sourate') : 0, langue = q.get('langue');
  const dit = code => message(admise(langue) ? langue : 'fr', PROPRES[code] || code), refuser = async (statut, code) => res.status(statut).json({ error: { type: code, message: await dit(code) } });
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return refuser(405, 'forme'); }
  if (n < 1 || n > 114 || !admise(langue)) return refuser(400, 'forme');

  const { corps, table } = await connue(n, langue);
  if (corps) {
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=604800');
    // Écrite avant la protection du Coran : contrôlée à chaque lecture. Le texte gardé dans la base n'est pas modifié.
    return res.end(await relue(corps, langue));
  }

  // À écrire : la demande doit venir du site, et elle est comptée
  if (!lectureAdmise(req)) return refuser(403, 'origine');
  const KEY = process.env.ANTHROPIC_API_KEY;
  if (!KEY) { console.error('[savants] ANTHROPIC_API_KEY absente'); return refuser(500, 'panne'); }
  const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress);
  const liste = regles({ mode: 'savants', ip }), limite = await prendre(liste);
  if (limite) {
    if (limite === 'minute') res.setHeader('Retry-After', '60');
    return refuser(limite === 'total' ? 503 : 429, limite);
  }
  // Une fois l'IA lancée, la demande est payée : le lecteur la retrouve, mais elle reste comptée dans la limite du service
  let payee = false;
  const rembourser = () => (process.env.SUPABASE_SECRET_KEY ? rendre(payee ? liste.filter(r => r.nom === 'jour') : liste) : null);

  // Page fermée : si l'explication peut être gardée, elle est terminée pour le prochain lecteur ; sinon on arrête
  const arret = new AbortController(); let ferme = false;
  res.on('close', () => { ferme = true; if (!table) arret.abort(); });
  const dire = o => { if (!ferme) res.write(JSON.stringify(o) + '\n'); };
  try {
    const { documents, complet } = await reunir(n, langue);
    if (!documents.length) { await rembourser(); return refuser(502, 'sources'); }
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01' },      // fallbacks : si le modèle refuse à tort une sourate, un autre la reprend
      body: JSON.stringify(await demande(n, langue, documents)), signal: arret.signal
    });
    if (!upstream.ok) {
      const d = await upstream.json().catch(() => ({}));
      console.error('[savants] Anthropic', upstream.status, d.error && d.error.type);
      await rembourser(); return refuser(503, 'panne');
    }
    payee = true;
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    const sources = documents.map(({ nom, source, version, rtl, extraits, langue }) => ({ nom, source, version, rtl, extraits, langue })), ecrits = []; let bloc = null, motif = '', citees = 0;
    const porte = morceaux(await gardien({ lang: langue, ou: 'savants' }), o => { ecrits.push(o); dire(o); });      // le Coran : dernière porte avant le lecteur
    const clore = () => { if (!bloc) return; for (const c of bloc.c) porte.ajouter({ c }); citees += bloc.c.length; porte.ajouter({ clos: 1 }); bloc = null; };
    dire({ sources });
    for await (const e of evenements(upstream.body)) {
      if (e.type === 'error') throw new Error('flux ' + (e.error && e.error.type));
      if (e.type === 'message_delta') motif = e.delta.stop_reason || motif;
      if (e.type === 'content_block_start') { clore(); bloc = e.content_block.type === 'text' ? { c: [] } : null; }      // la réflexion de l'IA n'est pas transmise
      if (!bloc) continue;
      if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') { porte.ajouter({ t: e.delta.text }); }
      if (e.type === 'content_block_delta' && e.delta.type === 'citations_delta') { const c = citation(e.delta.citation, documents); if (c) bloc.c.push(c); }
      if (e.type === 'content_block_stop') clore();
    }
    // Refusée, coupée ou sans aucune source : cette explication n'est ni validée ni gardée
    if (motif !== 'end_turn' || !citees) throw new Error('réponse écartée (' + (motif === 'end_turn' ? 'sans citation' : motif) + ')');
    porte.finir(); dire({ fin: 1 });
    if (complet) await garder(n, langue, reunis([{ sources }, ...ecrits, { fin: 1 }]), table);
    res.end();
  } catch (e) {
    if (arret.signal.aborted) return;
    console.error('[savants]', e.message);
    await rembourser();
    if (!res.headersSent) return refuser(502, 'panne');
    dire({ erreur: await dit('panne') }); res.end();
  }
}
