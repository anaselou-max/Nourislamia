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

test('tirmidhi 1378 : la page dit صحيح, notre base dit Daif, rien n’est donc écrit sous le nom d’al-Albani', () => { assert.equal(A.statut('tirmidhi:1378', ALB), 'D'); assert.ok(!bloc('tirmidhi:1378', [[ALB, 'Daif']]).includes(ALB)); for (const k of ['ibnmajah:3660', 'ibnmajah:1852']) assert.equal(A.statut(k, ALB), 'D', 'contredit par un second témoin'); assert.ok(!bloc('ibnmajah:1852', [[ALB, 'Daif'], ['Zubair Ali Zai', 'Daif']]).includes(ALB)); });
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
test('aucun accord général des savants n’est affirmé sans source : page des sources, al-Aqida at-Tahawiyya, 20 langues', () => {
  const L = readdirSync(new URL('../assets/livres/textes/', import.meta.url)); assert.equal(L.length, 20);
  for (const f of L) for (const t of [J('contenus/fiches/' + f)['Al-Aqida at-Tahawiyya'][5], J('langues/' + f).mDesc, J('contenus/' + f).sources['aqida/Al-Aqida at-Tahawiyya'][1]]) assert.ok(!/consens|ijma|ijmak|icm|إجماع|اجماع|সর্বসম্মত|इजमा|makubaliano|公议|公議|единоглас/i.test(t), f + t);
});
// Anciennes données de l'appareil
const vieux = (ref, d) => `Texte.\n\n> \u2067«\u00a0نص\u00a0»\u2069\n\n- **Chaîne :** \u2067حدثنا\u2069\n- **Degré :** ${d}\n- **Référence :** Recueil, n° 1 (sunnah.com/${ref})\n\nSuite.`;
test('une réponse gardée avant la correction ne montre plus l’ancien degré, et rien d’autre n’y change', () => {
  const t = J('assets/imam/textes/fr.json'), d = 'authentique selon al-Albani', r = (ref, l = d) => A.revoir(vieux(ref, l), t);
  assert.equal(r('nasai:3242'), vieux('nasai:3242', t.degreInconnu)); assert.equal(r('tirmidhi:356'), vieux('tirmidhi:356', `${d} (${t.reserve})`)); assert.equal(r('ibnmajah:664'), vieux('ibnmajah:664', `${d} (${t.probable})`));
  for (const ref of ['bukhari:1', 'muslim:8a', 'abudawud:1']) assert.equal(r(ref), vieux(ref, d), ref); assert.equal(A.revoir(r('tirmidhi:356'), t), r('tirmidhi:356'), 'deux passages ne s’ajoutent pas'); assert.equal(A.revoir('Sans hadith.', t), 'Sans hadith.');
  assert.match(lire('index.html'), /revoir\(/);
});
test('un prêche gardé avec l’ancien degré ne le montre plus, même hors connexion', async () => { const { lieu } = await import('../imam-document.js'), t = J('assets/imam/textes/fr.json'), l = lieu({ k: 'h', ref: 'nasai:3242', r: { i: 'nasai:3242', t: 'نص', c: '', r: ['', ''], g: [[ALB, 'Sahih']] } }, 'fr', t); assert.ok(l.includes(t.degreInconnu) && !l.includes('authentique')); });
// Les quinze hadiths, dans les autres parcours
test('recherche secondaire, réponse affichée, reprise d’une réponse, prêche : les quinze et les silences ne portent jamais un degré nu', async () => {
  const Q = 'nasai:3242 ibnmajah:790 ibnmajah:1581 ibnmajah:1640 ibnmajah:3906 nasai:2626 nasai:3261 nasai:4281 tirmidhi:356 tirmidhi:765 tirmidhi:782 tirmidhi:966 tirmidhi:2326 tirmidhi:2331 tirmidhi:2849'.split(' ');
  const { recueil, chercherHadiths, resoudre } = await import('../api/_imam.js'), { connus, poser } = await import('../api/_preuves.js'), { par, l } = await recueil(), t = J('assets/imam/textes/fr.json');
  for (const k of Q) assert.ok(!(await chercherHadiths(par.get(k).t, 40, true)).some(h => h.i === k), k);
  const { refs } = await resoudre(Q.map(ref => ({ k: 'h', ref })), 'fr'), { degre } = await import('../imam-document.js');
  for (const k of Q) { const d = degre(refs['h:' + k] || par.get(k), t); assert.ok(d === t.degreInconnu || d.includes(t.reserve), k + ' ' + d); }
  for (const lang of ['fr', 'ar', 'ur', 'en']) {
    const p = poser(await connus(Q.map(k => `[[h:${k}]]`).join(' ')), lang), rendu = await p.ajouter(Q.map(k => `[[h:${k}]]\n\n`).join('') + 'Fin.\n') + await p.finir(), u = J(`assets/imam/textes/${lang}.json`), lignes = rendu.split('\n').filter((x, i, a) => /sunnah\.com/.test(a[i + 1] || ''));
    assert.equal(lignes.length, 15, lang); for (const x of lignes) assert.ok(x.includes(u.degreInconnu) || x.includes(u.reserve), x);
  }
  for (const h of l) if (/^(abudawud|tirmidhi|nasai|ibnmajah)/.test(h.i) && !A.jugements(h.i, h.g || []).avis.some(a => a.nom === ALB)) assert.ok(h.m, h.i);
});
test('réécrire une partie d’un ancien prêche ne redonne pas à l’IA un des quinze hadiths, et elle ne peut pas le reposer', async () => {
  const { default: imam } = await import('../api/imam.js'), avant = globalThis.fetch, env = { ...process.env }; for (const k of Object.keys(process.env)) if (/SUPABASE/.test(k)) delete process.env[k]; process.env.ANTHROPIC_API_KEY = 'simulee';
  const recus = [], sorti = []; globalThis.fetch = async (u, o) => { const c = JSON.parse(o.body); recus.push(o.body); const texte = c.output_config?.format ? JSON.stringify({ titre: 'Le jeûne', angle: 'x', hadiths: ['صيام رمضان', 'الصوم جنة'], versets: ['2:183', '2:185'] }) : '@preuves\nVoici.\n[[h:nasai:3242]]\n= Sens.\nFin.\n';
    return new Response([{ type: 'content_block_delta', delta: { type: 'text_delta', text: texte } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' } }].map(e => `data: ${JSON.stringify(e)}\n\n`).join(''), { status: 200 }); };
  const res = { statusCode: 0, headersSent: false, on() {}, setHeader() {}, status(s) { this.statusCode = s; return this; }, json(x) { sorti.push(JSON.stringify(x)); return this; }, write(x) { this.headersSent = true; sorti.push(x); }, end() {} };
  try {
    await imam({ method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nimax-eight.vercel.app', host: 'nimax-eight.vercel.app', 'x-real-ip': '10.9.8.7' }, socket: {}, body: { action: 'reprendre', lang: 'fr', partie: 'preuves', souhait: 'court', preche: { lang: 'fr', titre: 'Essai', sujet: 'jeûne', public: 'tous', contexte: '', duree: 15, rythme: 'normal', date: '2026-12-31', corps: { preuves: [{ k: 'h', ref: 'nasai:3242', sens: 'Sens gardé.' }], lecons: [{ k: 'h', ref: 'tirmidhi:356', sens: 'Autre sens.' }] } } } }, res);
  } finally { globalThis.fetch = avant; process.env = env; }
  assert.ok(recus.length >= 2, sorti.join('')); for (const k of ['nasai:3242', 'tirmidhi:356', 'Sens gardé', 'Autre sens']) assert.ok(!recus.join('').includes(k), k); assert.ok(!sorti.join('').includes('nasai:3242')); assert.ok(sorti.join('').includes('"fin":1'), sorti.join('').slice(0, 300));
});
