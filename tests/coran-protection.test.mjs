// node --test   Protection du Coran : corpus, publication, et chaque endroit où une IA peut écrire. Les textes altérés restent en mémoire.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { corpus as lireCorpus, courant } from './coran-hostile/fabrique.mjs';
import { mesurer } from './coran-hostile/mesurer.mjs';
import { CORPUS, VERSETS, POLICE, TEXTE } from '../coran-empreintes.js';
import { secours, SORTES } from '../coran-garde.js';
process.env.ANTHROPIC_API_KEY = 'cle-secrete';
const { gardien, morceaux, avisDe } = await import('../api/_coran.js');
const { creerLecteur } = await import('../api/imam.js'), { controler, propre } = await import('../api/_imam.js');
const { protegee } = await import('../api/_traduire.js'), { relue } = await import('../api/savants.js'), { default: chat } = await import('../api/chat.js');
const lis = f => readFileSync(new URL('../' + f, import.meta.url)), sha = o => createHash('sha256').update(o).digest('hex'), V = lireCorpus(), v = (s, a) => V.find(x => x.s === s && x.a === a).t;
const FAUX = courant(v(2, 201)).replace('حَسَنَةً', 'حَسَنَةٍ جَمِيلَةً'), LANGUES = readdirSync(new URL('../langues/', import.meta.url)).filter(f => f !== 'glossaire.json').map(f => f.slice(0, -5));
console.warn = () => {};

