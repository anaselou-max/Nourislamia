// L'accueil : la prochaine prière de la ville choisie, la Qibla juste après, la ville qui se change ; le tout sans réseau
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile } from 'node:fs/promises';
const lire = f => readFile(new URL('../' + f, import.meta.url), 'utf8');

test('accueil : horaires, Qibla et ville sont dans la page, dans cet ordre', async () => {
  const h = await lire('index.html'), i = ['data-action="menuHoraires"', 'class="salat-qibla"', 'data-action="menuVille"'].map(x => h.indexOf(x)); assert.ok(i[0] > 0 && i[0] < i[1] && i[1] < i[2], i.join());
});
test('accueil : « Changer » existe dans chaque langue', async () => {
  await import('../langues.js'); for (const c of globalThis.NOUR_LANGUES.offertes(false)) assert.ok(JSON.parse(await lire(`langues/${c}.json`)).priere.changer?.trim(), c);
});
test('accueil : la prochaine prière est celle de la ville choisie, à son heure, et rien sans ville', async () => {
  const vu = []; globalThis.localStorage ??= { getItem: () => null, setItem() {} }; const avant = globalThis.fetch; globalThis.fetch = u => { vu.push(u); throw 0; };
  const { prochaine, calculer, horloge } = await import('../priere.js'), L = JSON.parse(await lire('langues/fr.json')), r = { method: 'MWL', asr: 'standard' };
  assert.equal(prochaine({ ...r, loc: null }, 'fr', L), null);
  for (const [nom, lat, lng, tz] of [['Paris', 48.8566, 2.3522, 'Europe/Paris'], ['Tokyo', 35.68, 139.69, 'Asia/Tokyo']]) {
    const p = prochaine({ ...r, loc: { lat, lng, name: nom, tz } }, 'fr', L), t = calculer(lat, lng, horloge(tz), 'MWL', 'standard'), [a, b] = p.heure.split(':').map(Number);
    assert.equal(p.ville, nom); assert.ok(p.dans); assert.ok(Math.abs(a + b / 60 - ((t[p.cle] % 24) + 24) % 24) < .01, p.heure);
  }
  assert.equal(prochaine({ ...r, loc: { lat: 48.9, lng: 2.4, name: '📍 48.900, 2.400' } }, 'fr', L).ville, L.priere.useGeo); globalThis.fetch = avant; assert.deepEqual(vu, []);      // l'heure s'affiche sans attendre le réseau
});
