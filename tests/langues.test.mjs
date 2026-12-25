// node --test   Les langues : fichiers complets et à jour, glossaire, listes identiques partout, et rien d'annoncé prêt sans relecture humaine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, readdirSync } from 'node:fs';
import { construire, connus } from '../outils/langues/construire.mjs';
import { N, LANGUES as CODES } from '../api/_langues.js';

const chemin = f => new URL('../' + f, import.meta.url), lire = f => readFileSync(chemin(f), 'utf8'), json = f => JSON.parse(lire(f)), plat = o => Object.values(o).flatMap(v => (v && typeof v === 'object' ? plat(v) : [v]));
const EN_LIGNE = ['fr', 'en', 'ar', 'es', 'pt'], fichiers = CODES.filter(c => existsSync(chemin(`langues/${c}.json`)));

test('19 langues et 20 choix de lecture, sans bambara ni soninké, dans l\'ordre demandé', () => {
  assert.deepEqual(CODES, ['fr', 'en', 'ar', 'es', 'pt', 'id', 'ur', 'bn', 'ms', 'ha', 'hi', 'tr', 'fa', 'sw', 'zh-Hans', 'zh-Hant', 'ru', 'de', 'nl', 'it']);
  assert.equal(new Set(CODES.map(c => c.split('-')[0])).size, 19); assert.deepEqual(CODES.filter(N.rtl), ['ar', 'ur', 'fa']);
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
test('une langue n\'est publiée qu\'après une relecture humaine notée, ou une décision écrite du propriétaire', () => {
  const relues = new Set(json('docs/langues/relectures.json').relectures.filter(r => r.langue && r.date && r.relecteur).map(r => r.langue));
  const decidees = new Set(json('docs/langues/relectures.json').decisions.filter(d => d.date && d.par).flatMap(d => d.langues));
  for (const c of CODES) if (N.publiee(c)) assert.ok(EN_LIGNE.includes(c) || relues.has(c) || decidees.has(c), c + ' : aucune relecture ni décision notée dans docs/langues/relectures.json');
  for (const c of ['bm', 'snk']) assert.ok(!N.connue(c) && !N.publiee(c) && !existsSync(chemin(`langues/${c}.json`)), c + ' : retirée');
  assert.deepEqual(N.offertes(false), CODES.filter(N.publiee)); assert.deepEqual(N.offertes(true), CODES);
  assert.ok(!lire('index.html').includes('<meta name="nour-apercu"'), 'le repère de la version d\'essai ne doit jamais entrer dans le dépôt');
});
test('le dossier de suivi vient des fichiers, et chaque essai noté porte une date et des langues connues', async () => {
  const { DOSSIER } = await import('../outils/langues/dossier.mjs');
  for (const [f, attendu] of Object.entries(DOSSIER)) assert.equal(lire(f), attendu, f + ' : lancer node outils/langues/dossier.mjs');
  for (const e of json('docs/langues/essais.json').essais) assert.ok(/^20\d\d-\d\d-\d\d$/.test(e.date) && e.quoi && e.langues.length && e.langues.every(c => CODES.includes(c)), e.cle);
});
test('le glossaire donne chaque terme religieux dans tous les choix, sans confondre recommandé et obligatoire', () => {
  const g = json('langues/glossaire.json');
  for (const [k, t] of Object.entries(g)) for (const c of CODES) assert.ok((t[c] || '').trim(), `${k} ${c}`);
  for (const c of CODES) { const l = ['obligatoire', 'recommande', 'permis', 'deconseille', 'interdit'].map(k => g[k][c]); assert.equal(new Set(l).size, 5, c); }
});
test('la base admet toutes les langues du registre, et deux langues retirées pour les anciens comptes', () => {
  const listes = [...lire('supabase/005_langues.sql').matchAll(/check \((?:lang|langue) in \(([^)]*)\)\)/g)].map(m => m[1].replace(/'/g, '').split(',')); assert.equal(listes.length, 2);
  for (const l of listes) assert.deepEqual(l.filter(c => !['bm', 'snk'].includes(c)), CODES);
});
test('les noms propres du catalogue sont ceux des sources ; les nombres annoncés sont comptés', () => {
  const commun = json('contenus/commun.json'), tous = connus(commun), { nombres } = N.FICHIERS;
  for (const f of readdirSync(chemin('contenus')).filter(f => /\.json$/.test(f) && f !== 'commun.json')) for (const n of Object.keys(json('contenus/' + f).noms || {})) assert.ok(tous.has(n), f + ' ' + n);
  assert.equal(nombres.sources, 82); assert.equal(nombres.hadiths, 35); assert.equal(nombres.tafsirs, 6); assert.equal(CODES.length, 20);
  for (const c of fichiers) { const t = json(`langues/${c}.json`); for (const k of ['status', 'mTitle']) if (t[k]) assert.ok(t[k].includes('{n}'), `${c} ${k}`); if (t.compte?.intro) assert.ok(t.compte.intro.includes('{n}'), c); if (t.caps) assert.ok(t.caps[0][1].includes('{n}') && !/[\d٠-٩۰-۹০-৯]/.test(t.caps[0][1]), `${c} caps`); }
});
test('dates, durées et ponctuation s\'écrivent dans la langue', () => {
  const j = new Date(2026, 11, 23);
  assert.equal(N.date('ha', j), '23 ga Disamba, 2026'); assert.equal(N.date('ur', j), '23 دسمبر، 2026'); assert.equal(N.date('fa', j), '۲۳ دسامبر ۲۰۲۶');
  assert.equal(N.duree('fa', 539), '۸ ساعت و ۵۹ دقیقه'); assert.equal(N.duree('tr', 45), '45 dk'); assert.equal(N.duree('fr', 539), '8h 59min');
  for (const c of CODES) { const d = N.LANGUES[c].duree; if (d) { const [a, b] = d.split('|'); assert.ok(/\{h\}.*\{m\}/.test(a) && /\{m\}/.test(b) && !b.includes('{h}'), c); } }
  assert.deepEqual(['fr', 'ur', 'zh-Hans', 'de'].map(N.deuxPoints), ['\u00a0: ', ': ', '：', ': ']);
  const fuseau = process.env.TZ; process.env.TZ = 'Africa/Nairobi'; try { assert.equal(N.date('nl', new Date(2026, 11, 24, 0, 30)), '24 december 2026'); } finally { if (fuseau === undefined) delete process.env.TZ; else process.env.TZ = fuseau; }   // la date du lecteur, pas celle de Londres
});
test('le compteur s\'accorde avec son nombre, avec les chiffres de la langue', () => {
  for (const c of fichiers) { const { exc } = json(`langues/${c}.json`); if (exc) for (const x of Object.values(exc)) assert.ok(x.includes('{n}'), c); }
  const dit = (c, n) => N.pluriel(c, json(`langues/${c}.json`).exc, n);
  assert.deepEqual([dit('fr', 1), dit('fr', 2), dit('en', 1), dit('en', 2), dit('es', 1), dit('pt', 2)], ['1 échange', '2 échanges', '1 exchange', '2 exchanges', '1 intercambio', '2 trocas']);
  const mots = (c, n, affiche) => N.pluriel(c, json(`langues/${c}.json`).tok, n, affiche);
  assert.deepEqual([mots('fr', 1300), mots('ru', 1300), mots('ru', 1301), mots('ru', 1302), mots('ru', 400, '900+400'), mots('fa', 1300)], ['1\u202f300 tokens', '1\u00a0300 токенов', '1\u00a0301 токен', '1\u00a0302 токена', '900+400 токенов', '۱٬۳۰۰ توکن']);
  assert.match(dit('fa', 3), /۳/); assert.match(dit('bn', 3), /৩/); for (const c of fichiers) if (json(`langues/${c}.json`).exc) assert.ok(!/[{}]/.test(dit(c, 5)), c);
});
test('un bouton sans mot visible porte un nom, dans chaque langue ; la fenêtre et les messages se présentent aussi', () => {
  const page = lire('index.html'), html = page.slice(page.indexOf('<body'), page.indexOf('<!-- Registre des langues'));
  for (const [tout, attributs, dedans] of html.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)) {
    const mots = dedans.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, '').replace(/[^\p{L}]/gu, ''); assert.ok(mots || / id="t\w+"/.test(attributs) || /aria-label="[^"]+"/.test(attributs) || /<span id="t\w+"/.test(dedans), tout.slice(0, 120));
  }
  for (const k of ['ouvrirMenu', 'effacer', 'envoyer']) { assert.ok(new RegExp(`'aria-label', ?L\\.${k}\\)`).test(page), k); for (const c of fichiers) if (N.LANGUES[c].etat !== 'ebauche') assert.ok(json(`langues/${c}.json`)[k], c + ' ' + k); }
  assert.match(html, /<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">/); assert.match(html, /<div class="toast" id="toast" role="status">/);
});
test('les numéros mis par la feuille de style suivent les chiffres de la langue', () => {
  for (const c of CODES) if (N.LANGUES[c].chiffres) for (const f of ['hajj.css', 'export.css']) assert.match(lire(f), new RegExp(`:lang\\(${c}\\)[^{]*\\{[^}]*${{ fa: 'persian', bn: 'bengali' }[c]}`), f + ' ' + c);
  // Dans le PDF, ce qui dépasse du bord est coupé : la marge d'une liste numérotée doit loger deux chiffres (« 10. »)
  assert.ok(Number(lire('export.css').match(/^ol\{padding-inline-start:([\d.]+)em\}/m)?.[1]) >= 2.2, 'numéros coupés à partir de 10');
});
test('les 114 sourates portent un nom et un sens dans chaque langue, dans son écriture', () => {
  const ECRITURE = { ur: 'Arabic', fa: 'Arabic', bn: 'Bengali', hi: 'Devanagari', ru: 'Cyrillic', 'zh-Hans': 'Han', 'zh-Hant': 'Han' };
  for (const f of readdirSync(chemin('contenus/sourates'))) {
    const c = f.slice(0, -5), l = json('contenus/sourates/' + f); assert.equal(l.length, 114, c); assert.equal(new Set(l.map(x => x[0])).size, 114, c);
    for (const [nom, sens] of l) { assert.ok(new RegExp(`^[\\p{Script=${ECRITURE[c] || 'Latin'}}\\p{M}\\s()'\u200c-]+$`, 'u').test(nom), `${c} : ${nom}`); assert.ok(sens && sens === sens.trim() && !/[<>"]/.test(sens), `${c} : ${nom}`); }
  }
});
test('chaque texte a sa place dans le classeur des relecteurs', () => {
  const places = lire('outils/langues/classeurs.py').match(/^ECRANS = \[([\s\S]*?)\]\n/m)[1].split(/[\s',()]+/); assert.deepEqual(Object.keys(json('langues/fr.json')).filter(k => !places.includes(k)), []);
});
test('le serveur reçoit les fichiers dont il a besoin', () => {
  const { functions } = json('vercel.json');
  for (const [f, o] of Object.entries(functions)) { assert.ok(o.includeFiles.length <= 256, f); const l = new Set(globSync(o.includeFiles, { cwd: new URL('..', import.meta.url).pathname })); for (const c of fichiers) assert.ok(l.has(`langues/${c}.json`), f + ' ' + c); assert.ok(l.has('langues/glossaire.json')); }
  const pdf = new Set(globSync(functions['api/pdf.js'].includeFiles, { cwd: new URL('..', import.meta.url).pathname }));
  for (const [, u] of lire('export.css').matchAll(/url\(([^)]+)\)/g)) assert.ok(pdf.has(u), u);
});
