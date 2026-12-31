// Bibliothèque : ce que le registre annonce, les fichiers le tiennent (assets/livres/, livres-donnees.js, api/livres.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { creerFonds, plier, situer, extrait, textesDe, sonne, lots, parties } from '../livres-donnees.js';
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
  for (const [id, e] of Object.entries(R.editions)) { const q = Object.keys(e.q || {}); if (e.e === 'complet') assert.deepEqual(q, [], id); else if (e.e === 'incertain') assert.deepEqual(q, [], id); else if (e.e === 'sans_preface') assert.deepEqual(q, ['preface'], id); else assert.ok(q.length, id); assert.ok(R.sources[e.s].u && R.sources[e.s].l, id); assert.equal(R.sources[e.s].d.lecture, 'oui', id); }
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
test('un verset expliqué avec un autre mène à une vraie explication', async () => {
  let n = 0; for (const id of IDS.filter(i => R.editions[i].g === 't')) { const x = await F.sommaire(id); for (const l of Object.keys(R.editions[id].l)) { const S = await F.tranche(id, l, 0, x.n), P = new Map(S.map(s => [s[0], s])); for (const s of S) if (s[2]?.v) { n++; assert.ok(textesDe(P.get(s[2].v)).join('').length, `${id} ${l} ${s[0]} → ${s[2].v}`); } } }
  assert.ok(n > 5000);
});
test('le découpage à traduire ne perd ni ne répète aucun caractère', async () => {
  for (const id of IDS.filter(i => R.sources[R.editions[i].s].d.traduction === 'oui')) for (const k of [0, (await F.sommaire(id)).blocs.ar.length - 1]) {
    const B = await F.bloc(id, 'ar', k), vu = new Map(); for (const l of lots(B)) { assert.ok(l.reduce((n, m) => n + m[3] - m[2], 0) < 4200, id); for (const [i, p, a, b] of l) { const c = `${i}/${p}`; assert.equal(vu.get(c) || 0, a, id + c); vu.set(c, b); } }
    B.forEach((s, i) => parties(s).forEach((t, p) => assert.equal(vu.get(`${i}/${p}`), t.length, `${id} ${s[0]}`)));
  }
});
test('les versets cités ne partent jamais à la traduction, et reviennent avec leur référence', async () => {
  const { masquer, defaut } = await import('../api/_traduire.js'), un = async (id, ref) => { const p = await F.trouver(id, ref), [s] = await F.tranche(id, 'ar', p.i, p.i + 1); return masquer(parties(s).map(t => ({ ref, t })), R.editions[id]); };
  const { textes, versets } = await un('ibnkathir', '14:7'), t = textes.join('\n'); assert.ok(versets.length >= 6); assert.deepEqual(versets[0][1], '14:7'); assert.ok(versets.some(v => v[1] === '7:167')); assert.ok(!t.includes('لأزيدنكم ولئن') && !plier(t).includes(plier('وإذ تأذن ربكم'))); assert.ok(!/[{}]/.test(t));
  assert.deepEqual((await un('bukhari', '8')).versets.filter(v => v[1] === '24:37'), [], 'les cinq piliers ne sont pas un verset');
  const src = ['قال ⟦1⟧ ثم قال النبي ﷺ', 'باب']; assert.equal(defaut(src, ['Il dit ⟦1⟧, puis le Prophète ﷺ dit', 'Chapitre'], 'fr'), '');
  for (const [faux, code] of [[['Il dit', 'Chapitre'], 'reperes'], [['Il dit ⟦1⟧'], 'nombre'], [['Il dit ⟦1⟧ {a}', 'x'], 'forme'], [['⟦1⟧ ﴿إن﴾', 'x'], 'verset'], [['⟦1⟧ الحمد لله', 'x'], 'arabe'], [['⟦1⟧', ' '], 'vide'], [['voir https://a.b ⟦1⟧', 'x'], 'forme']]) assert.equal(defaut(src, faux, 'fr'), code);
});
test('traduction à la demande : passage contrôlé, droits respectés, une seule fois payée', async t => {
  const vrai = globalThis.fetch, cle = process.env.ANTHROPIC_API_KEY; t.after(() => { globalThis.fetch = vrai; cle === undefined ? delete process.env.ANTHROPIC_API_KEY : process.env.ANTHROPIC_API_KEY = cle; delete process.env.SUPABASE_SECRET_KEY; });
  let appels = 0, rendre = x => x.replace(/[\u0600-\u06ff]+/g, 'mot'); delete process.env.SUPABASE_SECRET_KEY;
  globalThis.fetch = async (u, o) => { if (!String(u).includes('anthropic')) return new Response(readFileSync(chemin(new URL(u).pathname.slice(1)))); appels++; const c = JSON.parse(o.body), m = c.messages[0].content, l = JSON.parse(m.slice(m.lastIndexOf('\n\n') + 1 || 0)); return new Response(`data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: JSON.stringify({ t: l.map(rendre) }) } })}\n\ndata: {"type":"message_delta","delta":{"stop_reason":"end_turn"}}\n\n`); };
  const { default: h } = await import('../api/livres.js'), demander = async (q, headers = { host: 'n.t', 'sec-fetch-site': 'same-origin' }) => { const r = { entetes: {}, setHeader(k, v) { this.entetes[k] = v; }, status(c) { this.code = c; return this; }, json(x) { this.corps = x; return this; }, end() { return this; } }; await h({ method: 'GET', url: '/api/livres?' + new URLSearchParams(q), headers, socket: { remoteAddress: '9.9.9.9' } }, r); return r; };
  const v = (await F.sommaire('nawawi')).blocs.ar[0], q = { traduire: 'nawawi', bloc: 0, lot: 0, langue: 'fr', v }; process.env.ANTHROPIC_API_KEY = 'x';
  assert.equal((await demander(q, { host: 'n.t', 'sec-fetch-site': 'cross-site' })).code, 403); assert.equal(appels, 0);
  const r = await demander(q); assert.equal(r.code, 200); assert.ok(r.corps.t.length); assert.match(r.entetes['Cache-Control'], /s-maxage/); assert.equal(appels, 1); await demander(q); assert.equal(appels, 1);
  for (const x of [{ ...q, v: '0'.repeat(12) }, { ...q, traduire: 'mukhtasar', v: (await F.sommaire('mukhtasar')).blocs.ar[0] }, { ...q, lot: 999 }, { ...q, langue: 'ar' }, { ...q, traduire: 'constructor' }, { ...q, langue: 'xx' }]) assert.ok([400, 404].includes((await demander(x)).code)); assert.equal(appels, 1);
  rendre = () => 'texte ﴿آية﴾'; const mauvais = await demander({ ...q, langue: 'es' }); assert.equal(mauvais.code, 502); assert.equal(mauvais.entetes['Cache-Control'], 'no-store'); assert.equal(appels, 3);
  process.env.LIMIT_LIVRE_DAY = '0'; t.after(() => delete process.env.LIMIT_LIVRE_DAY); assert.equal((await demander({ ...q, langue: 'it' })).code, 429);
});
test('chaque livre du catalogue a son image tirée du relief', () => {
  const V = new Set(readdirSync(chemin('assets/livres/vues'))); for (const id of [...IDS, ...R.externes.map(x => x.id)]) assert.ok(V.has(id + '.webp'), id); for (const id of ['coran', ...IDS]) assert.ok(V.has(`dos-${id}.webp`), id); for (const n of ['niche', 'niche-seule']) assert.ok(V.has(n + '.webp'));
});

