// Phase 3A : défauts du contrôle vus dans les quatre essais réels du 30/12/2026, corrigés en règles générales. Aucun appel réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as X from '../api/_lexique.js';
import * as V from '../api/_verifier.js';
import * as C from '../api/_corpus.js';
import { textes } from '../api/_langues.js';
const IR = { nom: 'Bidayat al-Mujtahid', livre: 'bidayamujtahid', ouvrage: true, compare: true, ecole: '', ecoles: ['maliki', 'shafii'], natures: ['avis'], t: 'فإن الشافعي وأبا حنيفة يقولان: لا قضاء عليه ولا كفارة. قال مالك: عليه القضاء دون الكفارة. وقال أحمد وأهل الظاهر عليه القضاء والكفارة' };
const K = (lang = 'fr', plus = {}) => ({ lang, question: '', hadiths: new Map(), passages: new Map([['bidayamujtahid/5:37', IR]]), ...plus });
const codes = async (t, k) => (await V.analyser(t, k)).U.filter(u => u.fautes.length).map(u => [u.t.trim().slice(0, 40), ...u.fautes.map(f => f.code)]);

test('un nom arabe se reconnaît à tous ses cas : أبو، أبي، أبا', async () => {
  const u = (await C.livre('bidayamujtahid')).U.find(u => u.t.includes('وأبا حنيفة يقولان')); assert.ok(u.imams.includes('hanafi'));
  for (const s of ['أبو حنيفة', 'أبي حنيفة', 'وأبا حنيفة']) assert.ok(X.voit(X.NOMS.hanifa, s), s); for (const s of ['أبا هريرة', 'أبو هريرة', 'أبا بكر الصديق']) assert.ok(X.voit(X.COMPAGNONS, s), s); assert.ok(X.voit(X.RECUEILS.abudawud, 'أبا داود'));
  assert.ok(C.IMAMS.hanafi.test('ان ابا حنيفه قال'));
});
test("l'avis de deux écoles écrit dans la source n'est plus refusé à cause d'une terminaison", async () => assert.deepEqual(await codes('- الشافعي وأبو حنيفة: لا قضاء عليه ولا كفارة [[p:bidayamujtahid:5:37]]', K('ar')), []));
test("un intitulé court ne dit rien : il n'est pas refusé ; un intitulé qui affirme l'est encore", async () => {
  const s = '\n\nIbn Rushd rapporte cet avis. [[p:bidayamujtahid:5:37]]'; for (const t of ['**Hanbalite**',  '**École hanbalite**', '**Selon Ahmad**']) assert.deepEqual(await codes(t + s, K()), [], t);
  const m = K(); m.passages.set('malik/98', { ...IR, livre: 'malik', compare: false, t: 'قال مالك وذلك أحب ما سمعت إلى' }); assert.deepEqual(await codes("## Les paroles des anciens dans le Muwatta'\n\nMalik dit que c'est ce qu'il préfère. [[p:malik:98]]", m), []);
  assert.deepEqual(await codes('**المذهب الحنبلي**\n\nيذكر ابن رشد هذا القول. [[p:bidayamujtahid:5:37]]', K('ar')), []);
  for (const t of ["**L'école hanbalite interdit cela**", '**Selon as-Suyuti**', '**As-Suyuti a dit que tout est permis**', '**Consensus des savants sur ce point**']) assert.ok((await codes(t + s, K())).length, t);
});
test("dire qu'une parole n'est pas du Prophète ﷺ n'est pas la lui attribuer", async () => {
  const p = new Map([['malik/681', { nom: "Muwatta'", livre: 'malik', ouvrage: true, ecole: 'maliki', ecoles: ['maliki'], natures: ['avis'], t: 'قال مالك من أكل أو شرب في رمضان ساهيا أو ناسيا أن عليه قضاء يوم مكانه' }]]), k = l => K(l, { passages: p });
  assert.deepEqual(await codes('قال مالك إن عليه قضاء يوم مكانه [[p:malik:681]] وهذا قول مالك نفسه، وليس حديثًا عن النبي ﷺ.', k('ar')), []); assert.deepEqual(await codes("Malik dit qu'il rattrape un jour ; ce n'est pas une parole du Prophète ﷺ. [[p:malik:681]]", k('fr')), []);
  assert.ok((await codes("Le Prophète ﷺ a dit qu'il rattrape un jour. [[p:malik:681]]", k('fr'))).length); assert.ok((await codes("Ce n'est pas une parole de Malik : le Prophète ﷺ a dit qu'il rattrape un jour. [[p:malik:681]]", k('fr'))).length);
});
test("un récit que le programme a lui-même signalé peut être annoncé « à vérifier », sans son contenu", async () => {
  const k = K('fr', { signales: ['bukhari', 'nasai'] }), oui = V.signalAdmis; assert.ok(oui("D'autres récits sur ce sujet sont signalés dans al-Bukhari et an-Nasa'i : ils restent à vérifier avec un savant.", k)); assert.ok(oui("D'autres récits, notamment dans an-Nasa'i, restent à vérifier avec un savant.", k));
  assert.ok(oui('توجد روايات أخرى في صحيح البخاري تحتاج إلى التحقق مع عالم.', k)); assert.ok(oui('Other narrations in al-Bukhari remain to be verified with a scholar.', k));
  assert.ok(!oui("D'autres récits dans Muslim restent à vérifier.", k)); assert.ok(!oui("D'autres récits d'al-Bukhari permettent de boire debout.", k)); assert.ok(!oui("D'autres récits, dans al-Bukhari 5615, restent à vérifier.", k)); assert.ok(!oui("D'autres récits dans al-Bukhari, authentiques, restent à vérifier.", k)); assert.ok(!oui("D'autres récits dans al-Bukhari restent à vérifier.", K()));
});
test("une liste d'avis dont un avis part dit qu'elle est incomplète, une seule fois", async () => {
  const t = "Ibn Rushd rapporte une divergence [[p:bidayamujtahid:5:37]] :\n- Ach-Chafi'i : rien à rattraper. [[p:bidayamujtahid:5:37]]\n- Malik : rattraper sans expiation. [[p:bidayamujtahid:5:37]]\n- Ahmad : rattraper avec expiation. [[p:bidayamujtahid:5:37]]", A = await V.analyser(t, K()), note = (await textes('fr')).livre.incomplet, r = V.retirer(A, [A.U.find(u => /Chafi/.test(u.t)).id], { note });
  assert.equal(r.texte.split(note).length - 1, 1, r.texte); assert.ok(!/Chafi/.test(r.texte) && /Malik/.test(r.texte)); const s = "- Buvez de l'eau.\n- Dormez tôt.\n- Marchez.", B = await V.analyser(s, K()); assert.ok(!V.retirer(B, [2], { note }).texte.includes(note));
});
test("une élision française ne cache pas un nom : « l'avis d'Ibn Rushd »", async () => {
  const I = await import('../api/_integrite.js'); assert.deepEqual(I.nomsDe("L'avis d'Ibn Rushd : il juge ce sens plus apparent."), I.nomsDe('Ibn Rushd juge ce sens plus apparent.')); assert.deepEqual(I.ecarts("L'avis d'Ibn Rushd : il juge ce sens plus apparent.", 'Ibn Rushd, pour sa part, juge ce sens plus apparent.', 'fr'), []);
  assert.ok(I.ecarts("L'avis d'Ibn Kathir : ce sens est plus apparent.", "L'avis d'Ibn Rushd : ce sens est plus apparent.", 'fr').some(x => x.code === 'personne'));
  assert.ok((await codes("Selon l'avis d'as-Suyuti, cela est permis. [[p:bidayamujtahid:5:37]]", K())).length);
});
