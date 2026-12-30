// Comprendre une situation : ce qui est dit, ce qui manque, ce qui changerait la réponse. Programme seul, aucune IA.
import test from 'node:test';
import assert from 'node:assert/strict';
import { situation, SITUATIONS } from '../api/_situations.js';
import * as C from '../api/_corpus.js';
import * as A from '../api/_arabe.js';
import * as M from '../api/_moteur.js';
const lu = q => situation(q), dits = q => lu(q)?.faits.map(f => f.id).sort() || null;

test('« J’ai mangé pendant le Ramadan » : la cause n’est pas dite, elle n’est jamais supposée', () => {
  for (const q of ["J'ai mangé pendant le Ramadan", 'I ate during Ramadan', 'كليت فرمضان', 'أكلت في رمضان', 'Saya makan semasa Ramadan', 'میں نے رمضان میں کھا لیا']) { const s = lu(q); assert.equal(s?.id, 'jeune_rompu', q); assert.deepEqual(s.faits, [], q); assert.ok(s.question, q); assert.ok(s.manquantes.length >= 5); assert.ok(s.hypotheses.every(h => /^non dit/.test(h))); }
});
test('des situations proches, des conséquences différentes', () => {
  for (const [q, d] of [["J'ai mangé pendant le Ramadan par oubli", 'oubli'], ["J'ai mangé en croyant que le soleil était couché, c'est Ramadan", 'horaire'], ["J'ai mangé exprès pendant le Ramadan", 'volontaire'], ["J'étais malade, j'ai mangé pendant le Ramadan", 'maladie'], ["J'étais en voyage et j'ai mangé pendant le Ramadan", 'voyage'], ['I forgot and ate during Ramadan', 'oubli'], ['نسيت وكليت فرمضان', 'oubli'], ['أكلت ناسيا في رمضان', 'oubli'], ['أكلت في رمضان وأنا مسافر', 'voyage'], ['Saya terlupa lalu makan semasa puasa', 'oubli'], ['میں نے روزے میں بھول کر کھا لیا', 'oubli']]) { assert.deepEqual(dits(q), [d], q); assert.equal(lu(q).question, '', q); }
});
test('un fait nié n’est pas un fait', () => { assert.deepEqual(dits("J'ai mangé pendant le Ramadan, ce n'était pas un oubli"), []); assert.deepEqual(dits("J'ai mangé pendant le Ramadan, je n'étais pas malade ni en voyage"), []); assert.deepEqual(dits('I ate in Ramadan, not because I forgot'), []); });
test('une question générale ne reçoit pas de question en retour', () => { for (const q of ['Que doit faire celui qui mange pendant le Ramadan ?', 'Quelle est la règle si on casse son jeûne ?', 'What breaks the fast?', 'ما حكم من أكل في رمضان']) assert.ok(!lu(q)?.question, q); });
test('sept autres situations : l’élément décisif est reconnu ou demandé', () => {
  for (const [q, id, d] of [["J'ai raté la prière du matin parce que je dormais", 'priere_manquee', ['sommeil']], ["J'ai raté la prière exprès", 'priere_manquee', ['volontaire']], ["J'ai manqué une prière hier", 'priere_manquee', []], ['J’ai dit à ma femme que je divorce, sous la colère', 'divorce', ['colere']], ['I divorced my wife three times in one sentence', 'divorce', ['trois']], ["J'ai trouvé un portefeuille dans la rue", 'objet_trouve', []], ["J'ai causé un accident et une personne est morte", 'mort_causee', ['involontaire']], ["Je doute du nombre de rakats que j'ai priées", 'doute_priere', []], ["J'ai acheté une voiture avec un défaut que le vendeur a caché", 'defaut_achat', ['cache']], ['Mon père est mort, comment partager son héritage ?', 'heritage', []], ['Mon père est mort en laissant sa femme, deux fils et des dettes, comment partager son héritage ?', 'heritage', ['dettes', 'heritiers']]]) { const s = lu(q); assert.equal(s?.id, id, q); assert.deepEqual(s.faits.map(f => f.id).sort(), d, q); }
});
test('hors de ces situations, rien n’est ajouté', () => { for (const q of ['Quel temps fait-il ?', "Qu'est-ce que le hadith mursal ?", 'J’ai mangé une pizza hier', 'Quels sont les horaires de prière à Lyon ?', 'Combien de rakats a la prière du fajr ?']) assert.equal(situation(q), null, q); });
test('chaque élément qui change la réponse s’appuie sur un passage réel qui en parle', async () => {
  const n = s => A.pliee(s).replace(/ة/g, 'ه'), faux = [];
  for (const s of SITUATIONS) for (const e of s.elements) { if (!e.source) { assert.equal(e.sans, true, `${s.id}/${e.id} : sans source, et ne le dit pas`); continue; } const [k, mot] = e.source, [l, r] = k.split('/'), u = (await C.livre(l)).U.filter(u => u.ref === r).map(u => n(u.t)).join(' '); if (!mot || !u.includes(n(mot))) faux.push(`${s.id}/${e.id} ${k} ${mot}`); }
  assert.deepEqual(faux, []);
});
test('le dossier donne la situation à l’IA sans trancher, et cherche les passages de chaque cas', async () => {
  const D = await M.documenter({ question: "J'ai mangé pendant le Ramadan", plan: {} }), t = M.dossier(D); assert.match(t, /Ce qui changerait la réponse et n'est pas dit : /); assert.match(t, /Ne suppose aucun de ces points/); assert.match(t, /Une seule question/); assert.ok(D.passages.has('malik/681') || [...D.passages.keys()].some(k => /^bidayamujtahid\/5:3[4-7]$/.test(k)), [...D.passages.keys()].join());
  const E = M.dossier(await M.documenter({ question: "J'ai mangé pendant le Ramadan par oubli", plan: {} })); assert.match(E, /Fait donné par le lecteur : par oubli/); assert.doesNotMatch(E, /Une seule question/); assert.ok(!/obligatoire|interdit|valide/.test(t.split('\n').filter(l => /situation|changerait/i.test(l)).join(' ')));
});