// ---- Grands livres (27/12/2026)
const GRANDS = IDS.filter(i => R.editions[i].k), GRAND = json('outils/bibliotheque/editions.json').editions;
test('un livre lu par tomes : tome et page dans l\'ordre, et ce qui manque est nommé', async () => {
  assert.ok(GRANDS.length > 20);
  for (const id of GRANDS) {
    const e = R.editions[id], x = await F.sommaire(id); if (e.g === 'n') continue; let av = [0, 0];
    for (const r of x.ids) { const m = /^(\d+):(n?)(\d+)(?:~\d+)?$/.exec(r); if (!m) { assert.match(r, /^c\d+(-\d+)?$/, id); continue; } assert.ok(+m[1] >= av[0], `${id} ${r}`); if (!m[2]) { if (+m[1] === av[0]) assert.ok(+m[3] >= av[1], `${id} ${r}`); av = [+m[1], +m[3]]; } }
    if (e.tm) { assert.equal(e.q.tomes, e.tm.a.length, id); assert.ok(e.tm.p.length && !e.tm.p.some(t => e.tm.a.includes(t)), id); }
  }
});
test('al-Mabsut : les trente tomes, chacun depuis sa page 1 et sans page sautée jusqu\'au tome 29', async () => {
  const P = new Map(); for (const r of (await F.sommaire('mabsut')).ids) { const m = /^(\d+):(\d+)/.exec(r); if (m) { if (!P.has(+m[1])) P.set(+m[1], new Set()); P.get(+m[1]).add(+m[2]); } }
  assert.equal(P.size, 30); for (let t = 1; t < 30; t++) { const s = P.get(t), max = Math.max(...s); assert.ok(max > 180, t); assert.equal(s.size, max, `tome ${t}`); }
});
test('une œuvre n\'a qu\'une fiche, et chaque école a au moins un livre lisible', () => {
  const X = R.externes.map(x => x.id); assert.deepEqual(X.filter(i => R.editions[i]), []); assert.equal(new Set([...IDS, ...X]).size, IDS.length + X.length);
  for (const ec of ['hanafi', 'maliki', 'shafii', 'hanbali']) assert.ok(IDS.some(i => R.editions[i].ec === ec && R.editions[i].e === 'complet'), ec); assert.equal(R.editions.malik.ec, 'maliki'); assert.equal(R.editions.malik.r, 'hadith');
  for (const x of R.externes) assert.equal(x.u, undefined, x.id);      // « u » est l'épaisseur du livre en relief : jamais un lien
  for (const x of [...R.externes, ...Object.values(R.editions)]) if (x.voir) { assert.ok(x.voir[0], x.id ?? x.t); assert.match(x.voir[1], /^https:\/\/(?:hdith\.com\/encyclopedia\/book\/b-\d+|quran\.com\/6\/1\/tafsirs\/ar-tafseer-al-qurtubi)$/, x.id); }
});
test('un import refait donne exactement les mêmes livres : aucun résultat ne dépend du hasard', async t => {
  const { execFileSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url'), py = `
import sys, json; sys.dont_write_bytecode = True; sys.path.insert(0, sys.argv[1]); import grands
d = {'L': {'texte': '* [[L/أ/باب البيع]]\\n* [[L/أ/ باب البيع]]\\n* [[L/ب/باب الصرف]]'}, 'L/أ/باب البيع': {'texte': 'نص'}, 'L/أ/ باب البيع': {'texte': 'نص آخر'}, 'L/ب/باب الصرف': {'texte': 'نص ثالث'}}
print(json.dumps(grands.ordonner(d, 'L')))`, lire = h => execFileSync('python3', ['-c', py, fileURLToPath(chemin('outils/bibliotheque'))], { env: { ...process.env, PYTHONHASHSEED: h } }).toString();
  const a = lire('1'); for (const h of ['2', '3', '4', '5']) assert.equal(lire(h), a); assert.equal(JSON.parse(a)[0].length, 4);
});

test('un passage coupé par sa source le dit, et aucune fin ne vient d\'une autre copie', async () => {
  const e = R.editions.baghawi, faits = json('assets/livres/imports.json');
  assert.deepEqual(e.cp, ['4:43', '17:4', '18:10', '33:9']); assert.equal(e.q.coupes, e.cp.length);
  for (const [id, i] of Object.entries(faits)) assert.equal(i.controle.completes?.length || 0, 0, id);
  const x = JSON.parse(gunzipSync(readFileSync(chemin('assets/livres/baghawi/index.json.gz')))), marques = [];
  x.blocs.ar.forEach((h, k) => { for (const s of JSON.parse(gunzipSync(readFileSync(chemin(`assets/livres/baghawi/ar/${String(k).padStart(3, '0')}.json.gz`))))) if (s.at(-1)?.c) marques.push(s[0]); });
  assert.deepEqual(marques, e.cp);
});
