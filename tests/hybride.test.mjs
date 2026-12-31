import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { racine, COMPOSANTS, ACTIFS, chercherHybride } from '../api/_hybride.js';
test('racines ISRI : mêmes résultats que l’original de NLTK sur un échantillon', () => { const T = JSON.parse(readFileSync(new URL('racines-isri.json', import.meta.url))).mots; assert.ok(T.length >= 400); for (const [m, r] of T) assert.equal(racine(m), r, m); });
test('huit composants, chacun s’éteint', () => { assert.equal(Object.keys(COMPOSANTS).length, 8); for (const k of Object.keys(ACTIFS)) assert.ok(k in COMPOSANTS); });
const Q = ['هبة المريض مرض الموت'], livres = ['bidayamujtahid', 'malik', 'nukhba', 'ibnsalah'];
test('la règle du don du malade, manquée en essai réel, est retrouvée', async () => { const r = await chercherHybride(Q, { livres, max: 10 }); assert.ok(r.pris.some(x => x.cle === 'bidayamujtahid/15:5'), r.pris.map(x => x.cle).join(' ')); });
test('chaque passage dit quel composant l’a trouvé', async () => { const r = await chercherHybride(Q, { livres }); for (const x of r.pris) assert.ok(x.par.length && x.par.every(p => p in COMPOSANTS)); });
test('un composant éteint ne trouve rien', async () => { const r = await chercherHybride(Q, { livres, actifs: { morphologique: false, exacte: false } }); assert.ok(r.pris.every(x => !x.par.includes('morphologique') && !x.par.includes('exacte'))); });
test('le sens est fourni de l’extérieur ; absent, la recherche continue et le dit', async () => {
  const sans = await chercherHybride(Q, { livres, actifs: { semantique: true } }); assert.deepEqual(sans.absents, ['semantique']); assert.ok(sans.pris.length);
  const avec = await chercherHybride(['rien'], { livres, actifs: { semantique: true }, sens: async () => ['malik/460', 'livre/inconnu'] }); assert.deepEqual(avec.pris.map(x => x.cle), ['malik/460']);
  const casse = await chercherHybride(Q, { livres, actifs: { semantique: true }, sens: async () => { throw new Error('panne'); } }); assert.deepEqual(casse.absents, ['semantique']);
});
test('un livre ne peut pas tout prendre quand la recherche par ouvrage est active', async () => { const r = await chercherHybride(['الوضوء', 'الصلاة'], { livres, max: 12, parLivre: 3, actifs: { ouvrage: true } }), n = {}; for (const x of r.pris) n[x.livre] = (n[x.livre] || 0) + 1; assert.ok(Object.values(n).every(v => v <= 3)); });
test('le reclasseur ne crée aucun passage', async () => { const r = await chercherHybride(Q, { livres, actifs: { classement: true }, classer: async (q, l) => [...l.map(x => x.cle).reverse(), 'faux/1'] }), s = await chercherHybride(Q, { livres }); assert.deepEqual(new Set(r.pris.map(x => x.cle)), new Set(s.pris.map(x => x.cle))); });
test('une question vide ne trouve rien', async () => assert.deepEqual((await chercherHybride(['', '  '], { livres })).pris, []));
test('dans le moteur : éteinte par défaut, jamais en production, au plus deux passages de plus par sous-question', async () => {
  const { fondue } = await import('../api/_niveaux.js'), M = await import('../api/_moteur.js'), e = { ...process.env };
  Object.assign(process.env, { NOUR_PHASE2: '1', NOUR_HYBRIDE: '1', VERCEL_ENV: 'production' }); assert.equal(fondue(), false); process.env.VERCEL_ENV = 'preview'; assert.equal(fondue(), true); delete process.env.NOUR_HYBRIDE; assert.equal(fondue(), false); process.env = e;
  const plan = { sous_questions: [{ texte: 'Une donation faite à un héritier pendant la dernière maladie est-elle valable ?', discipline: 'fiqh', recherches: ['هبة المريض مرض الموت', 'عطية المريض لبعض ورثته'] }] }, question = 'Mon père a donné sa voiture à mon frère pendant sa dernière maladie. Le don compte-t-il ?';
  const a = await M.documenter({ question, plan }), b = await M.documenter({ question, plan, fondue: true }); for (const k of a.passages.keys()) assert.ok(b.passages.has(k), k); assert.ok(b.passages.size > a.passages.size); assert.ok([...b.passages.keys()].some(k => /bidayamujtahid\/15:[567]/.test(k)), [...b.passages.keys()].join(' '));
});
test('dans le moteur : une question dont le sujet est inconnu ne reçoit rien de plus', async () => { const M = await import('../api/_moteur.js'), q = 'Quelle est la capitale du Pérou ?', n = async f => (await M.documenter({ question: q, plan: { recherches: ['عاصمة بيرو'] }, fondue: f })).passages.size; assert.equal(await n(true), await n(false)); });
test('sans demande en arabe, le sens reçoit la question du lecteur', async () => { let recu; const r = await chercherHybride([], { livres, question: 'Does a nosebleed break wudu?', actifs: { semantique: true }, sens: async l => { recu = l; return ['malik/78']; } }); assert.deepEqual(recu, ['Does a nosebleed break wudu?']); assert.deepEqual(r.pris.map(x => x.cle), ['malik/78']); });
