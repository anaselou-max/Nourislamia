import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerSuiveur, minutage, motEntendu } from '../coran-voix.js';
import { placesDesMots } from '../coran-page.js';

const S = [[0, 1, 0, 480], [1, 2, 480, 1280], [2, 3, 1280, 2210], [3, 4, 2210, 5550]];
const tick = () => new Promise(r => setTimeout(r, 130));

test('mots suivis : le mot entendu est celui du minutage', () => {
  assert.equal(motEntendu(S, 0, 4), 1); assert.equal(motEntendu(S, 479, 4), 1); assert.equal(motEntendu(S, 480, 4), 2); assert.equal(motEntendu(S, 9999, 4), 4);
  assert.equal(motEntendu([[0, 1, 300, 900]], 100, 1), 0);
});

test('mots suivis : un compte de mots différent, un minutage absent ou mal formé ne montrent rien', () => {
  assert.equal(motEntendu(S, 600, 5), 0); assert.equal(motEntendu(S, 600, 3), 0);
  for (const x of [null, [], [[0, 1, 0]], [[0, 1, 'a', 2]], ['x']]) assert.equal(motEntendu(x, 600, 4), 0);
});

test('mots suivis : panne du réseau ou mauvais verset, rien ; une panne n’est pas retenue', async () => {
  assert.equal(await minutage({ s: 2, a: 1 }, async () => { throw new Error('coupé'); }), null);
  assert.equal(await minutage({ s: 2, a: 1 }, async () => ({ ok: true, json: async () => ({ audio_files: [{ verse_key: '2:2', segments: S }] }) })), null);
  assert.deepEqual(await minutage({ s: 2, a: 3 }, async () => ({ ok: true, json: async () => ({ audio_files: [{ verse_key: '2:3', segments: S }] }) })), S);
});

test('mots suivis : seulement pendant la récitation arabe, et effacé ensuite', async () => {
  const vus = [], audio = { currentTime: .6 }, f = creerSuiveur({ audio, verset: r => ({ s: 1, a: r }), combien: () => 4, montrer: (r, i) => vus.push([r, i]), chercher: async () => S });
  f.sur({ r: 1, etat: 'joue', genre: 'tr' }); await tick(); assert.deepEqual(vus, []);
  f.sur({ r: 1, etat: 'joue', genre: 'ar', basmala: true }); await tick(); assert.deepEqual(vus, []);
  f.sur({ r: 1, etat: 'joue', genre: 'ar' }); await tick(); assert.deepEqual(vus, [[1, 2]]);
  f.sur({ r: 1, etat: 'pause', genre: 'ar' }); audio.currentTime = 1.5; await tick(); assert.deepEqual(vus, [[1, 2]]);
  f.sur({ r: 1, etat: 'joue', genre: 'ar' }); await tick(); assert.deepEqual(vus.at(-1), [1, 3]);
  f.sur({ r: -1, etat: 'repos' }); assert.deepEqual(vus.at(-1), [1, 0]); const n = vus.length; await tick(); assert.equal(vus.length, n);
});

test('mots suivis : ni le numéro du verset ni un signe seul ne comptent pour un mot', () => {
  const m = { mots: [{ t: '۞', v: 5, x: 900, w: 20, y: 0, h: 50 }, { t: 'إِنَّ', v: 5, x: 870, w: 60, y: 0, h: 50 }, { t: 'ٱللَّهَ', v: 5, x: 800, w: 60, y: 0, h: 50 }, { t: '٢٦', n: 1, v: 5, x: 700, w: 40, y: 0, h: 50 }, { t: 'كَلَّا', v: 6, x: 600, w: 40, y: 0, h: 50 }] };
  assert.equal(placesDesMots(m, 5).length, 2); assert.equal(placesDesMots(m, 6).length, 1);
});

test('mode nuit : l’encre et les titres restent très lisibles sur le papier, de jour comme de nuit', () => {
  const src = readFileSync(new URL('../coran-page.js', import.meta.url), 'utf8'), lum = h => { const [r, g, b] = [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const nom of ['JOUR', 'NUIT']) { const l = src.match(new RegExp(`const ${nom} = \\{(.+)\\};`))[1], c = k => l.match(new RegExp(`${k}: '(#\\w{6})'`))[1];
    assert.ok(contraste(c('encre'), c('papier')) > 12, nom); assert.ok(contraste(c('titre'), c('papier')) > 4.5, nom); assert.ok(contraste(c('encre'), c('clair')) > 7, nom); }
});

test('livre 3D : chaque scène déclare la lumière du soir, sinon tout serait noir', () => {
  const src = readFileSync(new URL('../scene/livre.js', import.meta.url), 'utf8'), l = src.match(/const commun = \{.+/g);
  assert.equal(l.length, 2); for (const x of l) for (const u of ['lumiere', 'reflet', 'soir']) assert.match(x, new RegExp(`${u}: \\{ value`));
});
