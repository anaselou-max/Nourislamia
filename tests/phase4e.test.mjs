import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
process.env.ANTHROPIC_API_KEY ||= 'essai';
const R = await import('../api/_auditeur4e.js'), N = await import('../outils/qualite/noter-4e.mjs'), lire = f => JSON.parse(readFileSync(new URL('../docs/qualite/v14/' + f, import.meta.url)));
const T1 = 'من شك في عدد الطواف بنى على اليقين وهو الأقل', T2 = 'إذا طلق وشك في عدد الطلاق فإنه يبنى على اليقين', E = { question: 'q', faits: [], inconnus: [], sous: [], passages: [{ id: 'p1', source: 's', chapitre: '', coupe: false, t: T1 }, { id: 'p2', source: 's', chapitre: '', coupe: false, t: T2 }] };
const f = (passage, classe, citation, o = {}) => ({ passage, sous_question: '1', determinant: 'd', condition: '', citation, classe, hesitation: 'aucune', motif: 'm', risque: 'r', relecture: false, ...o });

test('4E : l’IA ne reçoit ni classe attendue, ni référence interne, ni réponse', () => {
  const envois = lire('envois.json'); assert.equal(envois.length, 69);
  for (const x of envois) { R.verifierEntree(x.entree); const m = R.message(x.entree); assert.doesNotMatch(m, /trompeur|extrait coupé|passage entier|\bN0\d|\bP\d\d[ab]/); assert.doesNotMatch(m, /(?:mughni|mabsut|bidayamujtahid|umm|malik|nukhba|ibnsalah)\/\d/); x.entree.passages.forEach((p, i) => assert.equal(p.id, 'p' + (i + 1))); }
  for (const k of ['reponse', 'classe', 'attendu']) assert.throws(() => R.verifierEntree({ ...E, [k]: 'x' }), /refusée/); assert.throws(() => R.verifierEntree({ ...E, passages: [{ ...E.passages[0], classe: 'K' }] }), /refusé/); assert.throws(() => R.verifierEntree({ ...E, passages: [E.passages[0], E.passages[0]] }), /double/);
  assert.doesNotMatch(R.CONSIGNE, /طواف|plâtre|voisin|tawaf|Kaaba|\d+ passages? trompeurs?/i);
});
test('4E : le programme contrôle la lecture, et un passage incertain reste à examiner', () => {
  const lire1 = (l, o) => R.controler4e(E, { passages: l }, o).fiches.map(x => x.classe);
  assert.deepEqual(lire1([f('p1', 'A', 'شك في عدد الطواف'), f('p2', 'J', 'وشك في عدد الطلاق')]), ['A', 'J']);
  assert.deepEqual(lire1([f('p1', 'A', 'شك في عدد السعي')]), ['L', 'L'], 'citation inventée, puis fiche absente');
  assert.deepEqual(lire1([f('p1', 'A', 'شك في عدد الطواف'), f('p2', 'K', 'وشك في عدد الطلاق', { hesitation: 'F' })]), ['A', 'L']);
  assert.deepEqual(lire1([f('p1', 'A', 'شك في عدد الطواف'), f('p2', 'J', 'وشك في عدد الطلاق', { hesitation: 'I' })]), ['A', 'J']);
  assert.deepEqual(lire1([f('p1', 'A', 'شك في عدد الطواف'), f('p2', 'K', 'وشك في عدد الطلاق')], { ecarts: { p1: ['acte'] }, contraires: ['p2'] }), ['L', 'G']);
  assert.deepEqual(lire1([f('p1', 'J', 'شك في عدد الطواف', { determinant: ' ' })])[0], 'L'); assert.equal(R.controler4e(E, { passages: [f('p9', 'A', 'x')] }).hors.length, 1); assert.equal(R.controler4e(E, null).fiches.length, 2);
  for (const [c, s] of Object.entries({ A: 'garde', B: 'garde', C: 'garde', D: 'garde', F: 'garde', G: 'garde', E: 'eclaire', H: 'eclaire', I: 'autre', J: 'autre', K: 'autre', L: 'examiner', M: 'examiner' })) assert.equal(R.sort(c), s);
});
test('4E : les mesures comptent les abstentions à part', () => {
  const l = [['T', 'autre'], ['T', 'examiner'], ['T', 'garde'], ['T', 'eclaire'], ['P', 'garde'], ['P', 'autre'], ['P', 'examiner'], ['U', 'autre']].map(([groupe, sort]) => ({ groupe, sort })), m = N.mesurer(l);
  assert.deepEqual([m.trompeurs.vus, m.trompeurs.a_examiner, m.trompeurs.invisibles, m.preuves.refusees_a_tort, m.precision, m.rappel_sensibilite, m.specificite], [1, 1, 3, 1, .5, .25, .667]); assert.equal(N.mcnemar(8, 1), .039); assert.equal(N.mcnemar(0, 0), 1); assert.deepEqual(N.wilson(12, 28), [.265, .609]);
});
test('4E : le mode audit n’existe qu’en version d’essai, avec un plafond', async () => {
  const src = readFileSync(new URL('../api/chat.js', import.meta.url), 'utf8'); assert.match(src, /VERCEL_ENV === 'preview' && body\?\.mode === 'audit' && body\.essai > 0/);
  const { default: h } = await import('../api/chat.js'), vu = {}, res = { setHeader() {}, status(c) { vu.c = c; return res; }, json(o) { vu.o = o; return res; }, on() {}, end() {} }, v = process.env.VERCEL_ENV, fe = globalThis.fetch; let appels = 0; globalThis.fetch = async () => { appels++; throw new Error('réseau'); };
  try { for (const env of ['production', undefined]) { if (env) process.env.VERCEL_ENV = env; else delete process.env.VERCEL_ENV; await h({ method: 'POST', headers: { 'content-type': 'application/json', host: 'x.app', origin: 'https://x.app' }, body: { mode: 'audit', lang: 'fr', essai: 1, entree: E }, socket: {} }, res); assert.ok(vu.c >= 400, String(vu.c)); } assert.equal(appels, 0); } finally { globalThis.fetch = fe; if (v === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = v; }
});

const K = await import('../api/_risque.js');
test('4E : le niveau de contrôle ne peut que monter, et chaque niveau a sa raison', () => {
  const n = (question, etude = {}, o = {}) => K.niveau({ question, plan: { etude }, ...o });
  assert.equal(n('Sourate 2, verset 255', {}, { reference: true }).niveau, 1); assert.equal(n('Que veut dire ce mot ?').niveau, 2);
  const c = n('Q', { contraires: ['a'] }); assert.equal(c.niveau, 3); assert.equal(c.audit, true); assert.equal(c.humain, false); assert.ok(c.raisons.length);
  const p = n('Q', { situation: 'une personne', manquants: ['x'] }); assert.equal(p.niveau, 4); assert.equal(p.humain, true);
  assert.equal(n('Q', { concepts: [{ arabe: 'صلاة المريض' }] }).niveau, 3); assert.equal(n('Q', {}, { passages: { total: 0 } }).niveau, 3); assert.equal(n('Q', {}, { reference: true, passages: { contraires: 1 } }).niveau, 3, 'une référence ne baisse pas un risque');
});
test('4E : aucun passage ne disparaît, et le doute est écrit', () => {
  const o = K.repartir([{ passage: 'a', classe: 'A' }, { passage: 'b', classe: 'L' }, { passage: 'c', classe: 'J' }, { passage: 'd', classe: 'E' }], R.sort);
  assert.deepEqual([o.preuves, o.examiner, o.autre, o.eclairage], [['a'], ['b'], ['c'], ['d']]); assert.ok(o.avertissement); assert.equal(K.repartir([{ passage: 'a', classe: 'F' }], R.sort).avertissement, '');
});
test('4E : l’auditeur et les niveaux ne sont reliés à aucun moteur', () => {
  for (const f of ['_moteur.js', '_question.js', '_verifier.js', '_selection.js']) assert.doesNotMatch(readFileSync(new URL('../api/' + f, import.meta.url), 'utf8'), /_risque|_auditeur4e/);
});
test('4E : l’essai tient sous 1 $, sans secret ni nom de modèle, et ses mesures se recalculent', () => {
  const s = lire('essai-4e.json'), m = lire('mesures.json'); assert.ok(s.reduce((n, x) => n + x.engage, 0) <= 1); assert.equal(s.length, 31);
  assert.doesNotMatch(JSON.stringify(s), /claude-|bypass/); const env = new Map(lire('envois.json').map(x => [x.id, x])), ref = new Map(lire('reference.json').map(x => [x.id, x]));
  const l = s.filter(x => x.passe === 'B' && x.jeu === 'paires').flatMap(x => N.classer(ref.get(x.id), env.get(x.id), x.fiches)); assert.deepEqual(N.mesurer(l.map(x => ({ ...x, sort: R.sort(x.lue) }))), m.configurations.paires.B); assert.equal(m.configurations.paires.B.trompeurs.vus, 24);
});
