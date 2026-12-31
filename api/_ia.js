// api/_ia.js — Appels à l'IA, partagés par la conversation (chat.js), l'Espace Imam (imam.js) et les traductions.
import { suivi } from './_mesures.js';
import { cout } from './_couts.js';
// Ce qu'un appel peut coûter au plus : un jeton par octet envoyé (un jeton couvre au moins un octet), et toute la sortie permise
export const maximum = (modele, envoi) => cout(modele, { entree: 0, ecriture: Buffer.byteLength(JSON.stringify(envoi)) + 1000, cache: 0, sortie: envoi.max_tokens });
export const MODELE = 'claude-sonnet-5-6';

const evenements = async function* (flux) {
  const dec = new TextDecoder(); let reste = '';
  for await (const m of flux) { const l = (reste + dec.decode(m, { stream: true })).split('\n'); reste = l.pop(); for (const x of l) if (x.startsWith('data:')) yield enJson(x.slice(5)); }
};
// Laisse passer le flux tel quel et note, au passage, le modèle servi et les jetons
async function* surveiller(flux, note) {
  const dec = new TextDecoder(); let reste = '', motif = '';
  try {
    for await (const m of flux) {
      const l = (reste + dec.decode(m, { stream: true })).split('\n'); reste = l.pop();
      for (const x of l) if (/^data:.*"message_(?:start|delta)"/.test(x)) try { const e = JSON.parse(x.slice(5)); if (e.type === 'message_start') note.usage(e.message?.model, e.message?.usage); else if (e.type === 'message_delta') { note.usage('', e.usage); motif = e.delta?.stop_reason || motif; } } catch (e) { /* une ligne illisible est jugée par celui qui lit le texte */ }
      yield m;
    }
  } finally { note.fin(motif || 'coupé'); }
}
export async function ia(corps, signal, role = 'reponse') {
  const s = suivi(), modele = corps.model || MODELE, envoi = { model: MODELE, max_tokens: 16000, stream: true, fallbacks: 'default', ...corps };
  if (s?.plafond) delete envoi.fallbacks;      // un seul modèle, donc une seule facture possible par appel
  const pire = s?.plafond ? maximum(modele, envoi) : 0; if (s) s.permettre(pire);
  const note = s && s.ouvrir(role, modele); if (pire) s.appels.at(-1).pire = pire;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
    body: JSON.stringify(envoi)
  }).catch(e => { note?.fin('réseau'); throw Object.assign(e, { gratuit: true }); });
  if (!r.ok) { const d = await r.json().catch(() => ({})); note?.fin('http ' + r.status); throw Object.assign(new Error('Anthropic ' + r.status + ' ' + (d.error && d.error.type)), { statut: r.status, gratuit: true }); }      // gratuit : l'IA n'a pas travaillé, la demande peut être rendue
  return note ? surveiller(r.body, note) : r.body;
}
// Le texte au fil de l'écriture ; une réponse coupée ou refusée est une erreur
// Le message d'erreur de JSON.parse recopie un morceau du texte lu : il finirait dans les journaux
export const enJson = t => { try { return JSON.parse(t); } catch (e) { throw new Error('réponse illisible'); } };
export async function* ecrit(flux) {
  let motif = '';
  for await (const e of evenements(flux)) {
    if (e.type === 'error') throw new Error('flux ' + (e.error && e.error.type));
    if (e.type === 'message_delta') motif = e.delta.stop_reason || motif;
    if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield e.delta.text;
  }
  if (motif !== 'end_turn') throw new Error('réponse écartée (' + motif + ')');
}
// Le texte entier et la raison de son arrêt : rien n'est montré avant d'avoir été vérifié
export async function entier(flux) {
  let texte = '', motif = ''; for await (const e of evenements(flux)) { if (e.type === 'error') throw new Error('flux ' + e.error?.type); if (e.type === 'message_delta') motif = e.delta?.stop_reason || motif; if (e.type === 'content_block_delta' && typeof e.delta?.text === 'string') texte += e.delta.text; }
  if (!motif) throw new Error('flux coupé'); return { texte, motif };
}
export const objet = proprietes => ({ type: 'object', additionalProperties: false, required: Object.keys(proprietes), properties: proprietes }), CHAINE = { type: 'string' }, LISTE = { type: 'array', items: CHAINE };
export async function structure(corps, schema, signal, role = 'structure') {
  let t = ''; for await (const x of ecrit(await ia({ ...corps, output_config: { effort: 'low', ...corps.output_config, format: { type: 'json_schema', schema } } }, signal, role))) t += x;
  return enJson(t);
}
