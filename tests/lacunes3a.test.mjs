// Registre des lacunes : pourquoi une question reste sans réponse complète, sans rien garder de la personne.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CODES, lacunes, fiche, reunir } from '../api/_lacunes.js';
import * as M from '../api/_moteur.js';
const de = async q => lacunes(await M.documenter({ question: q }));
test('onze codes, ceux de la demande', () => assert.deepEqual(Object.keys(CODES), ['SOURCE_ABSENTE', 'SOURCE_INCOMPLETE', 'PASSAGE_NON_RETROUVE', 'CONCEPT_INCONNU', 'TRADUCTION_INSUFFISANTE', 'ATTRIBUTION_INCERTAINE', 'DIVERGENCE_NON_DOCUMENTEE', 'EDITION_NON_IDENTIFIEE', 'DROITS_NON_CONFIRMES', 'VALIDATION_HUMAINE_REQUISE', 'CONTEXTE_UTILISATEUR_INSUFFISANT']));
test('un sujet que le dictionnaire ignore, un fait qui manque', async () => { assert.ok((await de('Can I shift my debt onto someone who owes me?')).some(x => x.code === 'CONCEPT_INCONNU')); assert.ok((await de("J'ai rompu mon jeûne, que faire ?")).some(x => x.code === 'CONTEXTE_UTILISATEUR_INSUFFISANT')); });
test('aucun mot de la question, aucun nom, aucun numéro ne passe', async () => {
  const q = "Je m'appelle Zoubida Testeur, 06 12 34 56 78, zoubida@example.org : mon mari Karim a divorcé par SMS", l = await de(q), s = JSON.stringify(l); for (const m of ['Zoubida', 'Testeur', '12 34', 'example', 'Karim', 'SMS']) assert.ok(!s.includes(m), m);
  assert.throws(() => fiche({ code: 'CONCEPT_INCONNU', sujet: 'zoubida@example.org' }), /refus/); assert.throws(() => fiche({ code: 'CONCEPT_INCONNU', sujet: 'garant', question: q }), /refus/); assert.throws(() => fiche({ code: 'AUTRE', sujet: 'garant' }), /inconnu/); assert.throws(() => fiche({ code: 'CONCEPT_INCONNU', sujet: 'garant', origine: 'conversation' }), /refus/);
});
test('les mêmes lacunes se comptent ensemble, la plus fréquente d’abord', () => { const a = fiche({ code: 'CONCEPT_INCONNU', sujet: 'garant', discipline: 'fiqh' }), b = fiche({ code: 'SOURCE_ABSENTE', sujet: 'hidaya' }), r = reunir([b, a, a]); assert.equal(r[0].sujet, 'garant'); assert.equal(r[0].nombre, 2); assert.equal(r.length, 2); });
test('le registre écrit est propre : codes connus, aucune connaissance religieuse ajoutée, rien de validé', () => { const R = JSON.parse(readFileSync(new URL('../docs/qualite/v4/lacunes.json', import.meta.url))); assert.ok(R.lacunes.length > 60); for (const x of R.lacunes) { assert.ok(CODES[x.code], x.code); assert.equal(x.etat, 'ouverte'); assert.ok(x.preuve); } assert.equal(new Set(R.lacunes.map(x => x.id)).size, R.lacunes.length); });
