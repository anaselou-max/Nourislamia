// api/_prealable.js — Avant tout essai payant : chaque texte que Nour doit lire est-il là, entier, à la bonne adresse, et permis ? Aucun appel à l'IA.
// Rend { pret, composants } : un composant absent ou douteux est nommé, avec la raison. outils/qualite/prealable.mjs le lance ici ; la version d'essai le lance chez elle (chat.js).
import { lire, textes } from './_langues.js';
import { lectures, passages, unFonds, fichesLivres } from './_livres.js';
import { incertain, transmissible } from './_droits.js';
import { verset, recueil } from './_imam.js';
import { phase2, planComplet } from './_niveaux.js';
import { controle4b, controle4c, contexteCible, livresNommes, selection4d, quatreNiveaux } from './_version.js';
import { MODELE } from './_ia.js';
import { VERSION } from './_consignes.js';
import { limites } from './_couts.js';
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
  for (const id of C.demandesEnPrive()) await voir('livre ouvert en privé ' + id, async () => { if (!await C.generable(id)) return { douteux: 'droit non établi : non transmis' }; const L = await C.livre(id); return { titre: L.fiche.titre, provenance: L.fiche.provenance, licence: L.fiche.licence, controles: L.U.length }; });
  await voir('recueil : pertinence', async () => ({ controles: (await C.pertinenceHadiths(['bukhari:1'], ['الأعمال بالنيات'])).get('bukhari:1').pertinence >= .5 ? 1 : (() => { throw new Error('bukhari:1 jugé hors sujet'); })() }));
  await voir('récits signalés', async () => { const r = await C.signaler(['الشرب قائما']); if (!r.length) throw new Error('aucun récit'); return { controles: r.length }; });
  await voir('textes de l’app', async () => { if (!(await textes('ar')).livre.points) throw new Error('phrase absente'); return { controles: 1 }; });
  // Le moteur tourne vraiment, sur une question étrangère à tout essai : passages, contexte, découpage d'un tafsir long, dossier remis à l'IA
  await voir('moteur V3', async () => {
    if (!phase2()) return { douteux: 'éteint : NOUR_PHASE2 absent' }; const M = await import('./_moteur.js'), D = await M.documenter({ question: 'Quand faut-il donner la zakat al-fitr ?', plan: { recherches: ['زكاة الفطر'] } }), t = M.dossier(D), P = [...D.passages];
    if (!P.length || !P.every(([k, p]) => t.length && fichesLivres(new Map([[k, p]])).includes(`[[p:${k.replace('/', ':')}]]`))) throw new Error('passages non transmis'); return { controles: P.length, etapes: D.J.l.length };
  });
  await voir('dictionnaire des concepts', async () => { const { reconnaitre } = await import('./_concepts.js'), r = reconnaitre('كليت وأنا ناسي فرمضان'); if (!r.themes.length) throw new Error('aucun sujet reconnu'); return { controles: r.themes.length, version: r.version }; });
  await voir('découpage d’un tafsir long', async () => { const p = (await passages(['2:282'], 'fr', { requetes: ['كتابة الدين'], strict: true })).get('ibnkathir/2:282'); if (!/\[…\]/.test(p?.t || '')) throw new Error('coupe non signalée'); return { controles: p.t.length }; });
  await voir('vérificateur', async () => { const { analyser } = await import('./_verifier.js'), A = await analyser('Le Prophète ﷺ a dit que le café est interdit.', { lang: 'fr', question: '', hadiths: new Map(), passages: new Map() }); if (!A.U.some(u => u.fautes.length)) throw new Error('une fausse attribution passe'); return { controles: 1 }; });
  const G = Object.values((await C.registre()).ouvrages), n = k => G.filter(o => o.niveaux[k]).map(o => o.id), { l: H } = await recueil();
  const version = { consignes: VERSION, essai: process.env.NOUR_ESSAI || '', phase2: phase2(), correction: process.env.NOUR_CORRECTION === '1', controle_4b: controle4b(), controle_4c: controle4c(), contexte_4c: contexteCible(), selection_4d: selection4d(), quatre_niveaux: quatreNiveaux(), livres_en_prive: C.demandesEnPrive(), livres_nommes: livresNommes(), plan: planComplet(), modele: MODELE, limites: limites(), hadiths: { controles: H.length, donnes_a_l_ia: H.filter(h => !h.m).length }, lisibles: n('lecture').length, recherchables: n('recherche'), transmissibles: n('generation'), empreintes: Object.fromEntries(G.filter(o => o.niveaux.recherche).map(o => [o.id, o.empreinte])) };
  const lus = { disque: lectures.disque - avant.disque, site: lectures.site - avant.site }; return { pret: l.every(x => x.etat === 'présent'), lectures: lus, version, composants: l };
}
