// portee.mjs — compétence 03, v1. La ligne qui suit a-t-elle pu limiter la règle d'avant ? Prototype, sans IA, sans verdict religieux.
// Cherche une restriction, une exception ou une condition dans la ligne, puis demande seulement : touche-t-elle la phrase juste avant ?
import { operateurs } from '../coran-04b/negations.mjs'; import { net } from '../coran-04b/negations.mjs'; import { O } from '../coran-04b/mots.mjs'; import { racines } from '../coran-04b/graphe.mjs';
const SEUL = /(?<!\p{L})(?:uniquement|seulement|exclusivement|strictement|ne (?:parle|vise|concerne|vaut) que|que des|only|solely|strictly|nothing but|فقط|إنما|حصرا\p{M}*|خاصة|ليس إلا|solo|sólo|solamente|únicamente|somente|apenas|só|soltanto|solamente|nur|ausschließlich|alleen|slechts|только|лишь|исключительно|yalnızca|sadece|ancak|hanya|hanyalah|cuma|semata-mata|sahaja|صرف|محض|فقط|تنها|केवल|सिर्फ़?|শুধু\p{L}*|কেবল|tu|pekee|kawai|kaɗai)(?!\p{L})|只有|只是|仅|僅|只限|只指/u;
const CITE = /[«“"‹「『]\s*([^»”"›」』]{3,40}?)\s*[»”"›」』]/gu;
export function portee(lignes, { ordre: I, R }, lang) {
  const l = O[lang] ? lang : 'fr', L = [];
  I.forEach(i => { const p = R[i].avant; if (p === null || R[i].titre || R[i].tableau || R[i].citation || R[i].digression) return; const t = lignes[i], o = operateurs(t, l), h = operateurs(lignes[p], l), n = net(t), np = net(lignes[p]);
    const meme = [...racines(t, l)].some(w => racines(lignes[p], l).has(w)), reprise = [...t.matchAll(CITE)].some(m => np.includes(net(m[1])));
    const f = reprise ? 'précise un mot de cette phrase' : SEUL.test(n) || o.r.length ? 'une restriction de cette phrase a pu disparaître' : o.e.length ? 'une exception à cette phrase a pu disparaître' : (h.u.length && (o.n.length || o.x.length)) ? 'un cas contraire à cette affirmation générale a pu disparaître' : o.c.length && meme ? 'une condition de cette phrase a pu disparaître' : null;
    if (f) L.push({ de: p, vers: i, type: 'limite', force: 'probable', raison: f, par: '03' }); });
  return L;
}
