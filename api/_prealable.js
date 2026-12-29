// api/_prealable.js — Avant tout essai payant : chaque texte que Nour doit lire est-il là, entier, à la bonne adresse, et permis ? Aucun appel à l'IA.
// Rend { pret, composants } : un composant absent ou douteux est nommé, avec la raison. outils/qualite/prealable.mjs le lance ici ; la version d'essai le lance chez elle (chat.js).
import { lire, textes } from './_langues.js';
import { lectures, passages, unFonds } from './_livres.js';
import { incertain, transmissible } from './_droits.js';
import { verset } from './_imam.js';
import { rassembler } from './_preuves.js';
import * as C from './_corpus.js';

const TEMOINS = ['1:1', '2:255', '4:43', '18:10', '33:9', '55:1', '112:1', '114:6'], TAFSIRS = ['sadi', 'ibnkathir'];
export async function prealable() {
  const l = [], voir = async (nom, f) => { try { const r = await f(); l.push({ nom, etat: r.douteux ? 'douteux' : 'présent', ...r }); } catch (e) { l.push({ nom, etat: 'absent', raison: String(e.message || e).slice(0, 160) }); } };
  const R = await lire('assets/livres/registre.json').catch(() => null), avant = { ...lectures };
  await voir('Coran', async () => { for (const v of TEMOINS) { const x = await verset(v, 'fr'); if (!x?.versets?.[0]?.ar || !x.versets[0].sens) throw new Error('verset illisible ' + v); } return { controles: TEMOINS.length }; });
  await voir('hadiths contrôlés', async () => { const { hadiths } = await rassembler({ recherches: ['الأعمال بالنيات'], references: ['bukhari:1'], versets: [] }); if (!hadiths.has('bukhari:1')) throw new Error('bukhari:1 introuvable'); return { controles: hadiths.size }; });
  for (const id of TAFSIRS) await voir('tafsir ' + id, async () => {
    const f = await unFonds(), e = R?.editions?.[id]; if (!e) throw new Error('absent du registre'); const vides = [], coupes = []; let lus = 0;
    for (const v of TEMOINS) { const p = await f.trouver(id, v); if (!p) { vides.push(v); continue; } lus++; if (/[,،:]\s*$/.test(String(p[2]?.at?.(-1) ?? ''))) coupes.push(v); }      // trouver vérifie l'empreinte du bloc
    const manque = !e.t ? 'titre' : !e.a ? 'auteur' : !R.sources[e.s]?.l ? 'licence' : ''; if (!lus) throw new Error('aucun passage lisible'); if (manque) throw new Error('registre sans ' + manque);
    const permis = await transmissible(id) && !await incertain(id); return { titre: e.t, auteur: e.a, provenance: R.sources[e.s].n || e.s, licence: R.sources[e.s].l, transmissible: permis, controles: lus, vides, coupes, ...(!permis && { douteux: 'droit de transmission à l’IA non établi' }), ...(vides.length && { douteux: 'versets sans passage' }) };
  });
  await voir('tafsirs reçus par Nour', async () => { const p = await passages(['14:7', '2:153'], 'fr', { strict: true }); if (p.size < 3) throw new Error(`${p.size} passage(s) au lieu de 4`); return { controles: p.size }; });
  for (const id of await C.ouvrages('generation').then(l => l.filter(i => !TAFSIRS.includes(i)))) await voir('ouvrage ' + id, async () => { if (!await C.generable(id)) return { douteux: 'droit non établi : non transmis' }; const L = await C.livre(id); return { titre: L.fiche.titre, auteur: L.fiche.auteur_affiche, provenance: L.fiche.provenance, licence: L.fiche.licence, controles: L.U.length, ...(!L.prepare && { douteux: 'index périmé, refait en mémoire' }) }; });
  await voir('recueil : pertinence', async () => ({ controles: (await C.pertinenceHadiths(['bukhari:1'], ['الأعمال بالنيات'])).get('bukhari:1').pertinence >= .5 ? 1 : (() => { throw new Error('bukhari:1 jugé hors sujet'); })() }));
  await voir('récits signalés', async () => { const r = await C.signaler(['الشرب قائما']); if (!r.length) throw new Error('aucun récit'); return { controles: r.length }; });
  await voir('textes de l’app', async () => { if (!(await textes('ar')).livre.points) throw new Error('phrase absente'); return { controles: 1 }; });
  const lus = { disque: lectures.disque - avant.disque, site: lectures.site - avant.site }; return { pret: l.every(x => x.etat === 'présent'), lectures: lus, composants: l };
}
