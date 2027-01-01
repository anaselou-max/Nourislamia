// Aucune clé ne doit paraître dans un journal. Toutes les valeurs ci-dessous sont FICTIVES.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const R = new URL('..', import.meta.url).pathname, { masquer } = createRequire(import.meta.url)('../outils/coran-protection/masque.cjs');
const F = 'FICTIF0123456789abcdefFICTIF01', CAS = [`x-vercel-protection-bypass: ${F}`, `  - x-vercel-protection-bypass: ${F}\n  - user-agent: x`, `{"authorization":"Bearer ${F}"}`, `Cookie: _vercel_jwt=${F}; a=b`, `https://site.test/?x-vercel-protection-bypass=${F}&a=1`, `sk-ant-${F}`, `ghp_${F}`, `eyJ${F}.${F}.${F}`, `https://moi:${F}@site.test/`];
const SAIN = ['c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925 corpus', 'dpl_91ssA3xp1seUC23WC5UHZ3YBhCEB READY', 'Coran conforme : 31 fichiers', 'protection modifiée ou absente : coran.js'];
test('masque : une clé fictive ne sort sous aucune forme, et rien d’autre n’est touché', () => {
  for (const c of CAS) assert.ok(!masquer(c).includes(F), c.slice(0, 20)); for (const s of SAIN) assert.equal(masquer(s), s);
  const p = spawnSync('python3', ['-c', `import sys, json; sys.path.insert(0, 'outils/coran-protection'); import masque; print(json.dumps([masque.masquer(x) for x in json.loads(sys.argv[1])]))`, JSON.stringify([...CAS, ...SAIN])], { cwd: R, encoding: 'utf8' }); const l = JSON.parse(p.stdout);
  assert.ok(!p.stdout.includes(F)); assert.deepEqual(l.slice(CAS.length), SAIN);
});
test('masque : l’incident du 31/12/2026 rejoué avec une clé fictive, erreur non attrapée comprise', () => {
  const js = `const m=require('./outils/coran-protection/masque.cjs');m.activer();m.connaitre(process.argv[1]);Promise.reject(Error('apiRequestContext.get: failed\\n  - x-vercel-protection-bypass: '+process.argv[1]+'\\n  - brut '+process.argv[1]))`;
  const n = spawnSync(process.execPath, ['-e', js, F], { cwd: R, encoding: 'utf8' }); assert.equal(n.status, 1); assert.ok(/apiRequestContext/.test(n.stderr) && !(n.stdout + n.stderr).includes(F));
  const p = spawnSync('python3', ['-c', `import sys; sys.path.insert(0, 'outils'); import deployer, os; raise RuntimeError('échec ' + os.environ['ESSAI_TOKEN'])`], { cwd: R, encoding: 'utf8', env: { ...process.env, ESSAI_TOKEN: F } }); assert.equal(p.status, 1); assert.ok(/RuntimeError/.test(p.stderr) && !(p.stdout + p.stderr).includes(F));
});
