// Ce que le site distribue : les fichiers bruts prennent les mêmes précautions que l'écran, et une mise à jour ne peut pas remettre une erreur corrigée
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
const R = new URL('../', import.meta.url).pathname, lire = f => readFileSync(R + f, 'utf8'), gz = f => JSON.parse(gunzipSync(readFileSync(f)));
const recueils = ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah'], FAUX = /Abdul Hamid|Ahmad Muhammad Shakir|Abu Ghuddah|Abd al-Baqi|Bashar Awad/;
const segments = b => readdirSync(`${R}assets/livres/${b}/ar`).sort().flatMap(f => gz(`${R}assets/livres/${b}/ar/${f}`)).filter(s => s[1] === 'h');
const outil = (dossier, ...a) => spawnSync('node', [join(dossier, 'outils/bibliotheque/publier-degres.mjs'), ...a], { encoding: 'utf8' });

test('les fichiers publics ne portent que des degrés affichables, avec leur prudence', async () => {
  const { jugements } = await import('../attributions-hadith.js'); let n = 0, p = 0;
  for (const b of recueils) { const brut = gz(`${R}outils/bibliotheque/sources/degres-${b}.json.gz`);
    for (const s of segments(b)) { const o = brut[s[0]]; if (!o) { assert.ok(!s[5]?.length, `${b}:${s[0]}`); continue; }
      const j = jugements(`${b}:${s[0]}`, o); assert.deepEqual(s[5], j.avis.map(a => [a.nom, a.degre, ...(a.probable || a.reserve ? [[a.probable && 'probable', a.reserve && 'reserve'].filter(Boolean).join(' ')] : [])]), `${b}:${s[0]}`);
      const vu = jugements(`${b}:${s[0]}`, s[5], s[6]); for (const k of ['avis', 'ecartes', 'contraire', 'divergence', 'reserve']) assert.deepEqual(vu[k], j[k], `${b}:${s[0]} ${k}`); n += s[5].length; p += j.avis.filter(a => a.probable).length; } }
  assert.ok(n > 37000 && n < 38000, String(n)); assert.ok(p > 14000 && p < 15000, String(p));
});
test('aucun des cinq faux noms ne reste sur un degré distribué, ni dans la bibliothèque ni dans le recueil de l’IA', () => {
  for (const b of recueils) for (const s of segments(b)) for (const g of s[5] || []) assert.ok(!FAUX.test(g[0]), `${b}:${s[0]}`);
  const l = gz(`${R}assets/imam/hadiths.json.gz`); assert.equal(l.length, 5798); for (const h of l) { for (const g of h.g) assert.ok(!FAUX.test(g[0]), h.i); if (!/^(bukhari|muslim):/.test(h.i) && !h.g.some(g => g[0] === 'Al-Albani')) assert.equal(h.m, 1, h.i); }
});
test('les originaux du fournisseur sont gardés entiers, hors du site', () => {
  let n = 0; for (const b of recueils) for (const l of Object.values(gz(`${R}outils/bibliotheque/sources/degres-${b}.json.gz`))) n += l.length; assert.equal(n, 65482);
  const publies = lire('outils/deployer.py').match(/FICHIERS = \[([\s\S]*?)\]/)[1]; assert.ok(!publies.includes("'outils")); assert.match(lire('outils/bibliotheque/sources/LISEZMOI.md'), /erreurs/i);
});
test('chaque bloc garde une empreinte juste', () => { for (const b of recueils) { const ix = gz(`${R}assets/livres/${b}/index.json.gz`); ix.blocs.ar.forEach((v, i) => assert.equal(createHash('sha256').update(gunzipSync(readFileSync(`${R}assets/livres/${b}/ar/${String(i).padStart(3, '0')}.json.gz`))).digest('hex').slice(0, 12), v, `${b} ${i}`)); } });
test('un numéro porté par deux récits ne prête pas à l’un le degré probable de l’autre', async () => {
  const { jugements } = await import('../attributions-hadith.js'); for (const k of ['ibnmajah:2528', 'ibnmajah:2528~2', 'ibnmajah:2464', 'tirmidhi:107', 'nasai:19']) assert.ok(!jugements(k, [['Zubair Ali Zai', 'Sahih - Agreed Upon']]).avis.length, k);
});
test('le contrôle passe sur les fichiers du dépôt, et la publication l’exige', () => { const r = outil(R, '--verifier'); assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(lire('outils/deployer.py'), /publier-degres\.mjs/); });

