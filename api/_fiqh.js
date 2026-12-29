// api/_fiqh.js — Phase 2, préparée et éteinte (voir _niveaux.js) : dix ouvrages de droit et de méthode donnés à Nour.
// Un ouvrage rapporte l'avis de son auteur. Il n'est jamais présenté comme la position unanime ou officielle d'une école.
import { textesDe } from '../livres-donnees.js';
import { lire } from './_langues.js';
import { indexer } from './_imam.js';
import { unFonds } from './_livres.js';
import { transmissible } from './_droits.js';

export const OUVRAGES = ['mabsut', 'malik', 'bidayamujtahid', 'muwafaqat', 'umm', 'risalashafii', 'mughni', 'muhalla', 'ilam', 'fatawa'];
const GENRE = { mabsut: 'droit', malik: 'hadiths et pratique de Médine', bidayamujtahid: 'droit comparé', muwafaqat: 'méthode', umm: 'droit', risalashafii: 'méthode', mughni: 'droit comparé', muhalla: 'droit', ilam: 'méthode', fatawa: 'avis' };
const LONG = 1200;
// Ce que l'on sait de chaque ouvrage, lu dans le registre : rien n'est supposé
export async function ficheOuvrage(id) {
  const r = await lire('assets/livres/registre.json'), e = r.editions[id], d = r.sources[e.s].d;
  return { id, titre: e.t, auteur: e.a, mort: e.m, ecole: e.ec || '', genre: GENRE[id], complet: e.e === 'complet', manques: e.q || {}, passages: e.u, source: e.s, droits: { utiliser: d.lecture || '', indexer: d.index_ia || '', licence: r.sources[e.s].l }, transmissible: await transmissible(id), relectureHumaine: false };
}
const index = new Map();
// Construit en mémoire à la première recherche : convient à un essai, pas à la production (docs/qualite/v2/plan-phase-2.md)
const indexDe = id => { if (!index.has(id)) index.set(id, (async () => { const f = await unFonds(), { ids } = await f.sommaire(id), l = (await f.tranche(id, 'ar', 0, ids.length)).map(s => ({ ref: s[0], t: textesDe(s).join('\n') })).filter(x => /^\d+(?::\d+)?$/.test(x.ref) && x.t.length > 40); return { l, chercher: indexer(l.map(x => [[x.t, 1]])) }; })().catch(e => { index.delete(id); throw e; })); return index.get(id); };
// Rend une Map « id/tome:passage » → passage, comme passages() de _livres.js : deux par ouvrage au plus, les livres incomplets le disent
export async function chercherFiqh(recherches, { ouvrages = OUVRAGES, max = 6, retires = new Set() } = {}) {
  const P = [], q = recherches.join(' '); if (!q.trim()) return new Map();
  for (const id of ouvrages) {
    if (retires.has(id) || !await transmissible(id)) continue; const o = await ficheOuvrage(id), { l, chercher } = await indexDe(id);
    const s = [...chercher(q)].sort((a, b) => b[1] - a[1]).slice(0, 2); for (const [i, note] of s) if (!retires.has(`${id}/${l[i].ref}`)) P.push([`${id}/${l[i].ref}`, note, { nom: o.titre, ecole: o.ecole, ouvrage: true, partiel: !o.complet, t: l[i].t.length > LONG ? l[i].t.slice(0, LONG) + ' […]' : l[i].t }]);
  }
  return new Map(P.sort((a, b) => b[1] - a[1]).slice(0, max).map(([k, , p]) => [k, p]));
}
export const CONSIGNE_FIQH = `
OUVRAGES DE DROIT
- Un passage d'un ouvrage de droit donne l'avis de son auteur : écris « Selon as-Sarakhsi, dans al-Mabsut (école hanafite) », jamais « les hanafites » ni « l'école hanafite dit », sauf si le passage lui-même le dit de l'école.
- Un hadith rapporté dans ces livres ne se cite pas s'il n'est pas dans HADITHS CONTRÔLÉS.
- Un ouvrage incomplet ou muet ne prouve rien : ne dis pas qu'une école n'a pas d'avis.`;
