// Phase 3A : les livres des écoles, déjà lisibles dans l'app et sous licence libre, servent de renfort à la recherche par école (jamais en production).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../api/_corpus.js';
import * as M from '../api/_moteur.js';
const question = 'Toucher une femme annule-t-il les ablutions selon les quatre écoles ?', plan = { recherches: ['لمس المرأة ينقض الوضوء', 'مس النساء الوضوء'] };

test('un livre de renfort ne se mêle pas à la recherche générale ni à la rareté des mots', async () => {
  const g = await C.ouvrages('generation'), r = await C.renforts(); assert.deepEqual([...r].sort(), ['mabsut', 'mughni', 'umm']); assert.ok(!g.some(i => r.includes(i)));
  for (const i of r) { const f = await C.fiche(i); assert.equal(f.droits.transmission_ia, 'oui'); assert.equal(f.licence, 'CC BY-SA 4.0'); assert.ok(await C.generable(i)); assert.equal(f.niveaux.valide, null); }
});
test('chaque école reçoit un passage de son propre livre, avec un statut exact', async () => {
  const D = await M.documenter({ question, plan }), E = D.ecoles, de = (e, l) => E[e].avis.filter(a => a.passage.startsWith(l + '/'));
  for (const [e, l] of [['hanafi', 'mabsut'], ['shafii', 'umm'], ['hanbali', 'mughni']]) { assert.ok(de(e, l).length, e + ' ' + JSON.stringify(E[e])); assert.equal(E[e].livre_de_l_ecole, true); const p = D.passages.get(de(e, l)[0].passage); assert.equal(p.ecole, e); assert.ok(!/Ibn Rushd/.test(p.etiquette)); }
  assert.match(de('hanafi', 'mabsut')[0].statut, /as-Sarakhsi.*pas forcément/); assert.match(de('shafii', 'umm')[0].statut, /propre livre/); assert.match(de('hanbali', 'mughni')[0].statut, /Ibn Qudama/);
  assert.match(D.passages.get(de('hanbali', 'mughni')[0].passage).etiquette, /incomplet/); assert.match(M.REGLES, /avis d'une autre école/);
});
test('sans question sur les écoles, aucun renfort n’est ouvert', async () => { const D = await M.documenter({ question: 'Comment faire les ablutions ?', plan: { recherches: ['صفة الوضوء'] } }); assert.ok(![...D.passages.keys()].some(k => /^(?:mabsut|umm|mughni)\//.test(k))); });
test('un livre d’école retiré ou exclu par réglage n’est plus transmis', async () => { process.env.NOUR_EXCLURE_IA = 'mabsut'; try { const D = await M.documenter({ question, plan }); assert.ok(![...D.passages.keys()].some(k => k.startsWith('mabsut/'))); } finally { delete process.env.NOUR_EXCLURE_IA; } });
test('un livre d’école qui expose l’avis d’un autre le dit dans son statut', () => {
  assert.match(M.statutAvis('hanafi', 'mabsut', 'وقال الشافعي النكاح لا يجوز بغير ولي وحجتنا في ذلك'), /rapporte aussi un avis chafi'ite/); assert.doesNotMatch(M.statutAvis('hanafi', 'mabsut', 'قال والحلي عندنا نصاب للزكاة'), /rapporte aussi/); assert.doesNotMatch(M.statutAvis('shafii', 'umm', 'قال الشافعي ومن أكل ناسيا'), /rapporte aussi/);
});
test('« selon les écoles » demande bien une comparaison', async () => { const { comprendre } = await import('../api/_question.js'); for (const q of ['La préemption du voisin selon les écoles', 'Que disent les écoles sur la prière assise ?', 'ما رأي المذاهب في لمس المرأة']) assert.ok(comprendre(q).compare, q); assert.ok(!comprendre('Quelles sont les écoles coraniques de mon quartier ?').compare); });
