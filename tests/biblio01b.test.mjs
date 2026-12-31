// BIBLIO 01B : aucune attribution, aucune intégralité, aucun accord affiché sans preuve. En cas de doute, l'app se tait et le dit.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { createHash } from 'node:crypto';
import '../langues.js';
const U = f => new URL('../' + f, import.meta.url), lis = f => JSON.parse(readFileSync(U(f), 'utf8')), REG = lis('assets/livres/registre.json').editions, LANGUES = globalThis.NOUR_LANGUES.CODES;
const A = await import('../attributions-hadith.js').catch(e => ({ manque: e })), noms = r => r.avis.map(x => x.nom);
const EDITEURS = [['abudawud:1', 'Muhammad Muhyi Al-Din Abdul Hamid'], ['tirmidhi:1', 'Ahmad Muhammad Shakir'], ['nasai:1', 'Abu Ghuddah'], ['ibnmajah:1', 'Muhammad Fouad Abd al-Baqi']];

test('l’éditeur d’un livre n’est jamais présenté comme l’auteur d’un jugement', () => {
  for (const [ref, nom] of EDITEURS) { const r = A.jugements(ref, [['Al-Albani', 'Sahih'], [nom, 'Sahih']]); assert.deepEqual(noms(r), ['Al-Albani'], ref); assert.equal(r.ecartes, 1); assert.equal(A.statut(ref, nom), 'E'); }
  assert.deepEqual(noms(A.jugements('tirmidhi:1', [['Bashar Awad Maarouf', 'Hasan Sahih']])), [], 'la parole d’at-Tirmidhi sous le nom de Bashar');
});
test('un jugement inconnu n’est jamais attribué : nom, recueil, valeur ou forme inconnus', () => {
  for (const [ref, l] of [['abudawud:1', [['Un Inconnu', 'Sahih']]], ['autre:1', [['Al-Albani', 'Sahih']]], ['', [['Al-Albani', 'Sahih']]], [null, [['Al-Albani', 'Sahih']]], ['nasai:1', [['Al-Albani', '-']]], ['nasai:1', [['Al-Albani', '']]], ['nasai:1', [['Al-Albani', null]]], ['nasai:1', [['constructor', 'Sahih']]], ['constructor:1', [['Al-Albani', 'Sahih']]], ['nasai:1', [null, 'x', [], {}, 3]], ['nasai:1', null], ['nasai:1', undefined], ['nasai:1', 'Sahih']]) { const r = A.jugements(ref, l); assert.deepEqual(r.avis, [], JSON.stringify([ref, l])); assert.equal(r.divergence, false); }
});
test('une source recopiée ne compte pas comme un second témoignage', () => {
  const r = A.jugements('abudawud:1', [['Al-Albani', 'Sahih'], ['Muhammad Muhyi Al-Din Abdul Hamid', 'Sahih']]); assert.equal(r.temoins, 1);
  assert.equal(A.jugements('nasai:4', [['Al-Albani', 'Sahih'], ['Al-Albani', 'Sahih']]).temoins, 1); assert.equal(A.jugements('ibnmajah:2', [['Al-Albani', 'Sahih'], ['Shuaib Al Arnaut', 'Sahih']]).temoins, 2);
});
test('une vraie divergence reste visible ; une fausse n’est pas inventée', () => {
  assert.equal(A.jugements('ibnmajah:2', [['Al-Albani', 'Sahih'], ['Shuaib Al Arnaut', 'Daif']]).divergence, true); assert.equal(A.jugements('ibnmajah:2', [['Al-Albani', 'Sahih'], ['Shuaib Al Arnaut', 'Hasan']]).divergence, false, 'deux degrés acceptés');
  assert.equal(A.jugements('abudawud:1', [['Al-Albani', 'Sahih'], ['Muhammad Muhyi Al-Din Abdul Hamid', 'Daif']]).divergence, false, 'le second est une copie');
});
test('aucun avis individuel, ni plusieurs, ne devient un consensus', () => {
  const r = A.jugements('ibnmajah:2', [['Al-Albani', 'Sahih'], ['Shuaib Al Arnaut', 'Sahih'], ['Zubair Ali Zai', 'Sahih']]); assert.equal(r.consensus, null); assert.equal(r.temoins, 3);
  for (const f of ['livres.js', 'attributions-hadith.js', 'api/_formulations.js']) assert.doesNotMatch(readFileSync(U(f), 'utf8'), /ijma|unanim/i, f);
});
test('une attribution probable est dite probable ; nos sources qui se contredisent n’attribuent rien', () => {
  const z = A.jugements('nasai:4', [['Zubair Ali Zai', 'Sahih']]).avis; assert.equal(z[0].probable, true); assert.equal(A.jugements('nasai:4', [['Al-Albani', 'Sahih']]).avis[0].probable, false);
  assert.equal(A.statut('abudawud:152', 'Al-Albani'), 'D'); assert.deepEqual(A.jugements('abudawud:152', [['Al-Albani', 'Daif']]).avis, []); assert.equal(A.statut('abudawud:1', 'Zubair Ali Zai'), 'C');
});
test('une réserve perdue par la base est signalée, jamais recomposée', () => { const r = A.jugements('abudawud:46', [['Al-Albani', 'Sahih']]); assert.equal(r.reserve, true); assert.equal(r.avis[0].reserve, true); assert.equal(A.jugements('abudawud:1', [['Al-Albani', 'Sahih']]).reserve, false); assert.equal(A.jugements('abudawud:46~2', [['Al-Albani', 'Sahih']]).reserve, true); });
// Depuis la 01B.4, les degrés d'origine ne sont plus servis : ils sont dans outils/bibliotheque/sources/. Ces deux contrôles les remettent en place, en mémoire, avant de comparer.
const gz = f => JSON.parse(gunzipSync(readFileSync(U(f)))), SOURCE = Object.fromEntries(['abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'imam'].map(b => [b, gz(`outils/bibliotheque/sources/degres-${b}.json.gz`)]));
test('sur toute la bibliothèque : aucun nom écarté ne revient, et les textes d’origine sont intacts', async () => {
  const { creerFonds } = await import('../livres-donnees.js'), F = creerFonds({ registre: lis('assets/livres/registre.json'), lireOctets: async f => readFileSync(U(f.split('?')[0])) }); let avant = 0, apres = 0;
  for (const b of ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah']) { const x = await F.sommaire(b); for (const s of await F.tranche(b, 'ar', 0, x.n)) if (s[1] === 'h' && SOURCE[b][s[0]]) { const o = SOURCE[b][s[0]]; avant += o.length; const r = A.jugements(`${b}:${s[0]}`, o); assert.deepEqual((s[5] || []).map(g => g[0]), noms(r), `${b}:${s[0]} servi`); apres += r.avis.length; for (const n of noms(r)) assert.ok(['Al-Albani', 'Shuaib Al Arnaut', 'Zubair Ali Zai'].includes(n), n); } }
  assert.equal(avant, 65482, 'les données d’origine gardent toutes les attributions'); const R = readFileSync(U('docs/science/biblio-01b/donnees/registre-attributions.csv'), 'utf8').trim().split('\n').slice(1).reduce((n, l) => n + +l.trim().split(',').at(-1), 0); assert.ok(apres <= R && apres === 37962, `${apres} affichés, ${R} au registre de la 01B : les versions A et B n’ont fait qu’en retirer`);
});
test('l’IA et l’Espace Imam ne reçoivent aucune attribution douteuse comme certaine', async () => {
  const { recueil, chercherHadiths } = await import('../api/_imam.js'), { par } = await recueil(), { degre } = await import('../imam-document.js'), u = lis('assets/imam/textes/fr.json');
  for (const i of ['tirmidhi:765', 'nasai:4281', 'ibnmajah:790']) { assert.equal(par.get(i).m, 1, i); assert.match(degre(par.get(i), u), /réserve/); }
  for (const h of await chercherHadiths('الصيام', 40, true)) assert.ok(!A.reserve(h.i), h.i);
  for (const h of par.values()) for (const [n] of h.g) assert.ok(['Al-Albani', 'Shuaib Al Arnaut', 'Zubair Ali Zai'].includes(n), h.i + ' ' + n);
  const P = await import('../api/_preuves.js'); assert.doesNotMatch(P.fiches(new Map([['x', par.get('ibnmajah:1581')]])), /Albani|Sahih|Fouad/); const G = JSON.stringify(await (await import('../api/_formulations.js')).formulations('إنما الأعمال بالنيات')); assert.doesNotMatch(G, /Abdul Hamid|Shakir|Ghuddah|Fouad|Maarouf/);
});
test('les chaînes ne sont pas confondues : chaque hadith garde la sienne, sous son propre numéro', async () => { const { par } = await (await import('../api/_imam.js')).recueil(); assert.equal(new Set(par.keys()).size, par.size); for (const h of par.values()) assert.ok(h.c && h.t && !h.t.includes(h.c), h.i); });

test('un livre incomplet n’est jamais dit intégral, et aucun ne l’est sans contrôle sur un imprimé', () => {
  for (const c of LANGUES) { const t = lis(`assets/livres/textes/${c}.json`); assert.ok(t.etat.incertain && t.jamaisCompare, c); }
  const fr = lis('assets/livres/textes/fr.json'); assert.doesNotMatch(JSON.stringify(fr.etat), /intégral\b|Texte complet/); assert.doesNotMatch(readFileSync(U('livres.js'), 'utf8'), /'complet' \? (?:I\.juste|u\.lireEntier)/);
  assert.equal(REG.malik.e, 'partiel'); assert.equal(REG.umm.e, 'incertain'); assert.equal(REG.tabari.e, 'partiel'); assert.equal(REG.tabari.q.vides, 7); assert.ok(REG.tirmidhi.q.fin && REG.abdrazzaq.q.part >= 50 && REG.lalikai.q.part >= 30); assert.equal(REG.qisas.de, 'bidaya');
});
const FI = existsSync(U('assets/livres/fiches.json')) ? lis('assets/livres/fiches.json') : { ouvrages: {} }, V = { a: ['la', 'partie', 'non'], b: ['verifiee', 'probable', 'partielle', 'inconnue'], c: ['documentee', 'partie', 'inconnue'], e: ['aucune', 'partielle', 'documentaire', 'scientifique'] };
test('cinq statuts indépendants pour les 75 ouvrages, sans certitude injustifiée', () => {
  const O = Object.entries(FI.ouvrages); assert.equal(O.length, 75);
  for (const [i, o] of O) { for (const k in V) assert.ok(V[k].includes(o[k]), i + k); assert.deepEqual(Object.keys(o.d).sort(), ['ia', 'lecture', 'partage', 'traduction'], i); for (const x of Object.values(o.d)) assert.ok(['oui', 'limite', 'confirmer', 'non'].includes(x), i);
    if (!o.imprime) assert.notEqual(o.b, 'verifiee', i); if (!o.controle?.par) assert.equal(o.e, 'aucune', i); const e = REG[i]; if (!e) { assert.equal(o.a, 'non', i); assert.equal(o.b, 'inconnue', i); } else { if (e.e === 'partiel') assert.equal(o.b, 'partielle', i); if (e.e === 'incertain') assert.equal(o.b, 'inconnue', i); } }
  assert.equal(FI.ouvrages.mukhtasar.d.ia, 'confirmer'); assert.equal(FI.ouvrages.mukhtasar.d.traduction, 'non');
});
test('un champ inconnu est dit inconnu, y compris avec des données malformées', async () => {
  const { fiche } = await import('../livres-fiche.js'), u = lis('assets/livres/textes/fr.json'), h = fiche({}, u, { langue: 'fr' }); assert.match(h, /Inconnu/); assert.doesNotMatch(h, /undefined|null|\[object/); assert.match(h, /Non déterminée/); assert.match(h, /Aucune relecture humaine/);
  for (const x of [null, undefined, 3, { d: null, a: 'constructor', b: 'x', ar: '<b>' }]) { const r = fiche(x, u, { langue: 'fr' }); assert.doesNotMatch(r, /undefined|native code|<b>/); assert.match(r, /Inconnu/); }
  for (const l of LANGUES) for (const o of Object.values(FI.ouvrages)) assert.doesNotMatch(fiche(o, lis(`assets/livres/textes/${l}.json`), { langue: l }), /undefined|\[object|NaN/, l);
});
test('les textes sacrés et anciens n’ont pas bougé', () => {
  const T = lis('docs/science/biblio-01b/donnees/empreintes-textes.json'); assert.ok(Object.keys(T).length >= 47); const AJOUTEES = new Set(['ibnmajah:2464', ...readFileSync(U('docs/science/biblio-01b4/donnees/registre-des-91.csv'), 'utf8').split('\n').slice(1).map(l => l.split(',')[0])]);      // marques « jamais donné à l'IA » posées après la 01B
  const origine = f => { const b = f.split('/')[2]; if (f === 'assets/imam/hadiths.json.gz') return JSON.stringify(gz(f).map(h => { const { m, ...r } = h, o = SOURCE.imam[h.i] ? { ...r, g: SOURCE.imam[h.i] } : r; return m && !AJOUTEES.has(h.i) ? { ...o, m } : o; }));
    return SOURCE[b] && f.includes('/ar/') ? JSON.stringify(gz(f).map(s => (s[1] === 'h' && SOURCE[b][s[0]] ? [...s.slice(0, 5), SOURCE[b][s[0]]] : s))) : gunzipSync(readFileSync(U(f))); };
  for (const [f, h] of Object.entries(T)) assert.equal(createHash('sha256').update(origine(f)).digest('hex').slice(0, 16), h, f);
});
test('les descriptions ne disent plus un recueil « authentique » en bloc, dans aucune langue déjà corrigée', () => {
  const t = JSON.stringify(lis('contenus/fr.json')); for (const x of ['Extrêmement authentique', 'UNIQUEMENT', 'Authentique et complet', 'vérifiés par al-Arnaout']) assert.ok(!t.includes(x), x);
  const M = lis('docs/science/biblio-01b/donnees/mentions.json'); assert.equal(M.filter(m => m.origine === '02').length, 17); for (const m of M) for (const k of ['livre', 'mention', 'realite', 'preuve', 'limite', 'gravite', 'remplacement', 'consequence_ia', 'consequence_lecteur', 'corrige']) assert.ok(k in m, m.livre + k);
});
test('les nouveaux fichiers servis sont publiés avec le site', () => { const d = readFileSync(U('outils/deployer.py'), 'utf8'); for (const f of ['attributions-hadith.js', 'attributions-donnees.js', 'livres-fiche.js']) assert.ok(d.includes(`'${f}'`), f); });
test('une traduction d’éditeur ou de machine reste distincte de l’original', () => { for (const c of LANGUES) { const t = lis(`assets/livres/textes/${c}.json`); assert.ok(t.avisAuto && t.original !== t.traduction && t.auto, c); } });
test('aucune langue n’annonce un consensus des savants sur les sources', () => {
  const F = { fr: /consensus/i, en: /consensus/i, es: /consenso/i, pt: /consenso/i, it: /consenso/i, de: /konsens/i, nl: /consensus/i, ru: /консенсус|единоглас/i, tr: /icm|ittifak/i, id: /ijma|konsensus/i, ms: /ijma|konsensus/i, ar: /إجماع|أجمع/, ur: /اجماع/, fa: /اجماع/, hi: /इज्मा|सर्वसम्म/, bn: /ইজমা|ঐকমত্য/, ha: /ijma/i, sw: /ijma/i, 'zh-Hans': /公议|共识/, 'zh-Hant': /公議|共識/ };
  for (const [l, r] of Object.entries(F)) { assert.doesNotMatch(lis(`langues/${l}.json`).mDesc, r, l); assert.doesNotMatch(lis(`contenus/${l}.json`).sources['aqida/Al-Aqida at-Tahawiyya'][1], r, l); }
});
