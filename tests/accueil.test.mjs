// L'accueil : l'action principale est écrite dans la page, dans toutes les langues ; la prochaine prière est celle de l'écran des horaires
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile, stat } from 'node:fs/promises';
const lire = f => readFile(new URL('../' + f, import.meta.url), 'utf8');

test('accueil : lire le Coran et les horaires sont là avant tout script', async () => {
  const h = await lire('index.html'); for (const x of ['id="lire" type="button" data-action="lireCoran"', 'id="priereB" type="button" data-action="menuPrayer"', "case 'lireCoran':"]) assert.ok(h.includes(x), x);
  for (const f of ['accueil', 'accueil-large']) { assert.ok(h.includes(`assets/livre/${f}.webp`)); assert.ok((await stat(new URL(`../assets/livre/${f}.webp`, import.meta.url))).size < 130_000, f); }
});
test('accueil : « Lire » et « Reprendre » existent dans chaque langue', async () => {
  await import('../langues.js'); for (const c of globalThis.NOUR_LANGUES.offertes(false)) { const t = JSON.parse(await lire(`langues/${c}.json`)).coran; assert.ok(t.lire?.trim() && t.suite?.trim() && t.lire !== t.suite, c); }
});
test('accueil : la prochaine prière vient de la ville choisie, et rien sans ville', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  const { prochaine, calculer, horloge } = await import('../priere.js'), loc = { lat: 48.8566, lng: 2.3522, name: 'Paris' }; assert.equal(prochaine({ loc: null, method: 'MWL', asr: 'standard' }), null);
  const p = prochaine({ loc, method: 'MWL', asr: 'standard' }), h = calculer(loc.lat, loc.lng, horloge('Europe/Paris'), 'MWL', 'standard')[p.cle], [a, b] = p.heure.split(':').map(Number);
  assert.ok(Math.abs(a + b / 60 - h) < .01, p.heure);
});
