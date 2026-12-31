import test from 'node:test';
import assert from 'node:assert/strict';
import { structurer, structure, controler, aRelire } from '../api/_affirmations.js';
const un = t => structurer({ id: 1, t, titre: 0, reperes: [] });

test('qui affirme : un avis rapporté garde son auteur et celui qui le rapporte', () => {
  const a = un("Ibn Rushd rapporte que, pour Abu Hanifa, la remise est obligatoire."); assert.ok(a.qui.includes('ibnrushd') && a.qui.includes('hanifa')); assert.equal(a.voix, 'rapportée'); assert.equal(a.jugement, 'obligatoire');
});
test('jugement et négation', () => {
  assert.equal(un('Ce jeûne n’est pas obligatoire.').jugement, 'non obligatoire'); assert.equal(un('Il n’est pas permis de manger.').jugement, 'interdit'); assert.equal(un('It is not allowed to sell it.').jugement, 'interdit'); assert.equal(un('ولا يجوز البيع').jugement, 'interdit'); assert.equal(un('يجب القضاء').jugement, 'obligatoire'); assert.equal(un('Le livre date du sixième siècle.').jugement, null);
});
test('portée, condition, exception, doute', () => {
  assert.equal(un('Tous les savants l’acceptent.').portee, 'tous'); assert.equal(un('Certains savants l’acceptent.').portee, 'certains'); assert.equal(un('La majorité le permet.').portee, 'majorité');
  assert.ok(un('Si les héritiers acceptent, le legs est permis.').conditions.length); assert.ok(un('C’est permis, sauf dans le désert.').exceptions.length); assert.equal(un('Il est possible que ce soit permis.').certitude, 'possible');
});
const A = l => structure({ U: l.map(([t, plus], i) => ({ id: i + 1, t, titre: 0, section: 1, reperes: (t.match(/\[\[p:[^\]]+\]\]/g) || []).map(b => ({ brut: b, k: 'p', ref: b.slice(4, -2).replace(':', '/') })), ...plus })) });
const regles = l => controler(A(l)).map(x => x.regle);
test('la conclusion dépend des phrases qui la précèdent sur le même sujet', () => {
  const s = A([['Pour Malik, le don de la voiture est permis avant la remise. [[p:bidayamujtahid:15:8]]'], ['En résumé, le don de la voiture est permis.']]); assert.equal(s.at(-1).role, 'conclusion'); assert.deepEqual(s.at(-1).depend, [1]);
});
test('un avis attribué ne devient pas une règle dans la conclusion', () => assert.ok(regles([['Pour Malik, le don de la voiture est permis avant la remise. [[p:bidayamujtahid:15:8]]'], ['En résumé, le don de la voiture est permis.']]).includes('avis devenu règle')));
test('« don », « bien », « en » ne sont pas des négations', () => { assert.equal(un('Le don est permis.').jugement, 'permis'); assert.equal(un('En somme, un bien est permis.').jugement, 'permis'); });
test('un avis donné à un autre auteur est vu', () => assert.ok(regles([['Pour Malik, le don de la voiture est permis. [[p:malik:1]]'], ['En résumé, pour Abu Hanifa, le don de la voiture est permis.']]).includes('avis donné à un autre')));
test('la conclusion garde la condition de ses preuves', () => assert.ok(regles([['Le legs à un héritier est permis si les autres héritiers acceptent. [[p:bidayamujtahid:16:2]]'], ['En résumé, le legs à un héritier est permis.']]).includes('condition perdue')));
test('la conclusion n’élargit pas la portée', () => assert.ok(regles([['Certains savants permettent le regroupement des prières. [[p:bidayamujtahid:2:1]]'], ['En résumé, tous les savants permettent le regroupement des prières.']]).includes('portée élargie')));
test('un doute ne devient pas une certitude', () => assert.ok(regles([['Il est possible que le regroupement des prières soit permis. [[p:malik:1]]'], ['En résumé, le regroupement des prières est permis.']]).includes('doute effacé')));
test('un jugement renversé est vu', () => assert.ok(regles([['Le jeûne du voyageur n’est pas obligatoire. [[p:malik:1]]'], ['En résumé, le jeûne du voyageur est obligatoire.']]).includes('jugement renversé')));
test('deux auteurs opposés ne font pas un défaut', () => assert.deepEqual(regles([['Pour Malik, la vente est permise. [[p:malik:1]]'], ['Pour ash-Shafi’i, la vente est interdite. [[p:malik:1]]'], ['En résumé, les écoles divergent sur la vente.']]), []));
test('une conclusion fidèle passe', () => assert.deepEqual(regles([['Pour Malik, le legs est permis si les héritiers acceptent. [[p:malik:1]]'], ['En résumé, pour Malik, le legs est permis si les héritiers acceptent.']]), []));
test('la relecture par IA n’est demandée que pour les phrases en doute', () => {
  const s = A([['Pour Malik, le legs est permis. [[p:malik:1]]'], ['En résumé, le legs est permis.']]), r = aRelire(s, controler(s)); assert.equal(r.length, 1); assert.equal(r[0].conclusion.id, 2); assert.deepEqual(r[0].premisses.map(x => x.id), [1]); assert.equal(aRelire(s, []).length, 0);
});
