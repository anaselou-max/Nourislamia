// node --test   L'Espace Imam : rien d'inventé ne passe, les textes fixes sont exacts, la validation porte sur un texte précis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import '../langues.js';
import * as D from '../imam-document.js';
import { nu, recueil, formules, verset, resoudre, fixes, propre, controler, chercherHadiths, chercherDansSens } from '../api/_imam.js';
import { creerLecteur, consignesPreche } from '../api/imam.js';
import { idees, vendredis, empreinte, estValide, estControle, bloque, etat, agenda, RAPPELS } from '../imam.js';
import { comparer, fondre } from '../imam-garde.js';

const lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), json = f => JSON.parse(lire(f)), N = globalThis.NOUR_LANGUES, CODES = Object.keys(N.LANGUES);
const fr = json('assets/imam/textes/fr.json'), T = x => ({ k: 'texte', x });
const corps = (x = {}) => ({ taqwa: [T('Craignons Allah.')], intro: [T('Parlons de la patience.')], preuves: [T('Allah dit :'), { k: 'v', ref: '2:153' }, { k: 'h', ref: 'muslim:2999', sens: 'Étonnante est l\'affaire du croyant.' }], lecons: [T('Patientons.')], rappel: [T('Rappelons-nous.')], conseils: [T('Agissons.')], dua: [{ k: 'd', ref: 'aide' }], conclusion: [T('Levons-nous.')], ...x });
const preche = (x, y = {}) => ({ lang: 'fr', titre: 'La patience', sujet: 'la patience', public: 'tous', contexte: '', date: '2027-01-01', duree: 10, rythme: 'normal', valide: false, corps: corps(x), ...y });
const controle = async p => { const refs = { ...await fixes(p.lang), ...(await resoudre(D.citations(p), p.lang)).refs }; return (await controler(p, refs, fr)).map(x => x.code + '/' + x.gravite); };

