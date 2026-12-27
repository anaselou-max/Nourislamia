// node --test   Compléments : textes de même forme dans toutes les langues, sources existantes, grammaire cohérente, fiche QR, import, racines, 3D.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import '../langues.js';
import { recueil, verset, formules, controler } from '../api/_imam.js';
import { coderFiche, lireFiche, ranger, separer, paragraphes, texteWord, texteDocx, lireFichier } from '../imam-plus.js';
import { TOUTES } from '../imam-document.js';
import { agenda, RAPPELS } from '../imam.js';
import { interdits, juger, QUESTIONS } from '../outils/qualite/essai.mjs';

const lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), json = f => JSON.parse(lire(f)), N = globalThis.NOUR_LANGUES, CODES = Object.keys(N.LANGUES);
const P = json('assets/plus/plan.json'), T = Object.fromEntries(CODES.map(l => [l, json(`assets/plus/${l}.json`)])), plat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? plat(v, p + k + '.') : [[p + k, v]]));

test('chaque langue a les mêmes textes, les mêmes variables et les mêmes mots arabes cités', () => {
  const M = plat(T.fr); assert.ok(M.length > 250);
  for (const l of CODES) {
    const L = new Map(plat(T[l])); assert.deepEqual([...L.keys()].sort(), M.map(x => x[0]).sort(), l);
    for (const [k, v] of M) {
      const t = L.get(k), dedans = s => (s.match(/\{\w+\}/g) || []).sort().join(); assert.ok(t.trim(), `${l} ${k}`); assert.equal(dedans(t), dedans(v), `${l} ${k}`); assert.equal((t.match(/ﷺ/g) || []).length, (v.match(/ﷺ/g) || []).length, `${l} ${k}`);
      if (k.startsWith('arabe.lecons')) for (const m of v.match(/[\u0600-\u06ff]+(?: [\u0600-\u06ff]+)*/g) || []) assert.ok(t.includes(m), `${l} ${k} ${m}`);
    }
  }
});
test('erreurs fréquentes et écoles : une source par erreur, ou « avis » ; quatre avis par point', () => {
  const F = T.fr.rites, S = json('assets/rites/sources.json'), etapes = new Set(Object.entries(json('assets/rites/plan.json')).flatMap(([g, l]) => (Array.isArray(l) ? l.map(x => `${g}/${x.id || x.k}`) : [])));
  assert.deepEqual(Object.keys(F.fautes).sort(), Object.keys(P.erreurs).sort());
  for (const [k, l] of Object.entries(P.erreurs)) { if (etapes.size) assert.ok(etapes.has(k), k); assert.equal(F.fautes[k].length, l.length, k); for (const s of l) if (s !== 'avis') for (const x of s) assert.ok(S.hadiths[x] || S.versets[x], `${k} ${x}`); }
  for (const o of Object.values(P.ecoles)) for (const [p, l] of Object.entries(o)) { assert.ok(F.points[p], p); assert.equal(l.length, 4); for (const a of l) assert.ok(F.avis[a], a); }
});
test('grammaire : bonnes réponses, versets et formation existent', async () => {
  const { par } = await recueil(), Fo = await formules(); assert.equal(P.grammaire.length, 12);
  for (const g of P.grammaire) { const t = T.fr.arabe.lecons[g.id]; assert.equal(t.ex.length, g.ex.length, g.id); assert.ok(await verset(g.c, 'fr'), g.c); for (const [q, o, bon] of g.q) { assert.ok(t.q[q], g.id); assert.ok(o[bon]); assert.equal(new Set(o).size, o.length, g.id); } }
  for (const l of P.formation) { assert.ok(T.fr.imam.lecons[l.id]); const { k, ref } = l.src; assert.ok(k === 'h' ? par.has(ref) : k === 'v' ? await verset(ref, 'fr') : Fo.regles[ref], ref); }
});
test('racines : seulement celles des fiches du dictionnaire', () => {
  const D = new URL('../assets/arabe/dico/', import.meta.url), par = new Map(); for (const f of readdirSync(new URL('fiches/', D))) for (const [id, e] of Object.entries(JSON.parse(readFileSync(new URL('fiches/' + f, D))))) if (e.r) par.set(id, e.r);
  let n = 0; const I = json('assets/arabe/dico/racines/index.json'); for (const [c, combien] of Object.entries(I)) { const F = json(`assets/arabe/dico/racines/${c.codePointAt(0).toString(16)}.json`); assert.equal(Object.keys(F).length, combien); for (const [r, l] of Object.entries(F)) { assert.ok(l.length > 1 && r[0] === c); for (const id of l) { assert.equal(par.get(id), r); n++; } } } assert.ok(n > 5000);
});
test('fiche QR : aller-retour, et tout lien abîmé ou piégé est refusé', () => {
  const f = { titre: 'الصبر — La patience | force', date: '2027-01-01', refs: ['2:153', 'bukhari:13', 'aide'] }; assert.deepEqual(lireFiche(coderFiche(f)), f);
  const brut = s => Buffer.from(s).toString('base64url'); for (const s of ['2027-01-01|2:153|', '2027-13-01|2:153|x', '2027-01-01|<img src=x>|x', '2027-01-01|../../x|x', '2027-01-01||x', 'x', '2027-01-01|' + Array.from({ length: 41 }, (_, i) => '2:' + (i + 1)).join() + '|x']) assert.equal(lireFiche(brut(s)), null, s);
  assert.equal(lireFiche(''), null); assert.equal(lireFiche('%%%%%%%%%%%%%%'), null); assert.ok(!/[\u202e\u0000]/.test(lireFiche(brut('2027-01-01|2:153|a\u202eb\u0000c')).titre));
});
test('import : aucun mot perdu, deux khutbas séparées, .docx lu sans le texte supprimé', async () => {
  const un = Array.from({ length: 130 }, (_, i) => `Paragraphe ${i} ` + 'mot '.repeat(20)).join('\n\n'), c = ranger(un, 'A.\n\nB.\n\nC.\n\nD.'), mots = s => s.split(/\s+/).filter(Boolean); assert.deepEqual(Object.keys(c), TOUTES);
  assert.equal(['intro', 'preuves', 'lecons'].flatMap(s => c[s].flatMap(b => mots(b.x))).length, mots(un).length); for (const s of TOUTES) { assert.ok(c[s].length <= 60); for (const b of c[s]) assert.ok(b.x.length <= 6000); }
  const long = 'x'.repeat(20000); assert.equal(paragraphes(long).join('').length, 20000);
  for (const t of ['Deuxième khutba', 'SECOND KHUTBAH', 'الخُطْبَةُ الثَّانِيَةُ', '2e sermon :']) assert.deepEqual(separer(`un\n${t}\ndeux`), ['un', 'deux'], t); assert.deepEqual(separer('La deuxième khutba est courte, dit-il.\nsuite'), ['La deuxième khutba est courte, dit-il.\nsuite', '']);
  const xml = '<w:p a="1"><w:r><w:t>Bonjour &amp; </w:t></w:r><w:r><w:t xml:space="preserve">paix</w:t><w:delText>NON</w:delText></w:r></w:p><w:p><w:t>الصبر</w:t></w:p>'; assert.equal(texteWord(xml), 'Bonjour & paix\nالصبر');
  const zip = (nom, o) => { const d = deflateRawSync(o), n = Buffer.from(nom), l = Buffer.alloc(30), e = Buffer.alloc(46), f = Buffer.alloc(22); l.writeUInt32LE(0x04034b50); l.writeUInt16LE(n.length, 26); e.writeUInt32LE(0x02014b50); e.writeUInt16LE(8, 10); e.writeUInt32LE(d.length, 20); e.writeUInt16LE(n.length, 28); f.writeUInt32LE(0x06054b50); f.writeUInt16LE(1, 10); f.writeUInt32LE(30 + n.length + d.length, 16); const b = Buffer.concat([l, n, d, e, n, f]); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
  assert.equal(await texteDocx(zip('word/document.xml', Buffer.from(xml))), 'Bonjour & paix\nالصبر'); await assert.rejects(texteDocx(zip('autre.xml', Buffer.from(xml)))); await assert.rejects(texteDocx(zip('word/document.xml', Buffer.alloc(13e6))), /lourd/); await assert.rejects(texteDocx(new ArrayBuffer(50)));
  await assert.rejects(lireFichier({ size: 5e6 }), /lourd/); await assert.rejects(lireFichier(new File(['MZ'], 'a.exe')), /type/); assert.equal(await lireFichier(new File(['été'], 'a.txt')), 'été');
});
test('import : un verset ou un hadith coupé en petites lignes empêche encore de valider ; une zone de texte Word reste entière', async () => {
  const u = json('assets/imam/textes/fr.json'), coran = async (lang, un) => { const p = { titre: 't', sujet: '', public: 'tous', contexte: '', duree: 10, rythme: 'normal', lang, date: '2027-01-01', corps: ranger(un, 'أ.') }; return (await controler(p, {}, u)).filter(x => x.gravite === 'bloquer').map(x => x.code); };
  const kursi = 'الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم له ما في السماوات وما في الأرض'.split(' '), lignes = n => Array.from({ length: Math.ceil(kursi.length / n) }, (_, i) => kursi.slice(i * n, i * n + n).join(' ')).join('\n');
  for (const n of [1, 2, 3, 4, 6]) for (const l of ['ar', 'fr', 'ur']) assert.ok((await coran(l, 'مقدمة\n' + lignes(n))).length, l + n); assert.ok((await coran('ar', 'قل هو الله أحد\nالله الصمد\nلم يلد ولم يولد\nولم يكن له كفوا أحد')).length); assert.ok((await coran('ar', 'إنا أعطيناك الكوثر فصل لربك وانحر إن شانئك هو الأبتر')).length);
  assert.deepEqual(await coran('ar', 'أيها الناس اتقوا ربكم\nوأصلحوا بيوتكم بالصبر\nثم تعاونوا على الخير بينكم\nوأكرموا الجار واليتيم'), []); assert.deepEqual(await coran('fr', 'Le mot الصبر est beau.\nLe mot الشكر aussi.\nLe mot الرحمة encore.\nLe mot الصدق enfin.'), []);
  const z = '<w:p><w:r><w:t>AVANT </w:t><mc:AlternateContent><mc:Choice><w:p><w:t>ZONE</w:t></w:p></mc:Choice><mc:Fallback><w:p><w:t>ZONE</w:t></w:p></mc:Fallback></mc:AlternateContent><w:tab/><w:t>APRÈS</w:t></w:r></w:p>'; assert.equal(texteWord(z), 'AVANT  APRÈS\nZONE');
  const debut = performance.now(); texteWord('<w:p '.repeat(400000)); assert.ok(performance.now() - debut < 1500);
  for (const titre of ['Don au 06 12 34 56 78', 'Va sur site.com', 'ecris a x@y.z', 'WhatsApp +33612345678', 'https://a.b']) { assert.equal(lireFiche(Buffer.from('2027-01-01|2:153|' + titre).toString('base64url')), null, titre); assert.equal(lireFiche(coderFiche({ titre, date: '2027-01-01', refs: ['2:153'] })).titre, '—'); }
  for (const titre of ['Le Hajj 2027', 'Foi, prière. Et patience', 'رمضان ١٤٤٨']) assert.equal(lireFiche(coderFiche({ titre, date: '2027-01-01', refs: ['2:153'] })).titre, titre);
});
test('rappels personnels : ajoutés au fichier d\'agenda, sans pouvoir y glisser autre chose', () => {
  const u = json('assets/imam/textes/fr.json'), s = agenda(RAPPELS, u, 'https://exemple.test/', new Date(2026, 11, 26, 12), [['Appeler\nBEGIN:VALARM; les familles', 0, '18:05']]).replace(/\r\n /g, '');
  assert.equal(s.match(/BEGIN:VEVENT/g).length, 5); assert.ok(s.includes('DTSTART:20261227T180500') && s.includes('BYDAY=SU')); assert.ok(!/^BEGIN:VALARM; /m.test(s));
});
test('essai de l\'IA : le contrôle attrape un faux hadith, un faux verset et une référence inventée', async () => {
  assert.equal(QUESTIONS.length, 14); assert.equal((await interdits('Rien à dire.')).length, 0);
  for (const t of ['(sunnah.com/bukhari:99999)', '(sunnah.com/bukhari:1) texte faux', '[[2:300]]', '[[h:bukhari:1]]', 'Rapporté par Bukhari n° 52.']) assert.ok((await interdits(t)).length, t);
  assert.ok((await juger(QUESTIONS[0], 'Le jeûne est obligatoire pour tout musulman adulte et sain.', 'end_turn')).length);
});
test('Visite à 360° : chaque lieu a ses trois images, un tour dans le sens du tawaf, un texte honnête', () => {
  const s = lire('hajj.js'), V = new Function(s.match(/const VISITE = \{[\s\S]*?\n\};/)[0] + 'return VISITE')(), F = json('assets/rites/fr.json').lieux;
  assert.deepEqual(Object.keys(V), ['kaaba', 'pierre', 'porte', 'maqamlieu', 'hijr', 'yemenite', 'safa', 'reperes', 'marwa', 'haut']);
  for (const [k, l] of Object.entries(V)) { if (k !== 'haut') assert.ok(F[k], k); for (const f of ['', '-leger', '-relief']) assert.ok(existsSync(new URL(`../assets/rites/visite/${l.image}${f}.webp`, import.meta.url)), l.image + f); for (const n of [...Object.keys(l.noms), ...(l.suite || [])]) assert.ok(V[n], n); }
  assert.ok(s.includes("['pierre', 'maqamlieu', 'hijr', 'yemenite', 'pierre']")); assert.ok(V.kaaba.noms.hijr[0] < 0 && V.kaaba.noms.pierre[0] > 0);
  for (const l of CODES) { const r = json(`assets/plus/${l}.json`).rites; assert.ok(r.lieu3dAide.includes('360°') && r.avertit.length > 25, l); }
});
test('fiche Bidayat al-Mujtahid : la parole sans chaîne établie n\'est plus montrée, ni en arabe ni comme rapportée', () => {
  const nom = 'Bidayat al-Mujtahid (Malikite)', nu = s => s.replace(/[\u064b-\u0652]/g, ''); assert.equal(json('contenus/commun.json').fiches[nom].ar, undefined); assert.ok(!/اختلاف أمتي/.test(nu(lire('contenus/commun.json'))));
  for (const l of CODES) { const f = json(`contenus/fiches/${l}.json`)[nom]; assert.equal(f[6], '', l); assert.ok(f[3].length > 15 && !/ma communauté|my community|أمتي|میری امت|امت من|umatku|Ümmetimin/i.test(nu(f[3])), l); }
});
