// CORAN 04 : registre, prototypes isolés et lots figés. Rien de tout cela n'est branché à l'app.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { registre, citations, hafs, pourIA, QUARANTAINE } from '../outils/coran-citations/prototype/citations.mjs'; import { coherence } from '../outils/coran-citations/prototype/coherence.mjs';
import { lot04 } from './coran-04/lot-04.mjs'; import { lotCitations } from './coran-04/lot-04-citations.mjs';
const lire = f => readFileSync(new URL('../' + f, import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex'), livre = f => gunzipSync(lire('assets/livres/' + f)).toString();
test('registre : 2 422 passages, un identifiant chacun, une catégorie connue, aucune décision humaine inventée', () => {
  assert.equal(registre.length, 2422); assert.equal(new Set(registre.map(l => l.identifiant)).size, 2422);
  for (const l of registre) { assert.ok(l.categorie >= 1 && l.categorie <= 16); assert.equal(l.decision_humaine, l.expertise_humaine === 'non' ? '' : 'à faire'); }
});
test('chaque vraie citation est retrouvée à sa place, et un texte déplacé ne reçoit aucun statut', () => {
  let n = 0; for (const f of new Set(registre.map(l => l.fichier))) { const t = livre(f), L = citations(f, t); n += L.length; for (const c of L) assert.ok(hafs(c.verset), c.id); if (L.length) assert.equal(citations(f, 'x' + t).length, 0, f); }
  assert.equal(n, registre.filter(l => l.categorie !== 15).length);
});
test('quarantaine : seule la citation fautive part, le reste de l’ouvrage est identique', () => {
  let n = 0; for (const f of new Set(QUARANTAINE.map(l => l.fichier))) { const t = livre(f), L = citations(f, t).filter(c => c.statut === 'ecart').sort((a, b) => a.debut - b.debut), U = [...t], r = pourIA(f, t); n += r.retirees.length; let p = 0, reste = []; for (const c of L) { reste.push(U.slice(p, c.debut).join('')); p = c.fin; } reste.push(U.slice(p).join('')); assert.deepEqual(r.texte.split(/citation non transmise, voir \[\[[\d:]+\]\]/), reste); }
  assert.equal(n, QUARANTAINE.length);
});
test('lots figés : mêmes empreintes qu’au gel', () => {
  const F = lire('docs/science/coran-04/lots.sha256').toString(); for (const [nom, f] of [['coherence', lot04], ['citations', lotCitations]]) for (const p of ['reglage', 'final']) assert.match(F, new RegExp(`^${nom} ${p} ${sha(JSON.stringify(f(p)))}`, 'm'));
});
test('cohérence : sans retrait, rien n’est touché', () => {
  const L = ['La prière est obligatoire.', 'Cependant, le malade peut prier assis.', 'Par conséquent, il ne l’abandonne pas.']; for (const x of coherence(L, new Set(), 'fr')) assert.equal(x.etat, 'garder');
});
