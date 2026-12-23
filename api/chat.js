// api/chat.js — Relais sécurisé vers l'IA de Nour Islamia.
// La clé API et les consignes restent sur le serveur. Chaque demande est contrôlée puis comptée avant d'être payée.
import { consignes, LANGUES } from './_consignes.js';
import { regles, prendre, rendre } from './_quota.js';

const MAX_MESSAGES = 8, MAX_QUESTION = 8000, MAX_TRADUCTION = 40000, MAX_TOTAL = 160000;

const TEXTES = {
  fr: { compte: 'Crée un compte gratuit ou connecte-toi pour poser ta question.', mois: 'Tu as utilisé tes questions gratuites du mois. Elles reviennent le 1er du mois prochain.', origine: 'Demande refusée.', forme: 'Demande invalide.', long: 'Ta question est trop longue. Raccourcis-la.', minute: 'Trop de questions à la suite. Réessaie dans une minute.', jour: 'Tu as atteint la limite du jour. Reviens demain.', total: 'Le service a atteint sa limite du jour. Reviens demain.', panne: 'Le service est indisponible pour le moment. Réessaie plus tard.' },
  en: { compte: 'Create a free account or sign in to ask your question.', mois: 'You have used your free questions for this month. They come back on the 1st of next month.', origine: 'Request refused.', forme: 'Invalid request.', long: 'Your question is too long. Please shorten it.', minute: 'Too many questions in a row. Try again in a minute.', jour: 'You have reached today\'s limit. Come back tomorrow.', total: 'The service has reached today\'s limit. Come back tomorrow.', panne: 'The service is unavailable right now. Try again later.' },
  ar: { compte: 'أنشئ حسابًا مجانيًا أو سجّل الدخول لطرح سؤالك.', mois: 'لقد استعملت أسئلتك المجانية لهذا الشهر. ستتجدد في أول الشهر القادم.', origine: 'تم رفض الطلب.', forme: 'طلب غير صالح.', long: 'سؤالك طويل جداً. يرجى اختصاره.', minute: 'أسئلة كثيرة متتالية. حاول مجدداً بعد دقيقة.', jour: 'لقد بلغت حد اليوم. عد غداً.', total: 'بلغت الخدمة حد اليوم. عد غداً.', panne: 'الخدمة غير متاحة حالياً. حاول لاحقاً.' },
  es: { compte: 'Crea una cuenta gratuita o inicia sesión para hacer tu pregunta.', mois: 'Has usado tus preguntas gratuitas del mes. Vuelven el día 1 del próximo mes.', origine: 'Solicitud rechazada.', forme: 'Solicitud no válida.', long: 'Tu pregunta es demasiado larga. Acórtala.', minute: 'Demasiadas preguntas seguidas. Inténtalo de nuevo en un minuto.', jour: 'Has alcanzado el límite de hoy. Vuelve mañana.', total: 'El servicio ha alcanzado su límite de hoy. Vuelve mañana.', panne: 'El servicio no está disponible en este momento. Inténtalo más tarde.' },
  pt: { compte: 'Crie uma conta gratuita ou entre para fazer sua pergunta.', mois: 'Você usou suas perguntas gratuitas do mês. Elas voltam no dia 1º do próximo mês.', origine: 'Pedido recusado.', forme: 'Pedido inválido.', long: 'Sua pergunta é longa demais. Encurte-a.', minute: 'Muitas perguntas seguidas. Tente novamente em um minuto.', jour: 'Você atingiu o limite de hoje. Volte amanhã.', total: 'O serviço atingiu o limite de hoje. Volte amanhã.', panne: 'O serviço está indisponível no momento. Tente mais tarde.' }
};

// Seules les pages du site peuvent appeler le relais (ALLOWED_ORIGINS : adresses en plus, séparées par des virgules)
function origineAdmise(req) {
  const origine = req.headers.origin;
  if (!origine) return false;
  if ((process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean).includes(origine)) return true;
  try { return new URL(origine).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch (e) { return false; }
}

// Renvoie { messages } ou { erreur }. Ne garde que le rôle et le texte.
export function controler(body) {
  const { mode, lang, messages } = body || {};
  if (!consignes(mode, LANGUES.includes(lang) ? lang : '') || !LANGUES.includes(lang)) return { erreur: 'forme' };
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

// Demande à Supabase à qui appartient le jeton.
// Renvoie { actif: false } si les comptes ne sont pas configurés, sinon { actif, email } ou { actif, panne }.
async function compte(req) {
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let lang = 'fr';
  const refuser = (statut, code) => res.status(statut).json({ error: { type: code, message: TEXTES[lang][code] } });

  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return refuser(405, 'forme'); }
  if (!origineAdmise(req)) return refuser(403, 'origine');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'forme');

  let body;
  try { body = req.body; } catch (e) { return refuser(400, 'forme'); }         // JSON illisible
  if (body && LANGUES.includes(body.lang)) lang = body.lang;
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
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-sonnet-5-6', max_tokens: 16000, stream: true, system: consignes(body.mode, lang), messages }),
      signal: arret.signal
    });
    if (!upstream.ok) {
      const d = await upstream.json().catch(() => ({}));
      console.error('[chat] Anthropic', upstream.status, d.error && d.error.type);      // le détail reste dans les journaux
      if (actif) await rendre(liste);
      return refuser(503, 'panne');
    }
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    for await (const morceau of upstream.body) res.write(morceau);
    res.end();
  } catch (e) {
    if (arret.signal.aborted) return;
    console.error('[chat]', e.message);
    if (res.headersSent) return res.end();
    if (actif) await rendre(liste);
    refuser(502, 'panne');
  }
}