const copie = () => { const d = mkdtempSync(join(tmpdir(), 'nour-')); for (const f of ['attributions-hadith.js', 'attributions-donnees.js', 'package.json', 'outils/bibliotheque', 'assets/imam/hadiths.json.gz', 'assets/livres/reserves.json', 'assets/livres/imports.json', 'assets/livres/registre.json', 'assets/livres/ibnmajah/ar', 'assets/livres/ibnmajah/index.json.gz']) { mkdirSync(join(d, f, '..'), { recursive: true }); cpSync(R + f, join(d, f), { recursive: true }); } return d; };
const ecrire = (f, o) => writeFileSync(f, gzipSync(JSON.stringify(o)));
test('mise à jour piégée : chaque ancienne erreur remise dans un fichier public est vue', () => {
  const d = copie(), bloc = join(d, 'assets/livres/ibnmajah/ar/000.json.gz'), bon = readFileSync(bloc); try {
    assert.equal(outil(d, '--verifier', 'ibnmajah').status, 0);
    const pieges = { 'faux nom': s => s[5].push(['Muhammad Fouad Abd al-Baqi', 'Sahih']), 'degré changé': s => { s[5][0][1] = 'Daif'; }, 'savant inventé': s => s[5].push(['Savant Inventé', 'Sahih']), 'prudence effacée': s => { s[5] = s[5].map(g => g.slice(0, 2)); }, 'texte déplacé': (s, l) => { [s[3], l[3]] = [l[3], s[3]]; } };
    for (const [nom, f] of Object.entries(pieges)) { writeFileSync(bloc, bon); const l = gz(bloc), avec = l.filter(s => s[5]?.some(g => g[2])); f(avec[0], avec[1]); ecrire(bloc, l); const r = outil(d, '--verifier', 'ibnmajah'); assert.equal(r.status, 1, nom); assert.match(r.stdout, new RegExp(`ibnmajah:${avec[0][0]}\\b|bloc 0`), nom); }
  } finally { rmSync(d, { recursive: true }); }
});
test('un fichier fournisseur changé n’écrase rien : la publication s’arrête et montre les différences', () => {
  const d = copie(), src = join(d, 'outils/bibliotheque/sources/degres-ibnmajah.json.gz'), bloc = join(d, 'assets/livres/ibnmajah/ar/000.json.gz'), avant = readFileSync(bloc); try {
    const o = gz(src); o['1'][0][1] = 'Daif'; o['2'].push(['Consensus', 'Sahih']); delete o['3']; ecrire(src, o);
    const r = outil(d, 'ibnmajah'); assert.equal(r.status, 1); for (const x of ['ibnmajah:1 ', 'ibnmajah:2 ', 'ibnmajah:3 ']) assert.ok(r.stdout.includes(x), r.stdout.slice(0, 500)); assert.deepEqual(readFileSync(bloc), avant);
  } finally { rmSync(d, { recursive: true }); }
});
test('après un import, les degrés reviennent d’eux-mêmes, identiques ; un texte changé arrête tout', () => {
  const d = copie(), dos = join(d, 'assets/livres/ibnmajah/ar'), avant = readdirSync(dos).map(f => gunzipSync(readFileSync(join(dos, f))).toString()), nu = change => { const ix = gz(join(d, 'assets/livres/ibnmajah/index.json.gz')); readdirSync(dos).sort().forEach((f, i) => { const l = gz(join(dos, f)).map(s => (s[1] === 'h' ? s.slice(0, 5) : s)); if (!i) change?.(l); ecrire(join(dos, f), l); ix.blocs.ar[i] = createHash('sha256').update(JSON.stringify(l)).digest('hex').slice(0, 12); }); ecrire(join(d, 'assets/livres/ibnmajah/index.json.gz'), ix); };
  try { nu(); assert.equal(outil(d, '--remplir', 'ibnmajah').status, 0); assert.deepEqual(readdirSync(dos).map(f => gunzipSync(readFileSync(join(dos, f))).toString()), avant);
    nu(l => { const h = l.find(s => s[1] === 'h'); h[3] = 'نص آخر'; }); const r = outil(d, '--remplir', 'ibnmajah'); assert.equal(r.status, 1); assert.match(r.stdout, /texte ou chaîne changés/); } finally { rmSync(d, { recursive: true }); }
});
test('retirer une protection de la table ne passe pas inaperçu', () => {
  const d = copie(), t = join(d, 'attributions-donnees.js'); try { const s = readFileSync(t, 'utf8'); writeFileSync(t, s.replace(/export const RESERVES = \{.*\};/, 'export const RESERVES = {};')); const r = outil(d, '--verifier', 'ibnmajah'); assert.equal(r.status, 1); assert.match(r.stdout, /ibnmajah:790\b/); } finally { rmSync(d, { recursive: true }); }
});
