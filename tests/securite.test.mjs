// Ce qui protège l'app et ses lecteurs : en-têtes, retour des données du compte, compteurs, mode sans connexion
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('chaque page porte une politique de sécurité stricte', () => {
  const h = Object.fromEntries(JSON.parse(lire('vercel.json')).headers.find(x => x.source === '/(.*)').headers.map(x => [x.key, x.value])), c = h['Content-Security-Policy'];
  assert.match(c, /default-src 'none'/); assert.match(c, /frame-ancestors 'none'/); assert.match(c, /base-uri 'none'/);
  const s = /script-src ([^;]*)/.exec(c)[1]; assert.ok(!/unsafe|https?:|\*/.test(s), s);
  assert.equal(h['X-Content-Type-Options'], 'nosniff');
  // Toute adresse appelée par la page est autorisée
  for (const f of ['priere.js', 'coran.js']) for (const [, u] of lire(f).matchAll(/fetch\([`'"](https:\/\/[a-z.-]+)/g)) assert.ok(c.includes(u), u);
  for (const u of new Set(lire('assets/coran/voix.json').match(/https:\/\/[a-z.-]+/g))) if (/audio|everyayah|d\.quranenc/.test(u)) assert.ok(c.includes(u), u);
  assert.ok(!/\son(click|load|error)=/.test(lire('index.html').replace(/<script>[\s\S]*?<\/script>/g, '')));
});
test('un prêche reçu du compte n\'entre que sous une forme connue', async () => {
  globalThis.localStorage ??= { getItem: () => null }; const { sain } = await import('../imam-garde.js');
  assert.ok(sain({ id: 'mb1x9k2abc', d: { lang: 'zh-Hans', corps: {} } })); assert.ok(sain({ id: 'abc', d: null }));
  for (const x of [{ id: '"><img src=x>', d: null }, { id: 'a', d: { lang: '"><b>', corps: {} } }, { id: 'a', d: { lang: 'fr' } }]) assert.ok(!sain(x));
});
test('une seule boîte, un seul compteur ; les traductions ne coupent pas les questions', async () => {
  process.env.SUPABASE_SECRET_KEY ||= 'x'; const { regles } = await import('../api/_quota.js'), cle = email => regles({ mode: 'chat', email })[1].cle;
  assert.equal(cle('Nom.Test+1@gmail.com'), cle('nomtest@gmail.com')); assert.equal(cle('a+x@site.fr'), cle('a@site.fr')); assert.notEqual(cle('a.b@site.fr'), cle('ab@site.fr'));
  assert.notEqual(regles({ mode: 'translate', ip: '1.1.1.1' })[2].cle, regles({ mode: 'chat', ip: '1.1.1.1' })[2].cle);
});
test('l\'app s\'installe et s\'ouvre sans connexion, sans jamais copier une réponse du serveur', () => {
  const m = JSON.parse(lire('manifest.webmanifest')); for (const i of m.icons) assert.ok(existsSync(new URL('..' + i.src, import.meta.url)));
  assert.match(lire('sw.js'), /SANS = \/\\\/\(api\|/); assert.match(lire('outils/deployer.py'), /'manifest\.webmanifest'/);
});
test('un texte fait pour bloquer le PDF est traité tout de suite', async () => {
  await import('../export.js'); const t = Date.now();
  for (const x of ['«' + ' '.repeat(80000) + 'x', '# a' + ' '.repeat(80000) + 'x', '# ' + '#'.repeat(80000) + 'x']) globalThis.nourDocument({ hist: [{ role: 'assistant', content: x }], L: { dir: 'ltr' }, lang: 'fr', date: '', iso: '', css: '', entete: '', rosace: '', imprime: false });
  assert.ok(Date.now() - t < 1000);
});
