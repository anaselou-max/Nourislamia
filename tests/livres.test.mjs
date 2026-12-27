// Bibliothèque : ce que le registre annonce, les fichiers le tiennent (assets/livres/, livres-donnees.js, api/livres.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { creerFonds, plier, situer, extrait, textesDe, sonne } from '../livres-donnees.js';
import '../langues.js';
const chemin = f => new URL('../' + f, import.meta.url), json = f => JSON.parse(readFileSync(chemin(f))), R = json('assets/livres/registre.json'), IDS = Object.keys(R.editions), N = globalThis.NOUR_LANGUES;
const F = creerFonds({ registre: R, lireOctets: async f => readFileSync(chemin(f.split('?')[0])) });

test('chaque bloc de chaque livre porte l\'empreinte annoncée, et chaque passage est à sa place', () => {
  for (const id of IDS) {
    const x = JSON.parse(gunzipSync(readFileSync(chemin(`assets/livres/${id}/index.json.gz`)))), ids = x.ids.split(' '); assert.equal(ids.length, x.n, id); assert.equal(new Set(ids).size, x.n, id); assert.equal(R.editions[id].u <= x.n, true, id);
    assert.deepEqual(Object.keys(x.blocs).sort(), Object.keys(R.editions[id].l).sort(), id);
    for (const [l, h] of Object.entries(x.blocs)) { assert.equal(readdirSync(chemin(`assets/livres/${id}/${l}`)).length, h.length); let n = 0; h.forEach((e, k) => { const o = gunzipSync(readFileSync(chemin(`assets/livres/${id}/${l}/${String(k).padStart(3, '0')}.json.gz`))); assert.equal(createHash('sha256').update(o).digest('hex').slice(0, 12), e, `${id} ${l} ${k}`); assert.equal(x.coupes[k], n); for (const s of JSON.parse(o)) assert.equal(s[0], ids[n++], `${id} ${l}`); }); assert.equal(n, x.n); }
  }
});
test('un livre dit complet n\'a aucun manque connu ; un livre incomplet dit lequel', () => {
  for (const [id, e] of Object.entries(R.editions)) { const q = Object.keys(e.q || {}); if (e.e === 'complet') assert.deepEqual(q, [], id); else if (e.e === 'sans_preface') assert.deepEqual(q, ['preface'], id); else assert.ok(q.length, id); assert.ok(R.sources[e.s].u && R.sources[e.s].l, id); assert.equal(R.sources[e.s].d.lecture, 'oui', id); }
});
test('un tafsir complet explique les 6 236 versets, dans l\'ordre du mushaf', async () => {
  const S = json('assets/coran/index.json').sourates, tous = S.flatMap((s, i) => Array.from({ length: s.v }, (_, v) => `${i + 1}:${v + 1}`));
  for (const id of IDS.filter(i => R.editions[i].g === 't' && R.editions[i].e !== 'partiel')) { const l = new Set((await F.sommaire(id)).ids.flatMap(x => x.split('~')[0])); assert.deepEqual(tous.filter(v => !l.has(v)), [], id); }
});
test('le même passage s\'ouvre dans toutes les langues ; un numéro absent n\'est jamais deviné', async () => {
  const p = await F.trouver('mukhtasar', '14:7'); for (const l of Object.keys(R.editions.mukhtasar.l)) { const [s] = await F.tranche('mukhtasar', l, p.i, p.i + 1); assert.equal(s[0], '14:7', l); assert.ok(textesDe(s).join('').length > 20, l); }
  assert.equal(await F.trouver('mukhtasar', '14:99'), null); assert.equal(await F.trouver('bukhari', '99999'), null); assert.deepEqual([(await F.trouver('bukhari', '5641')).exact, (await F.trouver('bukhari', '1')).exact], [false, true]);
  await assert.rejects(F.sommaire('constructor')); await assert.rejects(F.sommaire('../api'));
});
test('chaque hadith que Nour peut citer s\'ouvre dans la bibliothèque', async () => {
  const { recueil } = await import('../api/_imam.js'), { l } = await recueil(), manque = []; for (const h of l) { const [b, n] = h.i.split(':'); if (!await F.trouver(b, n)) manque.push(h.i); } assert.deepEqual(manque, []);
  const K = json('contenus/commun.json'), H = json('assets/rites/sources.json').hadiths;
  for (const r of [...K.hadiths.flatMap(h => h.ref), ...Object.values(K.sujets).flatMap(s => s.ref)].filter(r => R.editions[r[0]]?.g === 'h' && /^\d+[a-z]?$/.test(r[1]))) assert.ok(await F.trouver(r[0], String(K.liens[r.join(':')] || r[1])), r.join(':'));
  for (const h of Object.values(H)) assert.ok(await F.trouver(h.r, h.u || h.n), h.r + h.n);
});
test('la recherche ignore les voyelles et montre le texte exact', async () => {
  const [s] = await F.tranche('bukhari', 'ar', (await F.trouver('bukhari', '1')).i, (await F.trouver('bukhari', '1')).i + 1), t = textesDe(s).join(' '); assert.ok(plier(t).includes(plier('الأعمال بالنيات')));
  const [[a, b]] = situer(t, 'الاعمال بالنيات'); assert.equal(plier(t.slice(a, b)), 'الاعمال بالنيات'); const e = extrait(t, 'الاعمال بالنيات'); assert.ok(t.includes(e.t.replace(/^… | …$/g, '')));
  assert.deepEqual(situer('L’Éternité, déjà', 'eternite').map(([x, y]) => 'L’Éternité, déjà'.slice(x, y)), ['Éternité']);
  let n = 0; for await (const x of F.chercher('nawawi', 'ar', 'إنما الأعمال بالنيات')) if (x.ref) n++; assert.ok(n >= 1);
});
test('les textes de l\'écran existent dans les 20 langues, avec les mêmes valeurs', () => {
  const plat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' && !('other' in v) ? plat(v, p + k + '.') : [[p + k, typeof v === 'object' ? v.other : v]]), fr = plat(json('assets/livres/textes/fr.json'));
  for (const c of N.CODES) { const l = plat(json(`assets/livres/textes/${c}.json`)); assert.deepEqual(l.map(x => x[0]), fr.map(x => x[0]), c); l.forEach(([k, v], i) => { assert.ok(v.trim(), c + k); assert.deepEqual((v.match(/\{\w\}/g) || []).sort(), (fr[i][1].match(/\{\w\}/g) || []).sort(), `${c} ${k}`); }); }
});
test('signalement : forme contrôlée, et refusé clairement tant que la base n\'est pas prête', async () => {
  const { default: h, controler } = await import('../api/livres.js'), bon = { type: 'signaler', edition: 'sadi', passage: '14:7', langue: 'fr', message: 'faute' }; assert.ok(controler(bon, R.editions));
  for (const x of [{ edition: '__proto__' }, { edition: 'x' }, { passage: '../a' }, { message: ' ' }, { message: 'a'.repeat(2001) }, { langue: 'xx' }]) assert.equal(controler({ ...bon, ...x }, R.editions), false, JSON.stringify(x));
  const appeler = async (method, headers, body) => { const r = { setHeader() {}, status(s) { this.code = s; return this; }, json(j) { this.d = j; return this; } }; await h({ method, headers, body }, r); return r; }, H = { host: 'n.t', origin: 'https://n.t', 'content-type': 'application/json' };
  delete process.env.SUPABASE_SECRET_KEY; assert.equal((await appeler('POST', H, bon)).code, 503); assert.equal((await appeler('POST', { ...H, origin: 'https://autre.t' }, bon)).code, 403); assert.deepEqual((await appeler('GET', {})).d, { retires: json('assets/livres/retraits.json').retires });
});
test('les liens vers un passage restent dans le PDF', async () => {
  await import('../export.js'); const h = globalThis.nourDocument({ hist: [{ role: 'user', content: 'q' }, { role: 'assistant', content: 'Il le dit \u2068(Tafsir as-Sa\'di, 14:7)\u2069 (nour:sadi/14:7).\n\n- **Référence :** Sahih (sunnah.com/bukhari:1)' }], L: { dir: 'ltr' }, lang: 'fr', date: '', iso: '', css: '', entete: '', rosace: '' });
  assert.match(h, /href="https:\/\/nimax-eight\.vercel\.app\/#livre=sadi\/14:7"/); assert.match(h, /href="https:\/\/sunnah\.com\/bukhari:1"/); assert.match(h, /#livre=bukhari\/1"/);
});
test('un nom écrit à la française trouve le livre', () => {
  for (const [a, b] of [['boukhari', 'Sahih al-Bukhari'], ['Mouslim', 'Sahih Muslim'], ['tirmizi', "Jami' at-Tirmidhi"], ['saadi', "Tafsir as-Sa'di"], ['nassai', "Sunan an-Nasa'i"], ['Boulough', 'Bulugh al-Maram']]) assert.ok(sonne(b).includes(sonne(a)), a);
});
test('retirer un passage efface son texte dans toutes les langues, et retirer un livre ferme ses fichiers', async t => {
  const { mkdtempSync, cpSync, mkdirSync, rmSync, writeFileSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path'), { execFileSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url');
  const d = mkdtempSync(join(tmpdir(), 'nour-')); t.after(() => rmSync(d, { recursive: true, force: true })); mkdirSync(join(d, 'outils/bibliotheque'), { recursive: true }); mkdirSync(join(d, 'assets/livres'), { recursive: true });
  cpSync(fileURLToPath(chemin('outils/bibliotheque/retirer.py')), join(d, 'outils/bibliotheque/retirer.py')); for (const f of ['registre.json', 'retraits.json', 'mukhtasar']) cpSync(fileURLToPath(chemin('assets/livres/' + f)), join(d, 'assets/livres', f), { recursive: true });
  const retirer = (...a) => execFileSync('python3', [join(d, 'outils/bibliotheque/retirer.py'), ...a]), lire = f => JSON.parse(readFileSync(join(d, 'assets/livres', f))); retirer('mukhtasar/14:7'); retirer('mukhtasar');
  const G = creerFonds({ registre: lire('registre.json'), lireOctets: async f => readFileSync(join(d, f.split('?')[0])) }), p = await G.trouver('mukhtasar', '14:7'); for (const l of Object.keys(R.editions.mukhtasar.l)) assert.deepEqual((await G.tranche('mukhtasar', l, p.i, p.i + 1))[0], ['14:7', 'r'], l);
  assert.deepEqual(textesDe(['14:7', 'r']), []); assert.deepEqual(lire('retraits.json').retires, ['mukhtasar', 'mukhtasar/14:7']);
  writeFileSync(join(d, 'package.json'), '{"type":"module"}'); cpSync(fileURLToPath(chemin('middleware.js')), join(d, 'middleware.js')); const m = (await import(join(d, 'middleware.js'))).default;
  assert.equal(m({ url: 'https://n.t/assets/livres/mukhtasar/fr/000.json.gz' }).status, 451); assert.equal(m({ url: 'https://n.t/assets/livres/sadi/ar/000.json.gz' }), undefined);
  retirer('--remettre', 'mukhtasar'); assert.deepEqual(lire('retraits.json').retires, ['mukhtasar/14:7']);
});
test('les repères d\'un compte ne se voient pas dans un autre', async () => {
  const m = new Map(); globalThis.localStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
  const G = await import('../livres-garde.js');
  m.set('nour_owner', 'A'); G.noter('sadi', '14:7', 'note de A'); assert.equal(G.note('sadi', '14:7'), 'note de A'); m.set('nour_owner', 'B'); assert.equal(G.note('sadi', '14:7'), ''); assert.equal(G.lire().notes.length, 0); m.set('nour_owner', 'A'); assert.equal(G.note('sadi', '14:7'), 'note de A');
});
