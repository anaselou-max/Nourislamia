import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ouvrir, MEMBRES } from '../outils/conseil/serveur.mjs';
test('le prototype du Conseil marche de bout en bout, sur cette machine, avec des personnes fictives', async () => {
  const d = mkdtempSync(join(tmpdir(), 'conseil-')), S = await ouvrir({ port: 0, donnees: d }), B = 'http://127.0.0.1:' + S.address().port, lire = async (u, c) => { const r = await fetch(B + u, c && { method: 'POST', body: JSON.stringify(c) }); return { code: r.status, j: await r.json() }; };
  try {
    for (const m of MEMBRES.values()) assert.ok(m.demonstration && /fictive/.test(m.nom)); const l = (await lire('/api/liste?membre=a')).j; assert.equal(l.dossiers.filter(d => d.lot === 'phase 3B').length, 4); assert.equal(Object.keys(l.statuts).length, 8);
    let r = await lire('/api/dossier/b3?membre=a'); assert.equal(r.j.reponse, null); assert.equal(r.j.passages, null); assert.ok(!JSON.stringify(r.j).includes('ابن رشد'), 'rien de la réponse ne fuit avant');
    r = await lire('/api/dossier/b3', { membre: 'a', geste: 'ouvrir' }); assert.equal(r.code, 422); await lire('/api/dossier/b3', { membre: 'a', geste: 'repondre', texte: 'essai' }); r = await lire('/api/dossier/b3', { membre: 'a', geste: 'ouvrir' }); assert.ok(r.j.reponse.affirmations.length > 5); const p = r.j.passages[0]; assert.ok(p.t && 'avant' in p && 'apres' in p);
    r = await lire('/api/dossier/b3', { membre: 'a', geste: 'valider', perimetre: 'phrase 1', reserves: 'essai' }); assert.equal(r.j.statut.statut, 'Validé dans un périmètre précis'); assert.match(r.j.certificats[0].mention, /fictive/); assert.equal((await lire('/api/dossier/b3?membre=b')).j.autres.length, 0); assert.equal((await lire('/api/dossier/b3', { membre: 'c', geste: 'repondre', texte: 'x' })).code, 200);
    assert.equal((await fetch(B + '/api/_conseil.js')).status, 404); assert.equal((await fetch(B + '/')).status, 200); assert.equal(readFileSync(join(d, 'gestes.jsonl'), 'utf8').trim().split('\n').length, 4);
  } finally { S.close(); rmSync(d, { recursive: true }); }
});
test('le prototype n’est pas dans ce que le site publie', () => assert.ok(!/conseil\/|'outils/.test(readFileSync(new URL('../outils/deployer.py', import.meta.url), 'utf8').match(/FICHIERS = \[[\s\S]*?\]/)[0])));
