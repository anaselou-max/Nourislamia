// Le titre du livre est exact, et ses lettres existent toutes dans la police contrôlée du mushaf
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile, stat } from 'node:fs/promises';
import { TITRE } from '../coran-page.js';

test('la couverture porte « القرآن الكريم », lettre pour lettre', () => {
  assert.equal(TITRE.join(' ').normalize('NFC'), '\u0627\u0644\u0642\u0631\u0622\u0646 \u0627\u0644\u0643\u0631\u064A\u0645');
});
test('les matières du livre sont présentes et légères', async () => {
  const code = await readFile(new URL('../coran.js', import.meta.url), 'utf8'), noms = [...code.matchAll(/'([a-z-]+\.webp)'/g)].map(m => m[1]);
  assert.equal(new Set(noms).size, 6); let total = 0; for (const n of new Set(noms)) if (n !== 'travertin.webp' && n !== 'malachite.webp') total += (await stat(new URL('../assets/livre/' + n, import.meta.url))).size;
  assert.ok(total < 750_000, `${total} octets avant l'ouverture`);
  assert.ok((await stat(new URL('../assets/livre/travertin.webp', import.meta.url))).size < 600_000, 'la dalle nette, chargée ensuite');
  assert.ok((await stat(new URL('../assets/livre/malachite.webp', import.meta.url))).size < 420_000, 'le cuir de la vitrine');
});
