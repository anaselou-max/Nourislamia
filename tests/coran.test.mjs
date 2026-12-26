// node --test   Le texte livré est relu en entier : rien ne manque, rien n'a changé, et il est identique à une seconde édition.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { lettres, signes } from '../outils/coran/normaliser.mjs';
import { sourate } from '../api/_tafsirs.js';
import { N, LANGUES } from '../api/_langues.js';

const lire = f => readFileSync(new URL('../' + f, import.meta.url)), json = f => JSON.parse(lire(f)), sha = o => createHash('sha256').update(o).digest('hex');
const index = json('assets/coran/index.json'), bloc = (dossier, i) => `assets/coran/${dossier}/${String(i + 1).padStart(2, '0')}.json`;
const pages = Array.from({ length: 31 }, (_, i) => json(bloc('texte', i))).flat();
const nombre = s => +s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660);

// Relit les lignes comme le lecteur : « #2 » ouvre une sourate, « * » est la basmala, un nombre ferme un verset
const versets = [], ouvertures = [], premiers = []; let s = 0, mots = [], basmalas = 0;
pages.forEach((lignes, p) => {
  premiers.push(versets.length); assert.equal(mots.length, 0, `la page ${p + 1} commence au milieu d'un verset`);
  for (const l of lignes) {
    if (l[0] === '#') { assert.equal(+l.slice(1), ++s); ouvertures.push({ page: p + 1, verset: versets.length }); continue; }
    if (l === '*') { basmalas++; continue; }
    for (const m of l.split(' ')) { if (/^[٠-٩]+$/.test(m)) { versets.push({ s, a: nombre(m), page: p + 1, texte: mots.join(' ') }); mots = []; } else mots.push(m); }
  }
});

