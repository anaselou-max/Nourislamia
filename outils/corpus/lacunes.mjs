// outils/corpus/lacunes.mjs — Écrit docs/qualite/v4/lacunes.json d'après nos mesures, le registre et le dictionnaire. Aucune question de lecteur n'y entre.
//   node outils/corpus/lacunes.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CODES, fiche, reunir } from '../../api/_lacunes.js';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const lire = f => JSON.parse(readFileSync(f)), E = lire('docs/qualite/v4/evaluation-apres.json').questions, reg = Object.values(lire('assets/corpus/registre.json').ouvrages), dico = lire('assets/corpus/dictionnaire.json').concepts, cand = lire('docs/science/phase-3a/ouvrages-candidats.json').ouvrages, l = [], add = x => l.push(fiche(x));
// Mesure de recherche : sujet hors du dictionnaire, ou reconnu sans bon passage
for (const x of E) if (!x.r10 && x.groupe !== 'hors') { if (x.groupe === 'sans' || !x.passages) continue; add({ code: x.groupe === 'ecart' ? 'CONCEPT_INCONNU' : 'PASSAGE_NON_RETROUVE', sujet: x.famille, discipline: x.discipline, langue: x.langue, origine: 'mesure', preuve: `question d'évaluation ${x.id}`, priorite: x.groupe === 'ecart' ? 1 : 2 }); }
const cites = new Set(lire('docs/science/usages-universitaires.json').filter(u => /^[12] /.test(u.categorie)).map(u => u.ouvrage));
for (const o of reg) {
  const p = cites.has(o.id) ? 1 : 3; if (o.completude === 'sans texte') add({ code: 'SOURCE_ABSENTE', sujet: o.id, discipline: o.discipline, origine: 'registre', preuve: 'fiche sans texte' + (p === 1 ? ', cité dans un programme universitaire' : ''), priorite: p }); else if (o.completude === 'incomplet') add({ code: 'SOURCE_INCOMPLETE', sujet: o.id, discipline: o.discipline, origine: 'registre', preuve: o.parties_absentes || 'incomplet', priorite: p });
  if (o.niveaux?.generation && o.editeur_scientifique === 'inconnu') add({ code: 'EDITION_NON_IDENTIFIEE', sujet: o.id, discipline: o.discipline, origine: 'registre', preuve: 'donné à l’IA, éditeur scientifique inconnu', priorite: 2 });
}
for (const o of cand) if (!/^oui/.test(o.droit_reprise)) add({ code: 'DROITS_NON_CONFIRMES', sujet: 'candidat:' + o.id, discipline: o.discipline, origine: 'registre', preuve: o.motif_droits, priorite: 2 });
// Le dictionnaire : un mot absent d'une langue, une définition à relire, une attribution à deux voix
for (const [k, g] of [['ms_id', 'ms'], ['ur', 'ur']]) for (const d of ['fiqh', 'mustalah']) { const m = dico.filter(c => c.discipline === d && c.traductions[k] === 'inconnu'); if (m.length) add({ code: 'TRADUCTION_INSUFFISANTE', sujet: 'dictionnaire:' + d, discipline: d, langue: g, origine: 'dictionnaire', preuve: `${m.length} notions sans mot dans cette langue : ${m.slice(0, 12).map(c => c.id).join(' ')}${m.length > 12 ? '…' : ''}`, priorite: 2 }); }
for (const c of dico.filter(c => c.niveau.defini)) add({ code: 'VALIDATION_HUMAINE_REQUISE', sujet: 'definition:' + c.id, discipline: c.discipline, origine: 'dictionnaire', preuve: c.definition.passage, priorite: 2 });
for (const k of ['mabsut', 'umm', 'mughni']) add({ code: 'ATTRIBUTION_INCERTAINE', sujet: 'avis-dans:' + k, discipline: 'fiqh', origine: 'registre', preuve: 'l’auteur y expose aussi l’avis d’autrui ; le programme ne sépare pas toujours les deux voix', priorite: 1 });
add({ code: 'DIVERGENCE_NON_DOCUMENTEE', sujet: 'ecole:hanbali', discipline: 'fiqh', origine: 'registre', preuve: 'al-Mughni n’a pas ses chapitres sur la prière : avis hanbalites lus seulement chez Ibn Rushd', priorite: 1 });
const R = reunir(l), n = Object.fromEntries(Object.keys(CODES).map(k => [k, R.filter(x => x.code === k).length])); n.CONTEXTE_UTILISATEUR_INSUFFISANT = 'repéré pendant une question, rien n’est enregistré';
writeFileSync('docs/qualite/v4/lacunes.json', `{"note":${JSON.stringify('Lacunes trouvées par nos mesures, jamais dans une conversation. Aucune question, aucune personne. Une lacune ne se ferme qu’après un contrôle documentaire.')},"codes":${JSON.stringify(CODES)},"bilan":${JSON.stringify(n)},"lacunes":[\n${R.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`); console.log(R.length, n);
