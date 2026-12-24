// node --test   Les langues : fichiers complets et à jour, glossaire, listes identiques partout, et rien d'annoncé prêt sans relecture humaine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, readdirSync } from 'node:fs';
import { construire, connus } from '../outils/langues/construire.mjs';
import { N, LANGUES as CODES } from '../api/_langues.js';

const chemin = f => new URL('../' + f, import.meta.url), lire = f => readFileSync(chemin(f), 'utf8'), json = f => JSON.parse(lire(f)), plat = o => Object.values(o).flatMap(v => (v && typeof v === 'object' ? plat(v) : [v]));
const EN_LIGNE = ['fr', 'en', 'ar', 'es', 'pt'], fichiers = CODES.filter(c => existsSync(chemin(`langues/${c}.json`)));

test('21 langues et 22 choix de lecture, dans l\'ordre demandé', () => {
  assert.deepEqual(CODES, ['fr', 'en', 'ar', 'es', 'pt', 'id', 'ur', 'bn', 'ms', 'ha', 'hi', 'tr', 'fa', 'sw', 'bm', 'snk', 'zh-Hans', 'zh-Hant', 'ru', 'de', 'nl', 'it']);
  assert.equal(new Set(CODES.map(c => c.split('-')[0])).size, 21); assert.deepEqual(CODES.filter(N.rtl), ['ar', 'ur', 'fa']);
  for (const c of CODES) { const { secours, etat, coran } = N.LANGUES[c]; assert.ok(['publiee', 'relecture', 'ebauche'].includes(etat), c); assert.ok(secours.every(x => CODES.includes(x) && x !== c), c); assert.ok(!coran || existsSync(chemin(`assets/coran/${coran}/01.json`)), c); }
});
test('les fichiers de langue sont complets, et la page contient leur dernière version', () => {
  const { erreurs, sorties } = construire(); assert.deepEqual(erreurs, []);
  for (const [f, t] of Object.entries(sorties)) assert.ok(lire(f) === t, f + ' : lance node outils/langues/construire.mjs');
});
test('aucun texte français, aucune balise et aucun pictogramme oubliés dans les textes de l\'interface', () => {
  const fr = json('langues/fr.json'), a = plat(fr);
  for (const c of fichiers) {
    const t = json(`langues/${c}.json`), b = plat(t);
    for (const [k, v] of Object.entries(t)) if (k !== 'desc') for (const x of plat({ v })) { assert.ok(!/[<>"]/.test(x), `${c} ${k} : ${x}`); assert.ok(!/\p{Extended_Pictographic}/u.test(x), `${c} ${k} : ${x}`); assert.equal(x, x.trim(), `${c} ${k}`); }
    // Une liste de noms propres (« Hanafi · Maliki… ») peut être la même dans deux langues ; une phrase entière, jamais
    if (c !== 'fr') assert.deepEqual(b.filter(x => x.split(' ').length > 3 && !x.includes(' · ') && a.includes(x)), [], c);
    assert.deepEqual(Object.keys(t.langues || {}).filter(x => !CODES.includes(x)), [], c);
  }
});
test('une langue n\'est publiée qu\'après une relecture humaine notée', () => {
  const relues = new Set(json('docs/langues/relectures.json').relectures.filter(r => r.langue && r.date && r.relecteur).map(r => r.langue));
  for (const c of CODES) if (N.publiee(c)) assert.ok(EN_LIGNE.includes(c) || relues.has(c), c + ' : aucune relecture notée dans docs/langues/relectures.json');
  assert.deepEqual(N.offertes(false), CODES.filter(N.publiee)); assert.deepEqual(N.offertes(true), CODES);
  assert.ok(!lire('index.html').includes('<meta name="nour-apercu"'), 'le repère de la version d\'essai ne doit jamais entrer dans le dépôt');
});
test('le dossier de suivi vient des fichiers, et chaque essai noté porte une date et des langues connues', async () => {
  const { DOSSIER } = await import('../outils/langues/dossier.mjs');
  for (const [f, attendu] of Object.entries(DOSSIER)) assert.equal(lire(f), attendu, f + ' : lancer node outils/langues/dossier.mjs');
  for (const e of json('docs/langues/essais.json').essais) assert.ok(/^20\d\d-\d\d-\d\d$/.test(e.date) && e.quoi && e.langues.length && e.langues.every(c => CODES.includes(c)), e.cle);
});
test('le glossaire donne chaque terme religieux dans les 22 choix, sans confondre recommandé et obligatoire', () => {
  const g = json('langues/glossaire.json');
  for (const [k, t] of Object.entries(g)) for (const c of CODES) assert.ok((t[c] || '').trim(), `${k} ${c}`);
  for (const c of CODES) { const l = ['obligatoire', 'recommande', 'permis', 'deconseille', 'interdit'].map(k => g[k][c]); assert.equal(new Set(l).size, 5, c); }
});
test('la base admet exactement les langues du registre', () => {
  const listes = [...lire('supabase/005_langues.sql').matchAll(/check \((?:lang|langue) in \(([^)]*)\)\)/g)].map(m => m[1].replace(/'/g, '').split(',')); assert.equal(listes.length, 2);
  for (const l of listes) assert.deepEqual(l, CODES);
});
test('les noms propres du catalogue sont ceux des sources ; les nombres annoncés sont comptés', () => {
  const commun = json('contenus/commun.json'), tous = connus(commun), { nombres } = N.FICHIERS;
  for (const f of readdirSync(chemin('contenus')).filter(f => /\.json$/.test(f) && f !== 'commun.json')) for (const n of Object.keys(json('contenus/' + f).noms || {})) assert.ok(tous.has(n), f + ' ' + n);
  assert.equal(nombres.sources, 82); assert.equal(nombres.hadiths, 35); assert.equal(nombres.tafsirs, 6); assert.equal(CODES.length, 22);
  for (const c of fichiers) { const t = json(`langues/${c}.json`); for (const k of ['status', 'mTitle']) if (t[k]) assert.ok(t[k].includes('{n}'), `${c} ${k}`); if (t.compte?.intro) assert.ok(t.compte.intro.includes('{n}'), c); if (t.caps) assert.ok(t.caps[0][1].includes('{n}') && !/[\d٠-٩۰-۹০-৯]/.test(t.caps[0][1]), `${c} caps`); }
});
test('dates, durées et ponctuation s\'écrivent dans la langue', () => {
  const j = new Date(2026, 11, 23);
  assert.equal(N.date('ha', j), '23 ga Disamba, 2026'); assert.equal(N.date('ur', j), '23 دسمبر، 2026'); assert.equal(N.date('fa', j), '۲۳ دسامبر ۲۰۲۶');
  assert.equal(N.duree('fa', 539), '۸ ساعت و ۵۹ دقیقه'); assert.equal(N.duree('tr', 45), '45 dk'); assert.equal(N.duree('fr', 539), '8h 59min');
  for (const c of CODES) { const d = N.LANGUES[c].duree; if (d) { const [a, b] = d.split('|'); assert.ok(/\{h\}.*\{m\}/.test(a) && /\{m\}/.test(b) && !b.includes('{h}'), c); } }
  assert.deepEqual(['fr', 'ur', 'zh-Hans', 'de'].map(N.deuxPoints), ['\u00a0: ', ': ', '：', ': ']);
});
test('les 114 sourates portent un nom et un sens dans chaque langue, dans son écriture', () => {
  const ECRITURE = { ur: 'Arabic', fa: 'Arabic', bn: 'Bengali', hi: 'Devanagari', ru: 'Cyrillic', 'zh-Hans': 'Han', 'zh-Hant': 'Han' };
  for (const f of readdirSync(chemin('contenus/sourates'))) {
    const c = f.slice(0, -5), l = json('contenus/sourates/' + f); assert.equal(l.length, 114, c); assert.equal(new Set(l.map(x => x[0])).size, 114, c);
    for (const [nom, sens] of l) { assert.ok(new RegExp(`^[\\p{Script=${ECRITURE[c] || 'Latin'}}\\p{M}\\s()'\u200c-]+$`, 'u').test(nom), `${c} : ${nom}`); assert.ok(sens && sens === sens.trim() && !/[<>"]/.test(sens), `${c} : ${nom}`); }
  }
});
test('le serveur reçoit les fichiers dont il a besoin', () => {
  const { functions } = json('vercel.json');
  for (const [f, o] of Object.entries(functions)) { assert.ok(o.includeFiles.length <= 256, f); const l = new Set(globSync(o.includeFiles, { cwd: new URL('..', import.meta.url).pathname })); for (const c of fichiers) assert.ok(l.has(`langues/${c}.json`), f + ' ' + c); assert.ok(l.has('langues/glossaire.json')); }
  const pdf = new Set(globSync(functions['api/pdf.js'].includeFiles, { cwd: new URL('..', import.meta.url).pathname }));
  for (const [, u] of lire('export.css').matchAll(/url\(([^)]+)\)/g)) assert.ok(pdf.has(u), u);
});
