// api/savants.js — Explication d'une sourate par les savants.
// Le serveur va chercher les tafsirs, l'IA les lit puis les résume, et chaque numéro du texte renvoie au passage exact du savant.
// Une explication terminée est gardée : elle n'est écrite, et payée, qu'une fois par sourate et par langue.
import { consignesSavants, LANGUES } from './_consignes.js';
import { regles, prendre, rendre, base } from './_quota.js';
import { lectureAdmise } from './_acces.js';
import { reunir, sourate } from './_tafsirs.js';

const VERSION = 1;                                         // à augmenter pour faire réécrire toutes les explications
const TEXTES = {
  fr: { forme: 'Demande invalide.', origine: 'Demande refusée.', minute: 'Trop de demandes à la suite. Réessaie dans une minute.', jour: 'Tu as atteint la limite du jour. Reviens demain.', total: 'Le service a atteint sa limite du jour. Reviens demain.', sources: 'Les tafsirs sont injoignables pour le moment. Réessaie plus tard.', panne: 'L\'explication n\'a pas pu être terminée. Réessaie dans un instant.' },
  en: { forme: 'Invalid request.', origine: 'Request refused.', minute: 'Too many requests in a row. Try again in a minute.', jour: 'You have reached today\'s limit. Come back tomorrow.', total: 'The service has reached today\'s limit. Come back tomorrow.', sources: 'The tafsirs cannot be reached right now. Try again later.', panne: 'The explanation could not be completed. Try again in a moment.' },
  ar: { forme: 'طلب غير صالح.', origine: 'تم رفض الطلب.', minute: 'طلبات كثيرة متتالية. حاول مجدداً بعد دقيقة.', jour: 'لقد بلغت حد اليوم. عد غداً.', total: 'بلغت الخدمة حد اليوم. عد غداً.', sources: 'تعذّر الوصول إلى التفاسير حالياً. حاول لاحقاً.', panne: 'تعذّر إكمال التفسير. حاول مجدداً بعد لحظات.' },
  es: { forme: 'Solicitud no válida.', origine: 'Solicitud rechazada.', minute: 'Demasiadas solicitudes seguidas. Inténtalo de nuevo en un minuto.', jour: 'Has alcanzado el límite de hoy. Vuelve mañana.', total: 'El servicio ha alcanzado su límite de hoy. Vuelve mañana.', sources: 'No se puede acceder a los tafsires en este momento. Inténtalo más tarde.', panne: 'No se pudo terminar la explicación. Inténtalo de nuevo en un momento.' },
  pt: { forme: 'Pedido inválido.', origine: 'Pedido recusado.', minute: 'Muitos pedidos seguidos. Tente novamente em um minuto.', jour: 'Você atingiu o limite de hoje. Volte amanhã.', total: 'O serviço atingiu o limite de hoje. Volte amanhã.', sources: 'Os tafsires estão inacessíveis no momento. Tente mais tarde.', panne: 'A explicação não pôde ser concluída. Tente novamente em instantes.' }
};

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

// ── ÉCRITURE PAR L'IA ─────────────────────────────
const versets = b => (b.a === b.b ? b.a : b.a + '-' + b.b);
export function demande(n, langue, documents) {
  const s = sourate(n);
  return {
    model: 'claude-sonnet-5-6', max_tokens: 16000, stream: true, fallbacks: 'default', output_config: { effort: 'medium' }, system: consignesSavants(langue, s.versets),
    messages: [{ role: 'user', content: [
      ...documents.map(d => ({
        type: 'document', title: d.nom, ...(d.extraits && { context: 'Extraits : ce tafsir est trop long pour être donné en entier.' }), citations: { enabled: true },
        source: { type: 'content', content: d.blocs.map(b => ({ type: 'text', text: `[${versets(b)}] ${b.x}` })) }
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
  const t = TEXTES[LANGUES.includes(langue) ? langue : 'fr'], refuser = (statut, code) => res.status(statut).json({ error: { type: code, message: t[code] } });
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return refuser(405, 'forme'); }
  if (n < 1 || n > 114 || !LANGUES.includes(langue)) return refuser(400, 'forme');

  const { corps, table } = await connue(n, langue);
  if (corps) {
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=604800');
    return res.end(corps);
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
      body: JSON.stringify(demande(n, langue, documents)), signal: arret.signal
    });
    if (!upstream.ok) {
      const d = await upstream.json().catch(() => ({}));
      console.error('[savants] Anthropic', upstream.status, d.error && d.error.type);
      await rembourser(); return refuser(503, 'panne');
    }
    payee = true;
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    const sources = documents.map(({ nom, source, version, rtl, extraits }) => ({ nom, source, version, rtl, extraits })), blocs = []; let bloc = null, motif = '';
    const clore = () => { if (!bloc) return; for (const c of bloc.c) dire({ c }); dire({ clos: 1 }); blocs.push(bloc); bloc = null; };
    dire({ sources });
    for await (const e of evenements(upstream.body)) {
      if (e.type === 'error') throw new Error('flux ' + (e.error && e.error.type));
      if (e.type === 'message_delta') motif = e.delta.stop_reason || motif;
      if (e.type === 'content_block_start') { clore(); bloc = e.content_block.type === 'text' ? { t: '', c: [] } : null; }      // la réflexion de l'IA n'est pas transmise
      if (!bloc) continue;
      if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') { bloc.t += e.delta.text; dire({ t: e.delta.text }); }
      if (e.type === 'content_block_delta' && e.delta.type === 'citations_delta') { const c = citation(e.delta.citation, documents); if (c) bloc.c.push(c); }
      if (e.type === 'content_block_stop') clore();
    }
    // Refusée, coupée ou sans aucune source : cette explication n'est ni validée ni gardée
    if (motif !== 'end_turn' || !blocs.some(b => b.c.length)) throw new Error('réponse écartée (' + (motif === 'end_turn' ? 'sans citation' : motif) + ')');
    dire({ fin: 1 });
    if (complet) await garder(n, langue, [{ sources }, ...blocs.flatMap(b => [{ t: b.t }, ...b.c.map(c => ({ c })), { clos: 1 }]), { fin: 1 }].map(o => JSON.stringify(o) + '\n').join(''), table);
    res.end();
  } catch (e) {
    if (arret.signal.aborted) return;
    console.error('[savants]', e.message);
    await rembourser();
    if (!res.headersSent) return refuser(502, 'panne');
    dire({ erreur: t.panne }); res.end();
  }
}