test('114 sourates, 6236 versets, 604 pages de 15 lignes', () => {
  assert.equal(pages.length, 604); assert.equal(s, 114); assert.equal(versets.length, 6236); assert.equal(basmalas, 112);
  pages.forEach((l, p) => assert.equal(l.length, p < 2 ? 8 : 15, 'page ' + (p + 1)));
  let i = 0; for (let n = 1; n <= 114; n++) for (let a = 1; a <= sourate(n).versets; a++) { const v = versets[i++]; assert.ok(v.s === n && v.a === a && v.texte, `${n}:${a}`); }
  assert.equal(pages.flat().join('').split('\u06e9').length - 1, 15, 'prosternations');
});
test('chaque sourate est identique, lettre par lettre et signe par signe, à une seconde édition', () => {
  const temoin = json('tests/coran-temoin.json'), empreinte = l => sha(l.join('|')).slice(0, 24);
  for (let n = 1; n <= 114; n++) {
    const l = versets.filter(v => v.s === n);
    assert.equal(empreinte(l.map(v => lettres(v.texte, true))), temoin.lettres[n - 1], 'lettres, sourate ' + n);
    // 17:7 : la police du Complexe dessine elle-même le petit waw que l'autre édition écrit
    assert.equal(empreinte(l.map(v => (n === 17 && v.a === 7 ? [...signes(v.texte, true), '\u06e5'].sort().join('') : signes(v.texte, true)))), temoin.signes[n - 1], 'signes, sourate ' + n);
  }
});
test('les pages et les parties commencent comme dans le mushaf de Médine', () => {
  assert.deepEqual(index.premiers, premiers);
  assert.deepEqual(index.sourates.map(x => x.p), ouvertures.map(x => x.page));
  assert.deepEqual([2, 3, 9, 18, 19, 36, 55, 56, 67, 78, 93, 112].map(n => ouvertures[n - 1].page), [2, 50, 187, 293, 305, 440, 531, 534, 562, 582, 596, 604]);
  // 11e partie : les données du Complexe la font commencer à 9:94, en haut de la page 202 ; d'autres éditions un verset plus tôt. L'en-tête des pages est le même.
  assert.deepEqual(index.juz.map(v => versets[v].page), Array.from({ length: 30 }, (_, j) => (j ? { 6: 121 }[j] || j * 20 + 2 : 1)));
});
test('les fichiers livrés portent les empreintes que le lecteur contrôle', () => {
  assert.equal(sha(lire('assets/coran/UthmanicHafs-v-3.0.ttf')), '5c47602425fb4190327ab9e1a2e8ed2f53dceaf595d8ccc29ac32b8b209ad398');
  for (const [dossier, l] of Object.entries(index.empreintes)) { assert.equal(l.length, 31); l.forEach((h, i) => assert.equal(sha(lire(bloc(dossier, i))), h, bloc(dossier, i))); }
});
test('chaque traduction suit les pages : un texte par verset, avec son auteur et sa version', () => {
  // une édition par langue du registre, sauf celles dont aucune n'est publiée et autorisée ; et l'édition en n'ko, pour qui lit cette écriture
  const langues = Object.keys(index.traductions); assert.deepEqual([...langues].sort(), [...new Set(LANGUES.map(c => N.LANGUES[c].coran).filter(Boolean)), 'nqo'].sort());
  assert.deepEqual(LANGUES.filter(c => !N.LANGUES[c].coran), ['ms', 'zh-Hant', 'ru', 'it']); assert.deepEqual([...langues].sort(), Object.keys(index.empreintes).filter(x => x !== 'texte').sort());
  for (const g of langues) {
    const l = Array.from({ length: 31 }, (_, i) => json(bloc(g, i))).flat(); assert.equal(l.length, 604);
    l.forEach((p, i) => { assert.equal(p.length, (premiers[i + 1] ?? 6236) - premiers[i], `${g}, page ${i + 1}`); for (const v of p) assert.ok((Array.isArray(v) ? v[0] : v).trim(), `${g}, page ${i + 1}`); });
    const { nom, cle, version } = index.traductions[g]; assert.ok(nom && /^[a-z_]+$/.test(cle) && /^\d+(\.\d+)+$/.test(version), g);
  }
});
test('le lecteur ne demande aucun texte qui n\'existe pas', () => {
  const source = lire('coran.js').toString(), fr = json('langues/fr.json'), textes = { ...fr, ...fr.coran };
  for (const [, c] of source.matchAll(/\b(?:L\.coran|t)\.(\w+)/g)) if (!['nom', 'split', 'replace'].includes(c)) assert.ok(c in textes, 'coran.' + c);
});
test('un verset présenté dans une fiche ou un thème porte sa référence, donc son édition', () => {
  // Orthographes coranique et courante ramenées aux seules consonnes : ni voyelles, ni lettres faibles
  const os = x => x.replace(/[^\u0621-\u064A]/g, '').replace(/[ءآأؤإئاىويـ]/g, '').replace(/ة/g, 'ه');
  const tout = versets.map(v => os(v.texte)).join('|'), { fiches, sujets } = json('contenus/commun.json'), oublis = [];
  for (const [nom, f] of [...Object.entries(fiches), ...Object.entries(sujets)]) {
    if (!f.ar) continue;      // une fiche sans texte arabe cité
    const cite = tout.includes(os(f.ar)); if (cite && !f.v && !f.chaine) oublis.push(nom);
    if (f.v && !f.chaine) { const [s, a] = f.v.split(/[:-]/).map(Number); assert.ok(os(versets.find(v => v.s === s && v.a === a).texte).includes(os(f.ar)), nom + ' : ' + f.v); }
  }
  assert.deepEqual(oublis, []);
});
test('un verset cité ailleurs vient du mushaf et d\'une édition nommée ; sans édition dans la langue, on dit laquelle est montrée', async () => {
  globalThis.document ||= { fonts: { add() {} }, querySelectorAll: () => [], head: { append() {} } }; globalThis.FontFace ||= class { async load() { return this; } };
  const vrai = globalThis.fetch; globalThis.fetch = async u => { const f = decodeURIComponent(new URL(u).pathname).split('/Nourislamia/').pop().replace(/^.*?(assets|contenus|langues)\//, '$1/'); return new Response(lire(f)); };
  try {
    const { passage, citation } = await import('../coran.js'), L = json('langues/fr.json'), v = (s, a) => versets.find(x => x.s === s && x.a === a);
    const cite = async (ref, langue) => { const p = await passage(ref, langue); return { p, t: citation(p, { langue, L }) }; };
    for (const [ref, s, a, langue] of [['1:1', 1, 1, 'en'], ['2:1', 2, 1, 'en'], ['2:255', 2, 255, 'ur'], ['114:6', 114, 6, 'zh-Hans']]) {
      const { p, t } = await cite(ref, langue); assert.equal(p.versets[0].arabe, v(s, a).texte, ref); assert.equal(p.page, v(s, a).page, ref);
      assert.equal(p.edition, langue); assert.ok(t.startsWith(`> ﴿${v(s, a).texte} `)); assert.ok(t.includes(`QuranEnc.com, version ${index.traductions[langue].version}`), ref); assert.ok(t.split('\n').every(l => l[0] === '>'));
    }
    assert.match((await cite('1:1', 'en')).p.versets[0].sens, /^In the name of Allāh/); assert.match((await cite('2:1', 'en')).p.versets[0].sens, /^Alif, Lām, Meem/);
    const suite = await cite('94:5-6', 'fr'); assert.deepEqual(suite.p.versets.map(x => x.n), [5, 6]); assert.match(suite.t, /\(5\) .*\n> \(6\) /);
    const malais = await cite('2:255', 'ms'); assert.equal(malais.p.edition, 'id'); assert.match(malais.t, /malais.*indonésien/);
    assert.match((await cite('2:255', 'fa')).t, /۲:۲۵۵\*\*/); assert.match((await cite('94:5-6', 'bn')).t, /৯৪:৫-৬\*\*/); assert.match(malais.t, / 2:255\*\*/);   // mêmes chiffres que sur la carte à l'écran
    assert.ok(!/ [:;!?»]/.test(malais.t.split('\n').at(-1)), 'un deux-points ne passe jamais seul à la ligne');
    const arabe = await cite('2:255', 'ar'); assert.equal(arabe.t.split('\n').length, 3); assert.match(arabe.t, /سورة البقرة، 2:255/);
    for (const faux of ['2:287', '115:1', '0:1', '2:5-3', 'x']) await assert.rejects(passage(faux, 'fr'), faux);
    // Des lettres écrites sous leur forme liée dans l'édition ourdoue redeviennent des lettres ordinaires ; aucune autre ne change
    const ourdou = await cite('2:255', 'ur'); assert.ok(!/[\uFE70-\uFEFC]/.test(ourdou.t));
  } finally { globalThis.fetch = vrai; }
});
