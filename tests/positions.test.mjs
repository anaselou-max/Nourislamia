import test from 'node:test';
import assert from 'node:assert/strict';
import { positions, rapprocher, CAS, statutDe, STATUTS } from '../api/_positions.js';

const p = (livre, t, plus = {}) => ({ livre, t, titre: '', ecoles: [], role: 'preuve', compare: livre === 'bidayamujtahid', ...plus });
const D = l => ({ passages: new Map(l), ecoles: {}, sous: [], demandes: [] });
test('huit cas distincts, aucun ne s’appelle « contradiction » tout court', () => { assert.equal(Object.keys(CAS).length, 8); assert.ok(!Object.keys(CAS).includes('contradiction')); });
test('Ibn Rushd : chaque avis avec son auteur, sa preuve et le texte exact', () => {
  const r = positions(D([['bidayamujtahid/15:9', p('bidayamujtahid', 'فمالك: القبض عنده في الهبة من شروط التمام لا من شروط الصحة، وهو عند الشافعي وأبي حنيفة من شروط الصحة. وقال أحمد وأبو ثور: تصح الهبة بالعقد، وليس القبض من شروطها أصلا.')]]));
  const q = r.positions.map(x => x.qui).flat(); for (const e of ['maliki', 'shafii', 'hanafi', 'hanbali']) assert.ok(q.includes(e), e); for (const x of r.positions) { assert.equal(x.passage, 'bidayamujtahid/15:9'); assert.ok(x.mots.length > 5); assert.equal(x.rapporte_par, 'Ibn Rushd'); }
});
test('aucune opposition n’est fabriquée : deux textes qui parlent sans se contredire restent côte à côte', () => {
  const r = positions(D([['malik/1', p('malik', 'قال مالك الأمر عندنا أن يتوضأ')], ['ibnsalah/2', p('ibnsalah', 'والمرسل هو قول التابعي')]])); assert.equal(r.cas, null); assert.equal(r.divergence_dite, false);
});
test('une divergence n’est dite que si un passage la dit', () => { const r = positions(D([['bidayamujtahid/1:52', p('bidayamujtahid', 'اختلف علماء الأمصار في انتقاض الوضوء على ثلاثة مذاهب')]])); assert.equal(r.divergence_dite, true); assert.equal(r.cas, 'divergence juridique'); });
test('rapprocher : quand le passage donne la conciliation, c’est une contradiction apparente', () => {
  assert.equal(rapprocher([p('bidayamujtahid', 'حديثان متعارضان ثابتان فمن ذهب مذهب الجمع حمل حديث أبي أيوب على الصحاري وحمل حديث ابن عمر على السترة')]).cas, 'contradiction apparente');
  assert.equal(rapprocher([p('bidayamujtahid', 'لا تجب إلا إذا استطاع، ويستثنى من ذلك المريض')]).cas, 'exception'); assert.equal(rapprocher([]).cas, 'information insuffisante'); assert.equal(rapprocher([p('ibnsalah', 'وهذا اصطلاح لبعضهم ومنهم من يسميه مقطوعا')]).cas, 'différence de classification');
});
test('le programme ne choisit jamais un avis', () => { const r = positions(D([['bidayamujtahid/1', p('bidayamujtahid', 'قال مالك يجوز وقال الشافعي لا يجوز')]])); assert.equal(r.retenu, undefined); assert.match(r.regle, /ne choisis pas/i); });
test('statuts : huit, sans pourcentage', () => { assert.equal(Object.keys(STATUTS).length, 8); assert.ok(!JSON.stringify(STATUTS).match(/%|pour ?cent|certitude/i)); });
test('le statut d’une affirmation vient de sa preuve, pas de son assurance', () => {
  assert.equal(statutDe({ preuves: ['5:6'], qui: [], statut: 'direct' }), 'etabli'); assert.equal(statutDe({ preuves: ['bidayamujtahid/1:52'], qui: ['ibnrushd'], statut: 'direct' }), 'rapporte'); assert.equal(statutDe({ preuves: ['sadi/4:11'], qui: [], statut: 'interpretation' }), 'interprete');
  assert.equal(statutDe({ preuves: [], qui: [], religieux: true }), 'inverifiable'); assert.equal(statutDe({ preuves: ['malik/1'], qui: ['malik'], statut: 'divergence' }), 'divergence'); assert.equal(statutDe({ preuves: ['malik/1'], qui: [], statut: 'partiel' }), 'insuffisant'); assert.equal(statutDe({ question: true }), 'clarification'); assert.equal(statutDe({ preuves: ['malik/1'], qui: ['malik'], statut: 'direct', sensible: true, jugement: 'interdit' }), 'relecture');
});
test('un transmetteur n’est pas un avis ; Abu Dawud n’est pas Dawud', () => {
  assert.deepEqual(positions(D([['ibnsalah/364', p('ibnsalah', 'وفي أتباع التابعين رواية مالك عن الأوزاعي، ورواية الأوزاعي عن مالك. رواية أحمد بن حنبل عن علي بن المديني')], ['malik/83', p('malik', 'حدثني يحيى عن مالك عن هشام بن عروة عن أبيه')], ['bidayamujtahid/1:101', p('bidayamujtahid', 'وهذا الحديث أخرجه أبو داود في سننه')]])).positions, []);
});
test('« il réunit deux preuves » n’est pas une conciliation de hadiths opposés', () => assert.notEqual(rapprocher([p('bidayamujtahid', 'وأما مالك فاعتمد الأمرين جميعا: القياس وما روي في حديث عمر، وجمع بينهما')]).cas, 'contradiction apparente'));
