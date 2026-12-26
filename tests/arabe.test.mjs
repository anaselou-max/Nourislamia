// « Apprendre l'arabe » : lettres, dictionnaire et voix. Les données écrites par outils/arabe/ sont relues telles qu'elles sont servies.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const R = new URL('../assets/arabe/', import.meta.url), json = f => JSON.parse(readFileSync(new URL(f, R), 'utf8'));
// Le module lit ses fichiers par le réseau : ici, ils viennent du disque
globalThis.fetch = async u => { const f = new URL(u); f.search = ''; if (!existsSync(f)) return { ok: false, status: 404 }; const t = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(t), text: async () => t }; };
const M = await import('../arabe.js'), N = globalThis.NOUR_LANGUES, { lettres, lecons, sans = [] } = json('lettres.json'), bilan = json('dico/bilan.json');
const mots = L => L.map(i => i.split('~')[0]);

test('les 28 lettres sont dans l\'ordre, et les six qui ne se lient pas sont signalées', () => {
  assert.equal(lettres.map(x => x.l).join(''), 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي');
  assert.equal(lettres.filter(x => x.nl).map(x => x.l).join(''), 'ادذرزو');
  assert.equal(lecons.join(''), lettres.map(x => x.l).join('')); assert.ok(lecons.every(f => f.length >= 2 && f.length <= 5));
});
test('chaque exemple montre la lettre à la place annoncée, et son entrée existe', async () => {
  const S = /[\u064b-\u0652\u0670]/g, plie = c => (/[أإآ]/.test(c) ? 'ا' : c);
  for (const x of lettres) for (const k of ['debut', 'milieu', 'fin']) {
    if (!x[k]) { assert.ok(x.nl && k === 'fin', x.l + k); continue; }
    const w = [...x[k].split('~')[0].replace(S, '')].map(plie);
    if (k === 'debut') assert.equal(w[0], x.l); else if (k === 'fin') assert.equal(w.at(-1), x.l); else assert.ok(w.slice(1).includes(x.l), x[k]);
    if (k === 'fin') assert.ok(!/[ادذرزو]/.test(w.at(-2)), x[k] + ' : la lettre finale doit être attachée');
    if (k === 'milieu' && !x.nl) { const i = w.indexOf(x.l, 1); assert.ok(i < w.length - 1 && !/[ادذرزوأإآ]/.test(w[i - 1]), x[k] + ' : la lettre doit être attachée des deux côtés'); }
    if (k === 'milieu' && x.nl) assert.ok(!/[ادذرزو]/.test(w[w.indexOf(x.l, 1) - 1]), x[k]);
    assert.ok(await M.fiche(x[k]), 'entrée absente : ' + x[k]);
  }
});
test('le mot de chaque lettre a un sens dans toutes les langues proposées', async () => {
  for (const x of lettres) { const l = M.languesDe(await M.fiche(x.debut)); for (const c of N.offertes(false)) if (c !== 'ar') assert.ok(l.includes(c), x.debut + ' ' + c); }
});
test('recherche : avec ou sans voyelles, homographes séparés, forme fléchie, traduction', async () => {
  const nu = mots((await M.chercher('علم', ['fr'])).exacts); for (const w of ['عِلْم', 'عَلَم', 'عَلِمَ']) assert.ok(nu.includes(w), w);
  assert.equal(mots((await M.chercher('عَلَم', ['fr'])).exacts)[0], 'عَلَم'); assert.equal(mots((await M.chercher('عِلْم', ['fr'])).exacts)[0], 'عِلْم');
  assert.ok(mots((await M.chercher('أبواب', ['fr'])).formes).includes('بَاب')); assert.ok(mots((await M.chercher('الباب', ['fr'])).exacts).includes('بَاب'));
  for (const [l, q] of [['fr', 'porte'], ['fr', 'PORTE'], ['en', 'door'], ['tr', 'kapı'], ['ru', 'дверь'], ['ur', 'دروازہ'], ['es', 'puerta']]) assert.ok(mots((await M.chercher(q, [l])).traduits.concat((await M.chercher(q, [l])).proches)).includes('بَاب'), q);
  const r = await M.chercher('zzzzqq', ['fr', 'en']); assert.equal(r.exacts.length + r.formes.length + r.proches.length + r.traduits.length, 0);
});
test('l\'écriture de recherche ne change jamais l\'orthographe', () => { assert.equal(M.squelette('أَهْلًا'), 'اهلا'); assert.equal(M.squelette('مَدْرَسَة'), 'مدرسه'); assert.equal(M.minuscule('École'), 'ecole'); });
test('chaque entrée se range dans le fichier où l\'app la cherche, et les nombres annoncés sont les vrais', () => {
  const c = {}; let n = 0, voix = 0;
  for (const f of readdirSync(new URL('dico/fiches/', R))) for (const [id, e] of Object.entries(json('dico/fiches/' + f))) {
    n++; assert.equal((M.seau(M.squelette(id.split('~')[0])) % 512).toString(16) + '.json', f); if (e.v) { voix++; assert.ok(existsSync(new URL(`voix/${e.v}.mp3`, R)), e.v); }
    for (const l of new Set([...Object.keys(e.s || {}), ...Object.keys(e.n || {}), ...['en', 'fr'].filter(l => e[l])])) c[l] = (c[l] || 0) + 1; assert.ok(e.o, id + ' sans source');
  }
  assert.equal(n, bilan.mots); assert.equal(voix, bilan.voix); for (const l of N.CODES) assert.equal(bilan[l] || 0, c[l] || 0, l);
});
test('chaque lettre a son nom et ses sons, ou l\'app dit qu\'ils manquent', () => {
  for (const x of lettres) { assert.ok(existsSync(new URL(`voix/lettres/${x.n}.mp3`, R)), x.nom); for (const v of 'aiu') assert.equal(existsSync(new URL(`voix/lettres/${x.n}${v}.mp3`, R)), !sans.includes(x.n + v), x.l + v); }
});
test('aucune voix de téléphone : seuls des fichiers arabes enregistrés sont lus', () => {
  const s = readFileSync(new URL('../arabe.js', import.meta.url), 'utf8'); assert.ok(!/speechSynthesis|SpeechSynthesisUtterance/.test(s)); assert.equal((s.match(/new Audio/g) || []).length, 2); assert.equal((s.match(/micro\.son\.src = /g) || []).length, 1); assert.ok(/micro\.son\.src = micro\.url/.test(s) && !/fetch\(|sendBeacon|localStorage/.test(s.slice(s.indexOf('const micro = {'), s.indexOf('const fin = v'))));      // le second lit seulement la voix de la personne, jamais envoyée
  assert.equal((s.match(/lecteur\.src = /g) || []).length, 1); assert.ok(/lecteur\.src = new URL\(`assets\/arabe\/voix\//.test(s));
});
