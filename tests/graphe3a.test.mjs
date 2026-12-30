// Graphe V2 : chaque relation dit d'où elle vient ; aucune conclusion ne dépasse ce que le passage écrit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { construire, abus, permet, mesurer, TYPES } from '../outils/graphe/v2.mjs';
const G = await construire();
test('chaque relation a un identifiant stable, une source, une provenance, un statut et une version', async () => {
  const ids = new Set(); for (const r of G.relations) { for (const k of ['id', 'de', 'type', 'vers', 'source', 'passage', 'provenance', 'statut', 'version']) assert.ok(r[k] !== undefined && r[k] !== '', `${r.de} ${r.type} ${k}`); assert.ok(!ids.has(r.id), r.id); ids.add(r.id); assert.ok(!/valid(?:é|ée) par une personne/.test(r.statut)); }
  const H = await construire(); assert.deepEqual(H.relations.map(r => r.id), G.relations.map(r => r.id)); const n = new Set(G.noeuds.map(x => x.id)); for (const r of G.relations) assert.ok(n.has(r.de) && n.has(r.vers), r.id); for (const x of G.noeuds) assert.ok(TYPES.includes(x.type), x.type);
  assert.deepEqual(G.refusees, []); assert.equal(G.noeuds.filter(x => x.type === 'validation').length, 0);
});
test('ce qu’une relation ne permet jamais de conclure', () => {
  for (const [r, c] of [['cite_dans', 'adopte'], ['rapporte_par', 'adopte'], ['cite_dans', 'authentifie'], ['rapporte_par', 'consensus_etabli'], ['proche_de', 'meme_hadith'], ['attribue_a', 'position_ecole'], ['ecrit_par', 'adopte'], ['mentionne', 'adopte']]) assert.equal(permet(r, c), false, r + ' ' + c);
  assert.equal(permet('valide_par', 'authentifie'), true); assert.equal(permet('attribue_a', 'adopte'), true); assert.equal(permet('relation_inconnue', 'adopte'), false);
});
test('sur ses propres cas : aucune phrase juste refusée, et chaque règle voit quelque chose', async () => { const m = await mesurer(G); assert.equal(m.bilan['justes refusées'], 0, JSON.stringify(m.cas.filter(x => x.juste && x.vue))); for (const r of new Set(m.cas.map(x => x.regle))) assert.ok(m.cas.some(x => x.regle === r && !x.juste && x.vue), r); });
test('sans relation connue, le graphe se tait au lieu de deviner', () => assert.deepEqual(abus('Ibn Rushd pense que la pluie est utile.', 'bidayamujtahid/19:1', G), []));