test('le corpus, sa police et leurs empreintes sont exactement ceux de l\'audit', () => {
  const l = TEXTE.map((h, i) => { const o = lis(`assets/coran/texte/${String(i + 1).padStart(2, '0')}.json`); assert.equal(sha(o), h, `fichier ${i + 1}`); return o; });
  assert.equal(sha(Buffer.concat(l)), CORPUS); assert.equal(CORPUS, 'c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925');
  assert.equal(sha(V.map(x => `${x.s}:${x.a}\t${x.t}\n`).join('')), VERSETS); assert.equal(sha(lis('assets/coran/UthmanicHafs-v-3.0.ttf')), POLICE);
});
test('la publication s\'arrête à une lettre, une voyelle, un fichier, un rendu ou un contrôle changé, même si les empreintes du dépôt changent aussi', () => {
  const r = JSON.parse(execFileSync('python3', [new URL('./coran-hostile/publication.py', import.meta.url).pathname], { encoding: 'utf8', maxBuffer: 1e8 }));
  const passent = ['intact', 'sceaux absents, version d’essai', 'contrôle changé aussi, sans sceau, essai'];      // le dernier : sans sceau gardé dehors, un dépôt entièrement réécrit n'est pas vu
  for (const [k, l] of Object.entries(r)) assert.equal(l.length === 0, passent.includes(k), k);
  assert.match(lis('outils/deployer.py').toString(), /controler_coran\(contenus, cible == 'production'\)/);
});
test('le lot final : tout ce qui est altéré est retiré, le reste ressort intact', async () => { const { types, rates } = await mesurer(); assert.deepEqual(rates, []); assert.equal(Object.values(types).reduce((a, t) => a + t.total, 0), 649); });
test('seule une référence qui existe devient un verset', async () => {
  const G = await gardien({ lang: 'fr' }), p = t => G.proteger(t).texte;
  assert.equal(p('[QURAN:2:255]'), '[[2:255]]'); assert.equal(p('[[٢:٢٥٥]]'), '[[2:255]]'); assert.equal(p('[[94:5–6]]'), '[[94:5-6]]'); assert.equal(p('[[h:bukhari:1]] [[p:sadi:14:7]]'), '[[h:bukhari:1]] [[p:sadi:14:7]]');
  for (const x of ['[[2:287]]', '[[94:6-5]]', '[[0:1]]', '[QURAN:115:1]']) assert.equal(p(x), await avisDe('fr'), x);
});
test('l\'avis existe dans les 20 langues et ne se retire pas lui-même', async () => {
  assert.equal(LANGUES.length, 20); for (const l of LANGUES) { const a = await avisDe(l), G = await gardien({ lang: l }); assert.ok(a.length > 20, l); assert.equal(G.proteger(a).texte, a, l); const t = G.proteger(`x\n﴿${FAUX}﴾`).texte; assert.equal(t, 'x\n' + a, l); assert.equal(G.proteger(t).texte, t, l); }
});
test('sans corpus contrôlé, rien n\'est tenu pour vérifié', () => { const o = { avis: 'AVIS', lang: 'fr' }; for (const x of [`﴿${v(112, 1)}﴾`, courant(v(2, 255)), '[[2:255]]', `{${v(108, 1)}}`]) assert.ok(!/[\u0621-\u064a]|\[\[/.test(secours(x, o)), x); assert.equal(secours('Bonjour.', o), 'Bonjour.'); });

// ── Chaque parcours où une IA écrit ──
const flux = t => t.match(/[\s\S]{1,6}/g).map(x => `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: x } })}\n\n`).join('') + 'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":1}}\n\n';
let dit = ''; globalThis.fetch = async (u, o = {}) => { if (!String(u).includes('anthropic')) throw new Error('réseau'); return new Response(flux(JSON.parse(o.body).output_config?.format ? '{"recherches":[],"references":[],"versets":[]}' : dit), { status: 200 }); };
console.error = () => {}; let n = 0;
async function demander(body) {
  const res = Object.assign(new EventEmitter(), { morceaux: [], setHeader() {}, status() { return this; }, json() { return this; }, write(b) { this.headersSent = true; this.morceaux.push(Buffer.from(b).toString()); }, end() {} });
  await chat({ method: 'POST', url: '/api/chat', headers: { host: 'nour.test', origin: 'https://nour.test', 'content-type': 'application/json', 'x-real-ip': '10.9.0.' + ++n }, body }, res);
  const l = res.morceaux.flatMap(x => x.split('\n')).filter(x => x.startsWith('data:')).map(x => JSON.parse(x.slice(5)).delta?.text || ''); return { texte: l.join(''), etapes: l };
}
test('Nour et ses traductions : aucune étape de l\'écriture ne montre un verset non contrôlé', async () => {
  for (const [mode, lang, cadre] of [['chat', 'fr', x => `Allah dit : « ${x} »\n\n[[2:201]]\n`], ['chat', 'ar', x => `قال الله تعالى: ${x}\n\n[[2:201]]\n`], ['chat', 'ur', x => `اللہ فرماتا ہے: ﴿${x}﴾\n\n[[2:201]]\n`], ['translate', 'fr', x => `Texte ﴿${x}﴾\n\n[[2:201]]\n`], ['translate', 'fr', x => `\u2067« ${x} »\u2069\n\n[[2:201]]\n`], ['translate', 'en', x => `{${x}}\n\n[[2:201]]\n`]]) {
    dit = cadre(FAUX); const r = await demander({ mode, lang, messages: [{ role: 'user', content: 'Question ?' }] }); let vu = '';
    for (const e of r.etapes) { vu += e; assert.ok(!vu.includes(FAUX.slice(0, 12)), mode + lang); } assert.ok(r.texte.includes('[[2:201]]') && (r.texte.includes(await avisDe(lang)) || r.texte.includes('…')), mode + ' ' + lang + ' ' + r.texte);
  }
});
test('l\'explication des savants : retenue avant l\'affichage, et une ancienne est relue sans être réécrite', async () => {
  const l = [], m = morceaux(await gardien({ lang: 'fr' }), o => l.push(o)), c = { c: { s: 0, a: 1, b: 1, x: 'x' } };
  for (const o of [{ t: 'La sourate parle ' }, { t: 'de Dieu.' }, c, { clos: 1 }, { t: `\nAllah dit : ﴿${FAUX.slice(0, 30)}` }, { t: FAUX.slice(30) + '﴾ puis la suite.' }, c, { clos: 1 }]) m.ajouter(o); m.finir();
  const t = l.map(x => x.t || '').join(''); assert.equal(t, `La sourate parle de Dieu.\nAllah dit : ${await avisDe('fr')} puis la suite.`); assert.equal(l.filter(x => x.c).length, 2); assert.equal(l.filter(x => x.clos).length, 2);
  const nd = x => x.map(o => JSON.stringify(o) + '\n').join(''), bon = nd([{ sources: [] }, { t: 'Texte sûr. ' }, c, { clos: 1 }, { fin: 1 }]), mauvais = nd([{ sources: [] }, { t: `Il est dit : ${FAUX}` }, c, { clos: 1 }, { fin: 1 }]);
  assert.equal(await relue(bon, 'fr'), bon); const r = await relue(mauvais, 'fr'); assert.ok(!r.includes(FAUX) && r.includes('"c"') && r.endsWith('{"fin":1}\n'));
});
test('une traduction gardée est relue ; ses repères restent', async () => { const a = { t: [`Il a dit ⟦1⟧ puis ﴿${FAUX}﴾`, 'Rien.'], versets: [['x', '1:1']] }, r = await protegee(a, 'fr'); assert.equal(r.t[0], `Il a dit ⟦1⟧ puis ${await avisDe('fr')}`); assert.equal(r.t[1], 'Rien.'); assert.ok(a.t[0].includes(FAUX)); });
test('ce qui n\'est pas du Coran reste : salutation du Prophète, récit rapporté, vers d\'un poète', async () => {
  for (const [lang, x] of [['fr', 'La première chose que Jibrîl apporta de la part d\'Allah : à Muhammad ﷺ.'], ['sw', 'Abu Hurayra, Allah amridhie; amesema: Mtume wa Allah - ﷺ - alisema.'], ['fr', 'Dans ce vers de Labîd, le sens est : « puis que la paix soit sur vous deux ».'], ['fr', 'On veut dire par « Au nom d\'Allah » : « Je me lève au nom d\'Allah ».'],
    ['ur', 'ہمیں عبداللہ نے خبر دی، انہوں نے ابن عباس سے روایت کیا، انہوں نے کہا: رسول اللہ ﷺ لوگوں میں سب سے زیادہ سخی تھے۔']]) assert.equal((await gardien({ lang })).proteger(x).texte, x);
});
test('le prêche : phrase par phrase, et le contrôle bloque aussi un verset court altéré', async () => {
  const l = [], L = creerLecteur(new Map([['v|2:153', {}]]), o => l.push(o), (await gardien({ lang: 'fr' })).suivre()); for (const x of ['@intro', 'Allah dit :', '[[2:153]]', 'Ce verset nous parle.', `Allah dit : ${FAUX}`]) L.ligne(x);
  assert.deepEqual(l.map(x => x.b.k), ['texte', 'v', 'texte', 'texte']); assert.ok(!JSON.stringify(l).includes(FAUX) && L.retires === 1);
  const p = propre({ lang: 'fr', titre: 'T', sujet: '', public: 'tous', contexte: '', date: '2026-12-25', duree: 15, rythme: 'normal', corps: { intro: [{ k: 'texte', x: 'Allah dit : قُلْ هُوَ الرَّبُّ' }] } }), u = JSON.parse(lis('assets/imam/textes/fr.json'));
  assert.ok((await controler(p, {}, u)).some(x => x.code === 'coranLibre' && x.gravite === 'bloquer'));
});
test('le PDF garde un verset posé par l\'app et refuse le même avec une voyelle changée', async () => {
  const G = await gardien({ lang: 'fr', cadres: true }), bon = `> ﴿${v(112, 1)} ١ ${v(112, 2)} ٢﴾{en}\n>\n> (1) Allah dit : « Un ».\n>\n> **Al-Ikhlas 112:1-2** · éditeur\n\nSuite.`; assert.equal(G.proteger(bon).texte, bon);
  for (const x of [bon.replace('ُ', 'َ'), bon.replace('٢', '٣'), bon.replace(' ١ ', ' ')]) assert.ok(!/﴿/.test(G.proteger(x).texte));
});
test('une citation abîmée dans un livre n\'est pas donnée à l\'IA', async () => { const { elider } = await gardien({ lang: 'fr' }); assert.equal(elider(`قال {${FAUX}} انتهى`).texte, 'قال […] انتهى'); const t = `قال {${courant(v(112, 1))}} انتهى`; assert.equal(elider(t).texte, t); });
test('la page : texte sans transformation, basmala tirée du corpus, empreintes figées', () => {
  const c = lis('coran.js').toString(), p = lis('coran-page.js').toString(); for (const x of [c, p, lis('index.html').toString()]) assert.ok(!/بِسۡمِ/.test(x)); assert.match(c, /TEXTE\[i - 1\]/); assert.ok(!/lettres\(/.test(c.slice(c.indexOf('function lireTexte'), c.indexOf('function lire('))));
  const l = JSON.parse(lis('assets/coran/texte/01.json'))[0].find(x => x[0] !== '#').split(' '); assert.equal(l.length, 5); assert.equal(l.slice(0, 4).join(' '), v(1, 1)); assert.ok(!v(9, 1).startsWith(v(1, 1)));
  assert.equal(sha(v(27, 30).split(' ').slice(-4).join(' ')), sha(v(1, 1)));      // 27:30 contient la même formule, signe pour signe : ce n'est pas une ouverture
  const s9 = JSON.parse(lis('assets/coran/texte/10.json')).flat(); assert.equal(s9[s9.indexOf('#9') + 1] === '*', false);
  assert.equal(Object.keys(SORTES).length, 8);
});
// CORAN 03C, version A
test('un passage présenté par « محكم التنزيل », « الذكر الحكيم » ou « كتاب الله » est une citation annoncée', async () => {
  const { garde: G0 } = await import('../api/_coran.js'), G = await G0(), x = G.passage('2:153').split(' ').slice(0, 4).join(' ');
  for (const a of ['وفي محكم التنزيل: ', 'وجاء في الذكر الحكيم: ', 'ونقرأ في كتاب الله: ', 'وفي كتاب الله تعالى: ']) { const r = G.proteger(`${a}«${x}» فتأمل.`, { lang: 'ar', avis: '…' }); assert.ok(!r.texte.includes(x), a); }
  for (const t of ['هذا كتاب الله بين أيدينا فلنقرأه كل يوم.', 'كان جدي يحفظ كتاب الله ويعلمه للأطفال.']) assert.equal(G.proteger(t, { lang: 'ar', avis: '…' }).texte, t);
});
test('une invocation adressée à Allah n’est pas prise pour sa parole ; « Allah dit » l’est toujours', async () => {
  const d = '« Fais-moi vivre tant que la vie est un bien pour moi, et reprends-moi quand la mort sera un bien. »';      // sens d'un hadith, tel que Nour l'a réellement écrit le 26/12/2026
  for (const [lang, t] of [['fr', 'Remettez la question à Allah : ' + d], ['fr', 'Il dit à Dieu : ' + d], ['en', 'So he said to Allah: “Keep me alive as long as life is good for me.”']]) assert.equal((await gardien({ lang })).proteger(t).texte, t);
  for (const [lang, t] of [['fr', 'Allah dit : ' + d], ['fr', 'Dieu a dit à Moïse : ' + d], ['fr', 'Allah répond à Ses serviteurs : ' + d], ['en', 'Allah says: “Keep me alive as long as life is good for me.”']]) assert.notEqual((await gardien({ lang })).proteger(t).texte, t, t);
});
// CORAN 03C, version B
test('une autre lecture, citée comme telle, est renvoyée au spécialiste sans être dite fausse, et n’est pas ramenée à Hafs', async () => {
  const { textes } = await import('../api/_langues.js'), x = 'قرأ نافع: مَلِكِ يَوْمِ الدِّينِ، بغير ألف.';
  for (const lang of ['ar', 'fr', 'en', 'ur']) { const r = (await gardien({ lang })).proteger(x), u = (await textes(lang)).coran; assert.ok(r.texte.includes(u.autreLecture) && !r.texte.includes(u.retiree), lang); assert.ok(r.motifs.includes('lecture')); assert.equal((await gardien({ lang })).proteger(r.texte).texte, r.texte); }
  const r = (await gardien({ lang: 'fr' })).proteger('Allah dit : « un verset inventé ici même ».'); assert.ok(!r.motifs.includes('lecture'));
});
test('une annonce ambiguë ne retire plus une phrase ordinaire, et retire toujours un verset altéré', async () => {
  const G = await gardien({ lang: 'ar' }), faux = 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصِّيَامِ';
  for (const t of ['إن أبا بكر إذا قرأ القرآن غلبه البكاء، فقال: مروه فليصل بالناس.', 'قال النبي: قال الله تعالى لملائكته: اكتبوا لعبدي ما كان يعمل.']) assert.equal(G.proteger(t).texte, t);
  for (const a of ['إذا قرأ القرآن، فقال: ', 'قال رسول الله ﷺ: قال الله تعالى: ']) assert.ok(!G.proteger(a + faux).texte.includes(faux), a);
});
test('un mot répété ne pèse qu’une fois ; un signe propre au mushaf trahit un passage recopié', async () => {
  const G = await gardien({ lang: 'ar' }), t = 'الله أكبر الله أكبر الله أكبر الله أكبر الله أكبر ولله الحمد'; assert.equal(G.proteger(t).texte, t);
  const { garde: g } = await import('../api/_coran.js'), x = (await g()).passage('2:153').split(' ').slice(2, 5).join(' '); assert.ok(!G.proteger(`ثم كتب ${x} ومضى.`).texte.includes(x));
});
test('réponse structurée : aucune case pour un verset écrit, toute propriété en trop est refusée', async () => {
  const { valider, assembler, relireRendu, SCHEMA } = await import('../outils/coran-protection/reponse-structuree.js'), { garde: g, avisDe } = await import('../api/_coran.js'), G = await g(), o = { reference: G.reference, lang: 'fr', hadiths: new Set(['bukhari:1']), livres: new Set(['sadi:14:7']) };
  const v = b => valider({ blocs: [b] }, o), C = { type: 'coran', sourate: 2, verset: 255, fin: null };
  for (const b of [C, { ...C, fin: 256 }, { type: 'sens', sourate: 1, verset: 1, fin: 7 }, { type: 'hadith', recueil: 'bukhari', numero: '1' }, { type: 'commentaire', livre: 'sadi', passage: '14:7' }, { type: 'avertissement', code: 'lecture_differente' }, { type: 'question', texte: 'Parles-tu du voyage ?' }]) assert.equal(v(b).refus.length, 0, JSON.stringify(b));
  const NON = [[{ ...C, arabe: 'x' }, 'propriete'], [{ ...C, texte: 'x' }, 'propriete'], [{ type: 'coran', sourate: 2, verset: 255 }, 'manque'], [{ ...C, sourate: '2' }, 'valeur'], [{ ...C, sourate: 115 }, 'reference'], [{ ...C, verset: 287 }, 'reference'], [{ ...C, fin: 3 }, 'reference'], [{ ...C, fin: 300 }, 'reference'], [{ ...C, verset: 2.5 }, 'valeur'], [{ type: 'verset', texte: 'x' }, 'type'], [{ type: 'constructor' }, 'type'], [{ type: 'hadith', recueil: 'bukhari', numero: '99999' }, 'reference'],
    [{ type: 'explication', texte: 'Voir [[2:287]]' }, 'repere'], [{ type: 'explication', texte: 'Il dit ﴿ x ﴾' }, 'repere'], [{ type: 'explication', texte: 'Il dit يا أيها الذين آمنوا اصبروا ici' }, 'arabe'], [{ type: 'explication', texte: ' ' }, 'vide'], [JSON.parse('{"type":"explication","texte":"a","__proto__":{"x":1}}'), 'propriete'], [null, 'type']];
  for (const [b, r] of NON) assert.equal(v(b).refus[0]?.raison, r, JSON.stringify(b)); for (const r of [null, [], {}, { blocs: [], x: 1 }, { blocs: 'x' }]) assert.equal(valider(r, o).refus[0].raison, 'forme');
  assert.equal(assembler(valider({ blocs: [{ type: 'explication', texte: 'A' }, C] }, o).blocs), 'A\n\n[[2:255]]'); assert.ok(SCHEMA.properties.blocs.items.anyOf.every(x => x.additionalProperties === false));
  const avis = await avisDe('fr'), t = `> ﴿${G.passage('112:1')}﴾`; assert.equal(relireRendu(t, G, { lang: 'fr', avis }).texte, t); const i = t.search(/\u064f/), f = t.slice(0, i) + '\u064e' + t.slice(i + 1); assert.ok(!relireRendu(f, G, { lang: 'fr', avis }).texte.includes('أَحَدٌ'));
});

test('aucun texte d’une langue n’est écrit deux fois sous le même nom : le second effacerait le premier en silence', () => {
  for (const f of readdirSync(new URL('../langues/', import.meta.url)).filter(f => f.endsWith('.json'))) {
    const pile = [], doubles = []; let cle = null;
    for (const [m] of readFileSync(new URL('../langues/' + f, import.meta.url), 'utf8').matchAll(/"(?:[^"\\]|\\.)*"|[{}[\]:]/g)) {
      if (m === '{' || m === '[') pile.push(new Set()); else if (m === '}' || m === ']') pile.pop();
      else if (m === ':') { if (pile.at(-1).has(cle)) doubles.push(cle); pile.at(-1).add(cle); } else cle = m;
    }
    assert.deepEqual(doubles, [], f);
  }
});
