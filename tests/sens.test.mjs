import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as S from '../api/_sens.js';

const U = [{ i: 0, ref: '1', titre: 'باب الماء', t: 'الْمَاءُ طَهُورٌ' }, { i: 1, ref: '2', titre: 'باب الماء', t: 'النوم في السفر' }, { i: 2, ref: '3', titre: 'باب', t: 'كلمة '.repeat(400) }];
// Un faux modèle : trois nombres tirés du texte. Il compte ses appels.
const faux = () => { const f = async l => { f.lus += l.length; return l.map(t => { const v = new Float32Array(S.REGLAGE.dimensions); v[0] = /ماء/.test(t) ? 1 : 0; v[1] = /نوم/.test(t) ? 1 : 0; v[2] = 1; const n = Math.hypot(...v.slice(0, 3)); return v.map(x => x / n); }); }; f.lus = 0; return f; };
const dossier = f => async () => { const d = mkdtempSync(join(tmpdir(), 'sens-')); try { await f(d); } finally { rmSync(d, { recursive: true }); } };

test('allumé seulement avec son réglage, jamais en production ; l’éteindre agit aussitôt', () => { const e = { ...process.env }; Object.assign(process.env, { NOUR_PHASE2: '1', NOUR_SENS: '1', VERCEL_ENV: 'production' }); assert.equal(S.allume(), false); process.env.VERCEL_ENV = 'preview'; assert.equal(S.allume(), true); process.env.NOUR_SENS = '0'; assert.equal(S.allume(), false); process.env = e; });
test('le modèle est nommé avec sa version et l’empreinte de son fichier', () => { assert.equal(S.REGLAGE.modele, 'BAAI/bge-m3'); assert.match(S.REGLAGE.revision, /^[0-9a-f]{40}$/); assert.match(S.REGLAGE.fichier, /^[0-9a-f]{64}$/); });
test('un long passage est découpé pour le modèle, sans rien perdre ni changer dans la source', () => { const avant = U[2].t, l = S.morceaux(U[2]); assert.ok(l.length > 1 && l.every(x => x.length < 1300)); assert.equal(U[2].t, avant); });
test('indexer puis chercher : le repère du passage d’origine revient', dossier(async d => { const f = faux(); await S.indexer('essai', U, { dossier: d, plonger: f }); const r = await S.chercher((await f(['ماء']))[0], { livres: ['essai'], dossier: d, max: 2 }); assert.equal(r[0].cle, 'essai/1'); assert.ok(r[0].proximite > .99 && r[0].proximite <= 1.001); }));
test('un seul passage changé : lui seul est recalculé', dossier(async d => { const f = faux(); await S.indexer('essai', U, { dossier: d, plonger: f }); f.lus = 0; const r = await S.indexer('essai', [U[0], { ...U[1], t: 'النوم' }, U[2]], { dossier: d, plonger: f }); assert.deepEqual([r.gardes, r.refaits, r.retires], [2, 1, 1]); assert.equal(f.lus, 1); }));
test('un passage retiré du livre ne se trouve plus', dossier(async d => { const f = faux(); await S.indexer('essai', U, { dossier: d, plonger: f }); await S.indexer('essai', [U[1]], { dossier: d, plonger: f }); assert.deepEqual((await S.chercher((await f(['ماء']))[0], { livres: ['essai'], dossier: d })).map(x => x.cle), ['essai/2']); }));
test('un ouvrage exclu n’est pas lu ; un ouvrage sans index est nommé', dossier(async d => { const f = faux(); await S.indexer('essai', U, { dossier: d, plonger: f }); const v = (await f(['ماء']))[0], r = await S.chercher(v, { livres: ['essai', 'absent'], exclus: ['essai'], dossier: d }); assert.equal(r.length, 0); assert.deepEqual(r.absents, ['absent']); }));
test('un index d’un autre modèle ou abîmé est refusé', dossier(async d => {
  const f = faux(); await S.indexer('essai', U, { dossier: d, plonger: f }); const p = join(d, 'essai.json'), j = JSON.parse(readFileSync(p)), v = (await f(['ماء']))[0]; writeFileSync(p, JSON.stringify({ ...j, reglage: { ...j.reglage, revision: 'autre' } })); assert.deepEqual((await S.chercher(v, { livres: ['essai'], dossier: d })).absents, ['essai']);
  writeFileSync(p, JSON.stringify(j)); writeFileSync(join(d, 'essai.vec'), Buffer.alloc(10)); assert.deepEqual((await S.chercher(v, { livres: ['essai'], dossier: d })).absents, ['essai']);
}));
test('un livre sans droit de transmission ou d’indexation n’est pas indexé', async () => { assert.equal(await S.admis('mukhtasar'), false); assert.equal(await S.admis('livre-inconnu'), false); assert.equal(await S.admis('malik'), true); assert.equal(await S.admis('muyassar'), true); });
test('aucun texte ne part ailleurs que sur cette machine', async () => { for (const a of ['https://exemple.org', 'http://127.0.0.1.exemple.org', 'http://10.0.0.1:80', '']) await assert.rejects(S.serviceLocal(a)(['ماء']), /machine/); });
