// api/chat.js — Relais sécurisé vers l'IA de Nour Islamia.
// La clé API et les consignes restent sur le serveur. Chaque demande est contrôlée puis comptée avant d'être payée.
import { consignes, RUBRIQUES } from './_consignes.js';
import { admise, message, textes } from './_langues.js';
import { regles, prendre, rendre } from './_quota.js';
import { origineAdmise, compte } from './_acces.js';
import { ia } from './_ia.js';
import { laisserPasser, passages, fichesLivres, connusLivres, versetExiste } from './_livres.js';
import { chercher, connus, dansNosTextes, fiches, poser, replier, mettreDeCote, remettre } from './_preuves.js';
import { gardien, HYBRIDE } from './_coran.js';

const MAX_MESSAGES = 8, MAX_QUESTION = 8000, MAX_TRADUCTION = 40000, MAX_TOTAL = 160000;

// Renvoie { messages } ou { erreur }. Ne garde que le rôle et le texte.
export function controler(body) {
  const { mode, lang, messages, rubrique } = body || {};
  if ((mode !== 'chat' && mode !== 'translate') || !admise(lang)) return { erreur: 'forme' };
  if (rubrique && !RUBRIQUES.includes(rubrique)) return { erreur: 'forme' };
  if (!Array.isArray(messages) || !messages.length || messages.length > MAX_MESSAGES) return { erreur: 'forme' };
  if (mode === 'translate' && messages.length !== 1) return { erreur: 'forme' };
  let propres = [];
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return { erreur: 'forme' };
    if (m.role === 'user' && m.content.length > (mode === 'translate' ? MAX_TRADUCTION : MAX_QUESTION)) return { erreur: 'long' };
    if (m.content.trim()) propres.push({ role: m.role, content: m.content });
  }
  if (!propres.length || propres[propres.length - 1].role !== 'user') return { erreur: 'forme' };
  // Les échanges les plus anciens sont oubliés si l'ensemble est trop long ; l'historique commence par une question
  let total = propres.reduce((s, m) => s + m.content.length, 0);
  while (propres.length > 1 && (total > MAX_TOTAL || propres[0].role !== 'user')) total -= propres.shift().content.length;
  return { messages: propres };
}

