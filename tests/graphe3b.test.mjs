import test from 'node:test';
import assert from 'node:assert/strict';
import { construire3, conclure, proposer, INTERDITS } from '../outils/graphe/v3.mjs';
const G = await construire3();
test('V3 garde tout V2 et ajoute les ouvrages malikites', async () => {
  const { construire } = await import('../outils/graphe/v2.mjs'), V2 = await construire(), ids = new Set(G.relations.map(r => r.id)); assert.ok(V2.relations.every(r => ids.has(r.id))); for (const o of ['khalil', 'dardir', 'dusuqi', 'mawwaq', 'hattab', 'bayan', 'mudawwana', 'risala']) assert.ok(G.noeuds.some(n => n.id === 'ouvrage:' + o), o);
});
test('chaque relation dit d’où elle vient et n’est validée par personne', () => { for (const r of G.relations) { assert.ok(r.provenance && r.statut && r.source, r.id); assert.notEqual(r.statut, 'validée'); } });
test('commenter un livre n’est pas adopter ses avis', () => { const r = conclure(G, 'ouvrage:dardir', 'adopte', 'ouvrage:khalil'); assert.equal(r.permis, false); assert.match(r.pourquoi, /comment/); });
test('être enseigné ne donne pas une position officielle', () => { const r = conclure(G, 'ouvrage:khalil', 'position_ecole', 'programme:habous-thanawi'); assert.equal(r.permis, false); assert.match(r.pourquoi, /enseign/); });
test('un commentaire de commentaire : le chemin est donné, sa force est celle du plus faible maillon', () => { const r = conclure(G, 'ouvrage:dusuqi', 'porte_sur', 'ouvrage:khalil'); assert.equal(r.permis, true); assert.equal(r.chemin.length, 2); assert.match(r.statut, /non relu|à valider/); });
test('sans relation, on ne conclut rien', () => { const r = conclure(G, 'ouvrage:khalil', 'adopte', 'ouvrage:mughni'); assert.equal(r.permis, false); assert.match(r.pourquoi, /aucune relation/); });
test('une relation proposée ne sert jamais de preuve', () => { const g = proposer(G, { de: 'ouvrage:khalil', type: 'commente', vers: 'ouvrage:mughni', par: 'IA' }); const r = conclure(g, 'ouvrage:khalil', 'porte_sur', 'ouvrage:mughni'); assert.equal(r.permis, false); assert.match(r.pourquoi, /proposée/); assert.equal(G.propositions.length, 0); });
test('cinq déductions interdites au moins, chacune expliquée', () => { assert.ok(Object.keys(INTERDITS).length >= 5); for (const v of Object.values(INTERDITS)) assert.ok(v.length > 20); });
