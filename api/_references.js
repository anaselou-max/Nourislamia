// api/_references.js — Une référence de livre, de la recherche jusqu'au PDF : une seule façon de l'écrire, de la retrouver et de dire ce qu'elle est.
// Un repère interne (« 30:n148 ») n'est jamais présenté comme une page. Une page n'est dite « page » que si la transcription la donne (champ pg du registre).
// Aucune conversion n'est inventée : un repère inconnu n'est ni deviné, ni remplacé par son voisin.
import { createHash } from 'node:crypto';
import { unFonds, normaliser } from './_livres.js';
import { fiche, generable, livre, ouvrages, renforts, VERSION_INDEX } from './_corpus.js';

// La forme d'un repère, la même que dans la page (REF_LIVRE, livres-donnees.js) : « 14:7 », « 681 », « 30:n148 », « 1:127~2 »
export const FORME = String.raw`[a-z\d][\w:,-]{0,22}(?:~\d{1,2})?`;
const UNE = new RegExp(`^${FORME}$`);
export const decomposer = cle => { const i = String(cle).indexOf('/'), id = String(cle).slice(0, i), ref = normaliser(String(cle).slice(i + 1)); return i > 0 && /^[a-z]+$/.test(id) && UNE.test(ref) ? { id, ref } : null; };

// Ce que vaut le numéro lu par une personne : une page donnée par la transcription, un hadith, un verset, ou un simple repère de l'app
export function sorte(edition, ref) {
  if (/^\d{1,3}:\d{1,3}$/.test(ref) && edition.g === 't') return 'verset'; if (edition.g === 'h' || (edition.g === 'n' && /^\d+[a-z]*(?:~|$)/.test(ref))) return 'numéro de hadith';
  return edition.pg && /^\d+:\d+(?:~\d+)?$/.test(ref) ? 'page de la transcription' : 'repère interne';
}
const empreinte = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
// La carte d'identité d'un passage, ou la raison pour laquelle il ne s'ouvre pas
export async function identite(cle) {
  const d = decomposer(cle); if (!d) return { cle, resolue: false, cause: 'forme de repère illisible' };
  const f = await unFonds(), e = Object.hasOwn(f.registre.editions, d.id) ? f.registre.editions[d.id] : null; if (!e) return { cle, resolue: false, cause: 'ouvrage absent du registre' };
  if (f.retires.has(d.id) || f.retires.has(`${d.id}/${d.ref}`)) return { cle, resolue: false, cause: 'ouvrage ou passage retiré' };
  const o = await fiche(d.id), place = await f.trouver(d.id, d.ref); if (!place?.exact) return { cle, resolue: false, cause: place ? 'repère approché seulement' : 'repère absent du livre' };
  const L = o?.connecte ? await livre(d.id) : null, U = L ? L.U.filter(u => u.ref === d.ref) : [], s = sorte(e, d.ref), m = /^(\d+):n?(\d+)/.exec(d.ref);
  if (L && !U.length) return { cle, resolue: false, cause: 'repère sans texte (titre ou passage vide)' };
  return { cle, resolue: true, id: `${d.id}@${e.h}/${d.ref}`, ouvrage: d.id, titre: e.t, edition: { empreinte: e.h, ...(e.ed ? { annoncee: e.ed } : { annoncee: null }), verifiee_sur_imprime: false }, nature: s, volume: e.k && m ? +m[1] : null, page: s === 'page de la transcription' ? +m[2] : null,
    chapitre: U[0]?.titre || '', passage: d.ref, position: place.i, empreinte: U.length ? empreinte(U.map(u => u.t).join('\n')) : null, version_corpus: VERSION_INDEX, transmissible: await generable(d.id) };
}
// Vrai seulement si le passage existe, s'ouvre et peut être donné à l'IA. Une panne de lecture n'est pas une absence : elle remonte.
export const admissible = async cle => { const x = await identite(cle); return x.resolue && x.transmissible; };
// Toutes les références qu'une réponse peut citer aujourd'hui
export async function admissibles() { const r = []; for (const id of [...await ouvrages('generation'), ...await renforts()]) if (await generable(id)) for (const ref of new Set((await livre(id)).U.map(u => u.ref))) r.push(`${id}/${ref}`); return r; }