// Une vraie réponse qui ne cite aucun verset, aucun hadith ni aucun passage contrôlé le dit elle-même
const LONGUE = 400;
async function sansPreuve(t, pose, lang) {
  if (t.length < LONGUE || pose.size) return ''; for (const [, s, v] of t.matchAll(/\[\[\s*(\d+)\s*:\s*(\d+)/g)) if (await versetExiste(`${s}:${v}`)) return '';
  const p = (await textes(lang)).livre.sansPreuve; return t.includes(p) ? '' : p;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let lang = 'fr';
  const refuser = async (statut, code) => res.status(statut).json({ error: { type: code, message: await message(lang, code) } });

  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return refuser(405, 'forme'); }
  if (!origineAdmise(req)) return refuser(403, 'origine');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'forme');

  let body;
  try { body = req.body; } catch (e) { return refuser(400, 'forme'); }         // JSON illisible
  if (body && admise(body.lang)) lang = body.lang;
  const { messages, erreur } = controler(body);
  if (erreur) return refuser(erreur === 'long' ? 413 : 400, erreur);

  const KEY = process.env.ANTHROPIC_API_KEY;
  if (!KEY) { console.error('[chat] ANTHROPIC_API_KEY absente'); return refuser(500, 'panne'); }

  const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress);
  const { actif, email, panne } = await compte(req);
  const question = body.mode === 'chat';
  if (question && panne) return refuser(503, 'panne');
  if (question && actif && !email) return refuser(401, 'compte');            // les questions demandent un compte
  const liste = regles({ mode: body.mode, ip, email });
  const limite = await prendre(liste, question && actif);
  if (limite) {
    if (limite === 'minute') res.setHeader('Retry-After', '60');
    return refuser(limite === 'total' || limite === 'panne' ? 503 : 429, limite);
  }

  // Page fermée : on arrête aussi la génération, pour ne pas payer une réponse que personne ne lira
  const arret = new AbortController();
  res.on('close', () => arret.abort());
  try {
    let filtre, hadiths = '', livres = '', transmis = [];
    if (question) {
      for (const m of messages) if (m.role === 'assistant') m.content = replier(m.content);
      // Sans la liste contrôlée, l'IA répond quand même, mais ne rapporte aucun hadith
      const trouves = await chercher(messages, arret.signal).catch(e => { if (arret.signal.aborted) throw e; console.error('[chat] recherche', e.message); return { hadiths: new Map(), versets: [] }; });
      laisserPasser(req); const P = await passages(trouves.versets, lang).catch(e => { console.error('[chat] livres', e.message); return new Map(); });
      hadiths = fiches(trouves.hadiths); livres = fichesLivres(P); transmis = [...trouves.hadiths.keys(), ...P.keys()]; filtre = poser(trouves.hadiths, lang, false, P, HYBRIDE ? '\ue000…' : '…');
    } else {      // les hadiths repassent par leur repère : le texte, le degré et la référence sont posés de nouveau, dans la langue demandée
      const texte = replier(messages[0].content), c = mettreDeCote(texte), a = remettre(c.l), b = poser(await connus(texte), lang, true, await connusLivres(texte)); messages[0].content = c.texte;
      filtre = { ajouter: async t => b.ajouter(await a.ajouter(t.replace(/[\u2066-\u2069]/g, ''))),      // l'IA ne pose jamais les signes d'un hadith contrôlé
        finir: async () => await b.ajouter(await a.finir()) + await b.finir() };
    }
    const system = await consignes(body.mode, lang, { rubrique: body.rubrique || '', hadiths, livres });
    // Le Coran : dernière porte avant le lecteur, après toutes les autres transformations
    const G = await gardien({ lang, ou: body.mode, reperes: question, connu: await dansNosTextes().catch(() => null) }), porte = G.flux(); let recu = ''; if (G.reviser && question) { const f = filtre, n = t => { recu += t; return t.replace(/\ue000/g, ''); }; filtre = { pose: f.pose, ajouter: async t => n(await f.ajouter(t)), finir: async () => n(await f.finir()) }; }
    const flux = await ia({ system, messages }, arret.signal);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    const ecrire = e => res.write(`data: ${JSON.stringify(e)}\n\n`), dire = t => { if (t) dit += t; if (t) ecrire({ type: 'content_block_delta', delta: { type: 'text_delta', text: t } }); };
    const dec = new TextDecoder(); let reste = '', dit = '';
    for await (const m of flux) {
      const l = (reste + dec.decode(m, { stream: true })).split('\n'); reste = l.pop();
      for (const x of l) {
        if (!x.startsWith('data:')) continue;
        const e = JSON.parse(x.slice(5));
        if (e.type === 'content_block_delta') { if (typeof e.delta?.text === 'string') dire(porte.ajouter(await filtre.ajouter(e.delta.text))); }
        else if (e.type === 'message_start') ecrire({ type: e.type, message: { usage: e.message?.usage } });
        else if (e.type === 'message_delta') {
          dire(porte.ajouter(await filtre.finir()) + porte.finir());
          // CORAN 04H (éteint par défaut) : la réponse finie est relue d'un seul tenant ; ce qui dépendait d'un passage retiré part ou porte un avis
          if (G.reviser && question) { const v = G.reviser(recu).texte; if (v !== dit) { dit = v; ecrire({ type: 'nour_revision', texte: v }); } }
          if (question) { const manque = await sansPreuve(dit, filtre.pose, lang); if (manque) dire('\n\n' + manque); ecrire({ type: 'nour_preuves', transmis, cites: [...filtre.pose] }); }      // le lecteur seul reçoit cette trace ; rien n'est écrit au journal
          ecrire({ type: e.type, delta: { stop_reason: e.delta?.stop_reason }, usage: e.usage }); }
        else if (e.type === 'error') throw new Error('flux ' + e.error?.type);
      }
    }
    dire(porte.ajouter(await filtre.finir()) + porte.finir()); G.signaler(porte.retires);
    res.end();
  } catch (e) {
    if (arret.signal.aborted) return;
    console.error('[chat]', e.message);
    if (res.headersSent) return res.end();
    if (actif) await rendre(liste);
    return refuser(e.statut ? 503 : 502, 'panne');
  }
}