test('le recueil : numéros uniques, textes pleins, aucun avis contraire hors de Bukhari et Muslim', async () => {
  const { l, par } = await recueil(); assert.ok(l.length > 5000); assert.equal(par.size, l.length);
  for (const h of l) {
    assert.match(h.i, D.REF_HADITH); assert.ok(h.t.length > 8, h.i); assert.ok(/[\u0621-\u064a]/.test(h.t) && !/[A-Za-z<>]/.test(h.t + h.c), h.i);
    assert.equal(!h.r[0], !h.r[1], h.i); const sahih = /^(bukhari|muslim):/.test(h.i); assert.ok(sahih ? !h.g.length : h.g.length || h.m, h.i);
    if (h.g.length) { assert.match(h.g[0][0], /Albani/, h.i); assert.ok(fr.degres[h.g[0][1].replace(/ /g, '')], h.i + ' ' + h.g); assert.ok(h.g.every(g => !/da.?if|weak|munkar|maw|shadh/i.test(g[1])), h.i + ' ' + h.g); }
  }
  assert.ok(par.get('bukhari:13').t.includes('حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ'));
});
test('les formules et les règles gardent leur texte arabe, leur source et leur degré', async () => {
  const F = await formules(); assert.deepEqual(Object.keys(F.formules).sort(), Object.keys(fr.formules).sort());
  for (const x of [...Object.values(F.formules), ...Object.values(F.regles)]) { assert.match(x.i, D.REF_HADITH); assert.ok(x.t.length > 20); assert.ok(!/[A-Za-z]/.test(x.t)); }
  for (const k of D.INVOCATIONS) assert.ok(F.formules[k], k); for (const k of Object.keys(F.regles)) assert.ok(fr.regles[k], k);
});
test('chaque prêche garde les éléments demandés par les quatre écoles, dans les deux khutbas', async () => {
  const p = preche(), refs = { ...await fixes('fr'), ...(await resoudre(D.citations(p), 'fr')).refs }, F = await formules(), html = D.documentPreche({ p, refs, F, u: fr });
  for (const t of [F.formules.louange.t, F.formules.salut.t]) assert.equal(html.split(t).length - 1, 2);
  assert.equal(html.split(F.formules.taqwa.t).length - 1, 2); for (const v of D.VERSETS_FIXES) assert.ok(html.includes(D.arabeVerset(refs['v|' + v])), v);
  assert.ok(html.indexOf(fr.khutba1) < html.indexOf(fr.pause) && html.indexOf(fr.pause) < html.indexOf(fr.khutba2)); assert.ok(html.includes(fr.brouillonPdf));
  assert.ok(!D.documentPreche({ p: { ...p, valide: true }, refs, F, u: fr }).includes(fr.brouillonPdf));
});
test('un verset vient du mushaf et d\'une édition publiée ; un numéro faux ne donne rien', async () => {
  const v = await verset('2:153', 'fr'); assert.equal(nu(v.versets[0].ar), 'ياايها الذين ءامنوا استعينوا بالصبر والصلواة ان الله مع الصابرين'); assert.ok(v.auteur && v.version);
  for (const r of ['2:287', '115:1', '0:1', '2:5-3', 'x']) assert.equal(await verset(r, 'fr'), null, r);
  for (const l of CODES) { const x = await verset('112:1-4', l); assert.equal(x.versets.length, 4, l); assert.ok(l === 'ar' || x.versets.every(y => y.sens), l); }
});
test('ce que l\'IA écrit : un repère hors des listes, répété ou collé à une phrase est retiré', () => {
  const dits = [], L = creerLecteur(new Map([['v|2:153', { ref: '2:153' }], ['h|bukhari:13', {}], ['d|aide', null]]), o => dits.push(o));
  ['Bonjour', '@taqwa', 'Un **mot**.', '@inconnue', 'perdu', '@preuves', '[[2:153]]', '[[2:153]]', '[[2:154]]', '[[h:bukhari:13]]', '= Le sens.', '[[h:bukhari:99999]]', '= Sens inventé.', 'Voir [[2:155]] ici.', '[[d:aide]]'].forEach(L.ligne);
  assert.equal(L.retires, 4); assert.ok(!JSON.stringify(dits).match(/Bonjour|perdu|2:154|99999|inventé|2:155|\*/)); assert.deepEqual(dits.filter(o => o.b).map(o => o.s + ' ' + (o.b.ref || o.b.x)), ['taqwa Un mot.', 'preuves 2:153', 'preuves bukhari:13', 'preuves Voir ici.', 'preuves aide']);
});
test('la traduction d\'un repère refusé ne passe jamais sous le hadith d\'avant', () => {
  const dits = [], L = creerLecteur(new Map([['h|bukhari:13', {}]]), o => dits.push(o)); ['@preuves', '[[h:bukhari:13]]', '= Le bon sens.', '[[h:bukhari:5641,5642]]', '= Un autre sens.'].forEach(L.ligne);
  assert.deepEqual(dits.filter(o => o.sens !== undefined).map(o => o.sens), ['Le bon sens.']);
});
test('une parole rapportée sans citation contrôlée est arrêtée, dans plusieurs langues', async () => {
  for (const [x, code, lang] of [['Le Prophète ﷺ a dit : « Cherchez la science jusqu\'en Chine. »', 'paroleLibre/bloquer'], ['Le Prophète ﷺ a dit : cherchez la science.', 'paroleLibre/bloquer'], ['Allah dit : « Je suis avec les patients. »', 'paroleLibre/bloquer'], ['Omar disait : « Jugez-vous avant d\'être jugés. »', 'paroleLibre/verifier'],
    ['Boukhari le rapporte.', 'referenceLibre/verifier'], ['Voir Abou Daoud.', 'referenceLibre/verifier'], ['Mouslim n° 55', 'referenceLibre/verifier'], ['Dans la sourate 2, verset 153.', 'referenceLibre/verifier'], ['Le Prophète ﷺ a dit :', 'annonceSeule/bloquer'],
    ['قال النبي ﷺ: اطلبوا العلم ولو في الصين', 'paroleLibre/bloquer', 'ar'], ['وتذكروا أن المسلم من سلم المسلمون من لسانه ويده دائما', 'paroleLibre/bloquer', 'ar'], ['The Prophet ﷺ said: seek knowledge.', 'paroleLibre/bloquer', 'en'], ['先知ﷺ说：求知。', 'paroleLibre/bloquer', 'zh-Hans']])
    assert.ok((await controle(preche({ lecons: [T(x)] }, { lang: lang || 'fr' }))).includes(code), x);
  for (const x of ['Rappelons-nous trois choses : la prière, le jeûne et l\'aumône.', 'Un musulman aide son voisin.', 'Le Prophète ﷺ était le meilleur des hommes envers les siens.']) assert.deepEqual((await controle(preche({ lecons: [T(x)] }))).filter(c => /Libre|annonce/.test(c)), [], x);
});
test('un texte répété à l\'infini ne bloque pas le serveur, et de simples mots ne sont pas pris pour des références', async () => {
  const t = Date.now(); await controle(preche({ lecons: [T('وا '.repeat(1900)), T('قال الله '.repeat(600))] })); assert.ok(Date.now() - t < 5000);
  for (const x of ['Le croyant assure ses 5 prières.', 'Ayant prié 2 rakas, il repart.']) assert.ok(!(await controle(preche({ lecons: [T(x)] }))).some(c => c.startsWith('reference')), x);
  assert.ok((await controle(preche({ lecons: [T('Pour patienter, faisons ceci :')] }))).includes('annonceSeule/verifier'));
});
test('le même prêche modifié dans deux onglets garde les deux modifications', () => {
  const corps = (a, b) => ({ intro: [T(a)], conclusion: [T(b)] }), f = (a, b, titre = 'x') => ({ titre, rythme: 'normal', date: 'd', corps: corps(a, b), refs: {} });
  const p = fondre(f('1', 'b'), f('a', 'b'), f('a', '2', 'neuf')); assert.deepEqual(p.corps, corps('1', '2')); assert.equal(p.titre, 'neuf');
});
test('l\'IA ne propose jamais les hadiths de combat ou de peine ; l\'imam peut les chercher', async () => {
  const q = 'قتال اليهود', tous = await chercherHadiths(q, 20), auto = await chercherHadiths(q, 20, true); assert.ok(tous.some(h => h.m)); assert.ok(auto.every(h => !h.m));
});
test('les contrôles du programme bloquent un texte sacré écrit à la main', async () => {
  assert.deepEqual((await controle(preche())).filter(x => /bloquer/.test(x)), []);
  assert.ok((await controle(preche({ lecons: [T('Allah dit يا أيها الذين آمنوا استعينوا بالصبر والصلاة')] }))).includes('coranLibre/bloquer'));
  assert.ok((await controle(preche({ lecons: [T('إن الله على كل شيء قدير، فلنصبر.')] }, { lang: 'ar' }))).includes('coranLibre/verifier'));
  assert.ok((await controle(preche({ lecons: [T('قال الله يا أيها الذين آمنوا استعينوا بالصبر والصلاة')] }, { lang: 'ar' }))).some(x => x.startsWith('coranLibre/bloquer')));
  assert.ok((await controle(preche({ lecons: [T('Il a dit كلام طويل ليس من القرآن الكريم')] }))).includes('arabeLibre/bloquer'));
  assert.ok((await controle(preche({ preuves: [{ k: 'h', ref: 'bukhari:9999', sens: 'x' }] }))).includes('inconnue/bloquer'));
  assert.ok((await controle(preche({ lecons: [T('Rapporté par al-Bukhari, n° 13.')] }))).includes('referenceLibre/verifier'));
  assert.ok((await controle(preche({ preuves: [T('Rien.')] }))).includes('sansVerset/verifier'));
});
test('une demande mal formée est refusée', () => {
  assert.ok(propre(preche())); for (const x of [null, {}, preche({}, { lang: 'xx' }), preche({}, { duree: 60 }), preche({}, { titre: 'x'.repeat(5000) }), preche({ intro: [{ k: 'v', ref: '../x' }] })]) assert.equal(propre(x), null);
});
test('la validation de l\'imam tombe dès que le texte change', () => {
  const p = preche(); assert.equal(etat(p), 'brouillon'); p.controle = { empreinte: empreinte(p), points: [] }; assert.ok(estControle(p)); p.valide = empreinte(p); assert.ok(estValide(p));
  p.corps.intro[0].x += '.'; assert.ok(!estValide(p) && !estControle(p)); p.valide = empreinte(p);
  p.controle.points = [{ code: 'coranLibre', gravite: 'bloquer', extrait: 'Patientons.', trouve: true }]; assert.ok(bloque(p) && !estValide(p)); p.corps.lecons = []; assert.ok(!bloque(p));
});
test('la durée suit la langue, le rythme et la récitation', async () => {
  const p = preche(), refs = { ...await fixes('fr'), ...(await resoudre(D.citations(p), 'fr')).refs }, F = await formules(), d = x => D.duree({ ...p, ...x }, refs, F, fr).total;
  assert.ok(d({ rythme: 'pose' }) > d({}) && d({}) > d({ rythme: 'vif' })); assert.ok(d({ corps: corps({ lecons: [T('mot '.repeat(300))] }) }) > d({}) + 90); for (const l of CODES) assert.ok(D.debit(l, 'normal') > 50, l);
});
test('les vendredis, les dates et les idées suivent le calendrier hégirien', () => {
  const v = vendredis(new Date(2026, 11, 26), 60); assert.equal(v[0], '2027-01-01'); for (const d of v) assert.equal(D.jourDe(d).getUTCDay(), 5);
  assert.equal(vendredis(new Date(2027, 0, 1), 1)[0], '2027-01-01'); assert.equal(D.hegire('2027-02-19').m, 9);
  for (const d of v) { const l = idees(d); assert.equal(new Set(l).size, 4); for (const k of l) assert.ok(fr.themes[k], k); const { m } = D.hegire(d); assert.equal(l.includes('nuits') && m !== 9, false, d); assert.ok(!l.includes('hajj') || [11, 12].includes(m), d); }
});
test('les rappels : un fichier d\'agenda à l\'heure locale, un seul par jour choisi', () => {
  const t = agenda({ ...RAPPELS, mercredi: [false, '20:00'] }, fr, 'https://exemple.test/', new Date(2026, 11, 26, 10)); assert.equal(t.split('BEGIN:VEVENT').length, 4); assert.ok(!/BYDAY=WE/.test(t)); assert.match(t, /DTSTART:20270101T090000\r\n/); assert.ok(t.split('\r\n').every(l => Buffer.byteLength(l) <= 75));
});
test('la recherche trouve un hadith par ses mots arabes et un verset par son sens', async () => {
  assert.ok((await chercherHadiths('الكلمة الطيبة صدقة')).some(h => nu(h.t).includes('الكلمة الطيبة صدقة'))); assert.ok((await chercherDansSens('patience prière', 'fr')).includes('2:153'));
});
test('la sauvegarde ne perd ni la version la plus récente ni une suppression', () => {
  const r = comparer([{ id: 'a', t: 2 }, { id: 'b', t: 1 }, { id: 'd', t: 1 }], [{ id: 'a', t: 1 }, { id: 'b', t: 3 }, { id: 'c', t: 1 }, { id: 'd', t: 1 }]); assert.deepEqual(r, { envoyer: ['a'], recevoir: ['b', 'c'] });
});
test('chaque langue publiée a tous les textes, avec le même nom que le menu', () => {
  for (const c of CODES) { const f = `assets/imam/textes/${c}.json`; assert.ok(existsSync(new URL('../' + f, import.meta.url)), f); const t = json(f); assert.equal(t.titre, json(`langues/${c}.json`).menu.imam, c); assert.ok(!/[<>]/.test(JSON.stringify(t)), c); assert.ok((JSON.stringify(t).match(/ﷺ/g) || []).length >= (JSON.stringify(fr).match(/ﷺ/g) || []).length, c + ' ﷺ'); }
});
