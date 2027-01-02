// api/_ia.js — Appels à l'IA, partagés par la conversation (chat.js) et l'Espace Imam (imam.js).
import { sansFautives, sansJointes } from '../coran-garde.js';

export const MODELE = 'claude-sonnet-5-6';

// Dernier passage avant l'IA : une des 87 citations à copie fautive (coran-citations.js) y laisse la place au repère du verset officiel, d'où qu'elle vienne — livre, ancienne réponse, prêche importé, texte collé. Tout le reste part tel quel.
export const sansCopies = x => (typeof x === 'string' ? sansFautives(x).texte : Array.isArray(x) ? x.map(sansCopies) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sansCopies(v)])) : x);
// La même faute coupée entre plusieurs messages (tous à la suite, puis ceux de la personne seulement) : les morceaux partent ensemble ou pas du tout
export function sansMorceaux(M) {
  M = M.map(m => ({ ...m, ...(Array.isArray(m.content) && { content: m.content.map(x => (x && typeof x === 'object' ? { ...x } : x)) }) }));
  const P = M.flatMap(m => (typeof m.content === 'string' ? [{ r: m.role, lire: () => m.content, poser: t => { m.content = t; } }] : (Array.isArray(m.content) ? m.content : []).filter(x => typeof x?.text === 'string').map(x => ({ r: m.role, lire: () => x.text, poser: t => { x.text = t; } }))));
  for (const L of [P, P.filter(x => x.r === 'user')]) { const T = L.map(x => x.lire()); sansJointes(T).forEach((t, i) => { if (t !== T[i]) L[i].poser(t); }); } return M;
}

export async function ia(corps, signal) {
  corps = { ...corps, ...(corps.system && { system: sansCopies(corps.system) }), messages: sansCopies(corps.messages) }; corps.messages = sansMorceaux(corps.messages);
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
    body: JSON.stringify({ model: MODELE, max_tokens: 16000, stream: true, fallbacks: 'default', ...corps })
  }).catch(e => { throw Object.assign(e, { gratuit: true }); });
  if (!r.ok) { const d = await r.json().catch(() => ({})); throw Object.assign(new Error('Anthropic ' + r.status + ' ' + (d.error && d.error.type)), { statut: r.status, gratuit: true }); }      // gratuit : l'IA n'a pas travaillé, la demande peut être rendue
  return r.body;
}
// Le texte au fil de l'écriture ; une réponse coupée ou refusée est une erreur
export async function* ecrit(flux) {
  const dec = new TextDecoder(); let reste = '', motif = '';
  for await (const m of flux) {
    const l = (reste + dec.decode(m, { stream: true })).split('\n'); reste = l.pop();
    for (const x of l) {
      if (!x.startsWith('data:')) continue; const e = JSON.parse(x.slice(5));
      if (e.type === 'error') throw new Error('flux ' + (e.error && e.error.type));
      if (e.type === 'message_delta') motif = e.delta.stop_reason || motif;
      if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield e.delta.text;
    }
  }
  if (motif !== 'end_turn') throw new Error('réponse écartée (' + motif + ')');
}
export const objet = proprietes => ({ type: 'object', additionalProperties: false, required: Object.keys(proprietes), properties: proprietes }), CHAINE = { type: 'string' }, LISTE = { type: 'array', items: CHAINE };
export async function structure(corps, schema, signal) {
  let t = ''; for await (const x of ecrit(await ia({ ...corps, output_config: { effort: 'low', ...corps.output_config, format: { type: 'json_schema', schema } } }, signal))) t += x;
  return JSON.parse(t);
}
