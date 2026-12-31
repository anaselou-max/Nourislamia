// Dictionnaire scientifique : chaque définition est une phrase du livre, chaque niveau dit ce qui a vraiment été fait.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../api/_corpus.js';
const D = JSON.parse(readFileSync(new URL('../assets/corpus/dictionnaire.json', import.meta.url)));
const CHAMPS = ['id', 'terme', 'variantes', 'racine', 'formes', 'translitterations', 'discipline', 'sous_discipline', 'definition', 'explication', 'synonymes', 'expressions', 'associes', 'opposes', 'distinguer', 'conditions', 'exceptions', 'references', 'divergences', 'traductions', 'provenance', 'niveau', 'date', 'version'];

test('chaque fiche a tous ses champs ; ce qui manque est dit « inconnu », jamais inventé', () => { for (const c of D.concepts) assert.deepEqual(Object.keys(c), CHAMPS, c.id); assert.ok(D.concepts.some(c => c.definition === 'inconnu')); });
test('une définition est mot pour mot dans le passage nommé', async () => {
  const l = D.concepts.filter(c => c.definition !== 'inconnu'); assert.ok(l.length >= 28, String(l.length)); for (const c of l) { const [i, r] = c.definition.passage.split('/'), U = (await C.livre(i)).U.filter(u => u.ref === r); assert.ok(U.some(u => u.t.includes(c.definition.texte)), c.id); assert.ok(c.explication.note.includes('non relue')); }
});
test('les niveaux se comptent et personne n’est dit avoir validé', () => {
  const n = k => D.concepts.filter(c => c.niveau[k]).length; assert.deepEqual(D.inventaire, { crees: D.concepts.length, documentes: n('documente'), utilisables: n('utilisable'), definis: n('defini'), valides: 0 }); assert.equal(n('valide'), 0); for (const c of D.concepts) { if (c.niveau.defini) assert.ok(c.niveau.documente, c.id); if (c.niveau.documente) assert.ok(c.references.length, c.id); }
});
test('les renvois d’une fiche existent', async () => { const ids = new Set(D.concepts.map(c => c.id)); for (const c of D.concepts) for (const x of [...c.associes, ...c.distinguer.map(d => d.id), ...c.opposes]) assert.ok(ids.has(x), c.id + ' → ' + x); for (const k of new Set(D.concepts.flatMap(c => [...c.references, ...c.divergences, ...c.exceptions]))) { const [i, r] = k.split('/'); assert.ok((await C.livre(i)).U.some(u => u.ref === r), k); } });
