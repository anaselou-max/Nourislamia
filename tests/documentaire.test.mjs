// Sécurité documentaire (BIBLIO 01B.2) : ce que le lecteur voit, ce que l'IA reçoit, ce que l'app promet
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as A from '../attributions-hadith.js';
import { RESERVES, CONTRAIRES } from '../attributions-donnees.js';
const lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), J = f => JSON.parse(lire(f)), LANGUES = readdirSync(new URL('../assets/livres/textes/', import.meta.url)).map(f => f.slice(0, -5));
const ALB = 'Al-Albani', ARN = 'Shuaib Al Arnaut', u = J('assets/livres/textes/fr.json'), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const bloc = (ref, l, R = {}) => A.bloc(ref, l, { u, esc, deuxPoints: ' : ', reserves: R });

test('tirmidhi 1378 : la page dit صحيح, notre base dit Daif, rien n’est donc écrit sous le nom d’al-Albani', () => { assert.equal(A.statut('tirmidhi:1378', ALB), 'D'); assert.ok(!bloc('tirmidhi:1378', [[ALB, 'Daif']]).includes(ALB)); });
test('une page qui ne porte pas le nom d’al-Albani ne donne jamais une attribution certaine', () => { for (const n of [664, 1671, 2156, 3660]) assert.notEqual(A.statut('ibnmajah:' + n, ALB), 'A', String(n)); });
test('une attribution probable le dit juste après le nom, avant le degré', () => { const h = bloc('ibnmajah:664', [[ALB, 'Daif']]); assert.ok(h.indexOf(u.avisProbable) > h.indexOf(ALB) && h.indexOf(u.avisProbable) < h.indexOf('Daif'), h); });
test('un degré à réserve n’est jamais écrit seul : la réserve le touche, et le détail se déplie', () => {
  const h = bloc('abudawud:57', [[ALB, 'Sahih']], { 'abudawud:57': 'صحيح لكن' });
  assert.match(h, new RegExp(`Sahih</bdi>, ${u.avecReserve}`)); assert.match(h, /<details/); assert.match(h, /lang="ar" dir="rtl"[^>]*>صحيح لكن/); assert.ok(h.includes(u.arabeSeul)); assert.match(h, /href="https:\/\/shamela\.ws\/book\/1726"/); assert.ok(h.includes(u.consulter.replace('{n}', "57")));
  const sans = bloc('abudawud:57', [[ALB, 'Sahih']]); assert.ok(sans.includes(u.avecReserve) && sans.includes(u.avisReserve) && sans.includes('shamela.ws/book/1726'), 'sans le fichier des réserves, la mise en garde reste');
});
test('la réserve d’al-Arna’ut est signalée comme celle d’al-Albani', () => { const [b, n] = Object.entries(RESERVES).map(([b, o]) => [b, o[ARN]?.split(' ')[0]]).find(x => x[1]); assert.equal(A.jugements(`${b}:${n}`, [[ARN, 'Sahih']]).avis[0]?.reserve, true); });
test('sans aucun avis établi, l’app dit que le degré n’est pas établi, sans laisser croire à une faiblesse', () => {
  const h = bloc('nasai:3242', [[ALB, 'Sahih']]); assert.ok(h.includes(u.nonEtabli)); assert.ok(!/Sahih|Daif|Hasan|<strong>/.test(h), h);
  for (const l of LANGUES) { const t = J(`assets/livres/textes/${l}.json`); for (const k of ['nonEtabli', 'avecReserve', 'lireReserve', 'arabeSeul', 'consulter']) assert.ok(t[k]?.length > 2, l + k); }
});
test('le lecteur emploie ce bloc', () => { const s = lire('livres.js'); assert.match(s, /bloc\(/); assert.match(s, /reserves\.json/); });
test('chaque réserve montrée en arabe est une réserve connue d’al-Albani', () => {
  const R = J('assets/livres/reserves.json'), S = new Set(Object.entries(RESERVES).flatMap(([b, o]) => o[ALB].split(' ').map(n => `${b}:${n}`))); assert.ok(Object.keys(R).length > 200);
  for (const [k, x] of Object.entries(R)) { assert.ok(S.has(k), k); assert.match(x, /^[\u0600-\u06ff\s….:"«»()؟،؛,!\d-]+$/, k); assert.ok(!x.includes('الألباني'), k); }
});
test('l’IA ne reçoit aucun hadith dont le jugement est seulement probable, à réserve, contredit ou absent', async () => {
  const { recueil } = await import('../api/_imam.js'), { l } = await recueil(); let n = 0;
  for (const h of l) { if (h.m) continue; n++; if (!/^(bukhari|muslim):/.test(h.i)) { assert.equal(A.statut(h.i, ALB), 'A', h.i); assert.ok(!A.reserve(h.i), h.i); assert.ok(h.g.some(x => x[0] === ALB), h.i); } } assert.ok(n > 5200, String(n));
});
test('un hadith au jugement probable, rangé depuis longtemps dans un prêche, le dit', async () => {
  globalThis.NOUR_LANGUES ||= (await import('../api/_langues.js')).N; const { degre } = await import('../imam-document.js'); for (const l of LANGUES) { const t = J(`assets/imam/textes/${l}.json`); assert.ok(t.probable, l); assert.ok(degre({ i: 'ibnmajah:664', g: [[ALB, 'Sahih']] }, t).includes(t.probable), l); }
});
// Parcours : prêche, minbar, PDF, fiche partagée, recherche de l'imam, copie
test('les hadiths retirés ne portent plus de jugement dans aucun document', async () => {
  const { degre, lieu } = await import('../imam-document.js'), { recueil, chercherHadiths } = await import('../api/_imam.js'), t = J('assets/imam/textes/fr.json'), { par } = await recueil();
  for (const [b, o] of Object.entries(CONTRAIRES)) for (const n of (o[ALB] || '').split(' ')) { const h = par.get(`${b}:${n}`); if (h) { assert.equal(degre(h, t), t.degreInconnu, h.i); assert.ok(!/authentique/.test(lieu({ k: 'h', ref: h.i, r: h }, 'fr', t)), h.i); } }
  for (const h of [...par.values()].filter(h => h.m).slice(0, 60)) for (const x of await chercherHadiths(h.t.split(' ').slice(0, 8).join(' '), 8, true)) assert.ok(!x.m, x.i);
});
test('aucune promesse excessive dans les textes communs, dans les 20 langues', () => {
  const MOTS = { fr: /authenti|garanti|certifi/i, en: /authentic|guarant|certified/i, ar: /أصيل|صحيح/, es: /auténtic/i, pt: /autêntic/i, id: /autentik|sahih/i, ur: /مستند|صحیح/, bn: /নির্ভরযোগ্য|সহিহ/, ms: /sahih/i, ha: /ingantatt/i, hi: /प्रामाणिक|सहीह/, tr: /sahih|güvenilir/i, fa: /معتبر|صحیح/, sw: /sahihi/i, 'zh-Hans': /可靠/, 'zh-Hant': /可靠/, ru: /достоверн/i, de: /authentisch/i, nl: /authentiek/i, it: /autentic/i };
  assert.deepEqual(Object.keys(MOTS).sort(), [...LANGUES].sort());
  for (const l of LANGUES) { const d = J(`langues/${l}.json`); for (const t of [d.status, d.catDetailDesc, d.hadithsSub, d.hadithsIntro, d.expFooter, d.catIntros.sira[1], d.catIntros.anbiya[1]]) assert.ok(!MOTS[l].test(t), l + ' ' + t); for (const k of ['status', 'hadithsSub']) assert.ok(d[k].includes('{n}'), l + k); }
  const i = lire('index.html'); assert.ok(!/réponses authentiques|82 sources authentiques/.test(i)); assert.ok(!/Sources authentiques/.test(lire('export.js'))); assert.ok(!/plus grand muhaddith/.test(lire('contenus/fr.json') + lire('contenus/fiches/fr.json')));
});
