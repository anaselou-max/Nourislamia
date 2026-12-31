// outils/corpus/registre.mjs — Écrit assets/corpus/registre.json : la fiche scientifique de chaque ouvrage du catalogue.
//   node outils/corpus/registre.mjs
// Sources : docs/science/ouvrages.json et assets/livres/registre.json. Une donnée absente s'écrit « inconnu ». Rien n'est supposé.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const D = new URL('../../', import.meta.url), json = f => JSON.parse(readFileSync(new URL(f, D))), L = json('assets/livres/registre.json'), O = json('docs/science/ouvrages.json');

// ── OUVRAGES CONNECTÉS AU MOTEUR ── ajouter un livre se fait ici, après contrôle de ses droits
// generation : ses passages peuvent être donnés à l'IA. recherche : le programme sait y chercher, mais rien n'en part.
const CONNECTES = {
  nukhba: { forme: 'expose', generation: true, sous: ['definitions', 'terminologie'] },
  ibnsalah: { forme: 'expose', generation: true, sous: ['definitions', 'methode'] },
  malik: { forme: 'transmission', generation: true, sous: ['recits', 'avis de Malik'] },
  bidayamujtahid: { forme: 'expose', generation: true, compare: true, sous: ['droit comparé'] },
  // renfort : ouvert seulement quand la question porte sur les écoles
  mabsut: { forme: 'expose', generation: true, renfort: true, sous: ['droit hanafite'] },
  umm: { forme: 'expose', generation: true, renfort: true, sous: ["droit chafi'ite"] },
  mughni: { forme: 'expose', generation: true, renfort: true, sous: ['droit hanbalite'] }
};
// Les six recueils : l'IA n'en lit que l'extrait contrôlé (api/_preuves.js). Les autres récits sont seulement signalés par leur référence (outils/corpus/recits.mjs).
const EXTRAIT = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'];
const PAR_VERSET = ['mukhtasar', 'sadi', 'ibnkathir'];
// Croyance : aucun de ces livres ne va à l'IA avant l'avis du Conseil scientifique
const SENSIBLES = new Set(O.filter(o => o.discipline === 'aqida').map(o => o.identifiant));
const DISCIPLINE = { nukhba: 'mustalah', ibnsalah: 'mustalah', bidayamujtahid: 'fiqh_compare', malik: 'hadith_fiqh' };
const date = id => { try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', `assets/livres/${id}`], { cwd: D }).toString().trim() || 'inconnu'; } catch (e) { return 'inconnu'; } };

const ouvrages = {};
for (const o of O) {
  const id = o.identifiant, e = L.editions[id], c = CONNECTES[id], v = PAR_VERSET.includes(id), s = e && L.sources[e.s], ia = o.droit_transmission_ia;
  const permis = ia === 'oui' && o.droit_indexation === 'oui' && !SENSIBLES.has(id);
  if ((c?.generation) && !permis) throw new Error(`${id} : droits insuffisants pour la génération`);
  ouvrages[id] = {
    id, edition: e ? `${id}@${e.h}` : 'inconnu', auteur: o.auteur_complet, auteur_affiche: o.auteur_affiche, mort: o.deces_hegire, titre: o.titre_arabe, titres_autres: [...new Set([o.translitteration, e?.t, e?.w, e?.ar].filter(t => t && t !== o.titre_arabe))],
    discipline: DISCIPLINE[id] || o.discipline, sous_discipline: o.sous_discipline, nature: o.nature, ecole: o.ecole, langue: o.langue_originale, provenance: o.provenance, adresse: o.adresse_source, licence: o.licence,
    completude: !e ? 'sans texte' : e.e === 'complet' ? 'complet : aucune partie manquante connue' : e.e === 'incertain' ? 'intégralité non établie' : 'incomplet', parties_absentes: e?.mq ? 'parties très incomplètes ici : ' + e.mq.join('، ') : e?.q?.part ? `environ ${e.q.part} % des textes manquent` : e?.e === 'incertain' ? 'des traités parfois imprimés avec ce livre n’ont pas été trouvés' : e && e.e !== 'complet' ? JSON.stringify(e.q).replace(/([:,])/g, '$1 ') : o.parties_manquantes, editeur_scientifique: o.editeur_scientifique_محقق, qualite: o.qualite_numerisation, controle: o.controle_documentaire, reserves: o.reserves,
    droits: { utilisation: s?.d.lecture || 'inconnu', indexation: o.droit_indexation, transmission_ia: ia },
    // Cinq niveaux séparés. « controle » et « valide » demandent une personne : aucun programme ne les met à vrai.
    niveaux: { lecture: !!e, recherche: !!c || v || EXTRAIT.includes(id), generation: !!(c?.generation) || (v && permis), controle: false, valide: null },
    connecte: !!c, acces: c ? 'mots' : v ? 'verset' : EXTRAIT.includes(id) ? 'extrait contrôlé' : 'aucun', forme: c?.forme || '', compare: !!c?.compare, ...(c?.renfort && { renfort: true }), usages: c?.sous || [], reserve_conseil: SENSIBLES.has(id),
    passages: e?.u || 0, empreinte: e?.h || '', modifie: e ? date(id) : 'inconnu'
  };
}
const sortie = { note: 'Écrit par outils/corpus/registre.mjs. Classements faits par IA, sans relecture humaine. Aucune édition imprimée n’a été comparée : « complet » veut dire qu’aucun manque n’est connu.', version: '2026-12-29', ouvrages };
writeFileSync(new URL('assets/corpus/registre.json', D), '{"note":' + JSON.stringify(sortie.note) + ',"version":' + JSON.stringify(sortie.version) + ',"ouvrages":{\n' + Object.values(ouvrages).map(o => JSON.stringify(o.id) + ':' + JSON.stringify(o)).join(',\n') + '\n}}\n');
const l = Object.values(ouvrages); console.log(l.length, 'ouvrages ;', Object.fromEntries(['lecture', 'recherche', 'generation', 'controle', 'valide'].map(n => [n, l.filter(o => o.niveaux[n]).length])));
