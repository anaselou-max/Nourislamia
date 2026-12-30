// Phase 4C : chaque composant de la 4B s'allume et s'éteint, et la production ne les reçoit pas. Aucun appel réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url))), { controle4b, livresNommes } = await import('../api/_version.js');
const avec = async (env, f) => { const avant = { ...process.env }; Object.assign(process.env, env); try { return await f(); } finally { for (const k of Object.keys(env)) if (k in avant) process.env[k] = avant[k]; else delete process.env[k]; } };

// ── INTERRUPTEURS ──
test('en production, aucun composant de la 4B ne s’allume, quel que soit le réglage', () => avec({ VERCEL_ENV: 'production', NOUR_CONTROLE: '4b', NOUR_NOMMES: '1', NOUR_PHASE2: '1', NOUR_PLAN: 'complet' }, async () => {
  const N = await import('../api/_niveaux.js'); assert.equal(controle4b(), false); assert.equal(livresNommes(), false); assert.equal(N.phase2(), false); assert.equal(N.planComplet(), false);
}));
test('en version d’essai, ils sont allumés, et chacun se coupe seul', async () => {
  await avec({ VERCEL_ENV: 'preview' }, () => { assert.equal(controle4b(), true); assert.equal(livresNommes(), true); });
  await avec({ VERCEL_ENV: 'preview', NOUR_CONTROLE: '4a' }, () => { assert.equal(controle4b(), false); assert.equal(livresNommes(), true); });
  await avec({ VERCEL_ENV: 'preview', NOUR_NOMMES: '0' }, () => { assert.equal(controle4b(), true); assert.equal(livresNommes(), false); });
});
test('contrôle éteint : les 20 réponses de la 4A sortent à la lettre comme avec le code d’avant la 4B', async () => {
  const { temoin } = await import('../outils/qualite/temoin-4a.mjs'), T = lire('docs/qualite/v8/temoin-4a.json');
  assert.deepEqual(await avec({ NOUR_CONTROLE: '4a' }, () => temoin()), T); assert.notDeepEqual(await temoin(), T);
});
