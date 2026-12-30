// Phase 4D.3 : ce que le contrôle gratuit d'avant essai dit des livres ouverts en privé, et les fichiers que le serveur emporte.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const avec = async (env, f) => { const avant = { ...process.env }; Object.assign(process.env, env); try { return await f(); } finally { for (const k of Object.keys(env)) avant[k] === undefined ? delete process.env[k] : process.env[k] = avant[k]; } };
const { prealable } = await import('../api/_prealable.js');
test("4D.3 : le contrôle d'avant essai nomme les livres ouverts en privé et le contrôle allumé", async () => {
  const b = await avec({ NOUR_LIVRES: 'zadmaad,ilam' }, prealable); assert.deepEqual(b.version.livres_en_prive, ['zadmaad', 'ilam']); assert.equal(b.version.quatre_niveaux, true);
  const l = b.composants.filter(c => c.nom.startsWith('livre ouvert en privé')); assert.equal(l.length, 2); assert.ok(l.every(c => c.etat === 'présent' && c.controles > 1000));
  const p = await avec({ NOUR_LIVRES: 'zadmaad,ilam', VERCEL_ENV: 'production' }, prealable); assert.deepEqual(p.version.livres_en_prive, []); assert.equal(p.version.quatre_niveaux, false);
});
test('4D.3 : le serveur emporte les livres de l’essai', () => { const f = JSON.parse(readFileSync('vercel.json')).functions['api/chat.js'].includeFiles; for (const id of ['zadmaad', 'ilam']) assert.match(f, new RegExp(`[{,]${id}[,}]`)); });
