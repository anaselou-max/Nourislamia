// « Mémoriser » : le calendrier des révisions, la progression gardée sur plusieurs appareils, les mots cachés
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as C from '../memoire-calcul.js';
const lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('un verset su revient après 1, 3, 7, 14, 30, puis toujours 60 jours', () => {
  let x = C.juger(undefined, 'su', 100, 1), j = 100; const ecarts = [];
  for (let i = 0; i < 8; i++) { ecarts.push(x[1] - j); j = x[1]; x = C.juger(x, 'su', j, i + 2); }
  assert.deepEqual(ecarts, [1, 3, 7, 14, 30, 60, 60, 60]); assert.equal(x[3], 100, 'le jour d\'apprentissage ne change pas');
});
test('une hésitation rapproche la révision, un oubli la met au lendemain', () => {
  const x = [3, 100, 1, 50]; assert.equal(C.juger(x, 'hesite', 100, 2)[1], 107); assert.equal(C.juger(x, 'revoir', 100, 2)[1], 101);
  assert.equal(C.juger([0, 100, 1, 99], 'hesite', 100, 2)[1], 101);
});
test('le rythme compte les versets appris aujourd\'hui ; ceux déjà connus n\'en font pas partie', () => {
  const E = C.neuf(); C.connaitre(E, 0, 6, 100, 1); C.ajouter(E, 20, 40, 2); assert.deepEqual(C.nouveaux(E, 100), [20, 21, 22]);
  E.x[20] = C.juger(E.x[20], 'su', 100, 3); assert.deepEqual(C.nouveaux(E, 100), [21, 22]); assert.deepEqual(C.nouveaux(E, 101), [21, 22, 23]);
  E.x[21] = C.juger(null, 'su', 100, 3); E.x[22] = C.juger(null, 'su', 100, 3); assert.deepEqual(C.nouveaux(E, 100), []); assert.equal(C.nouveaux(E, 100, 5).length, 5);
});
test('les versets déjà connus sont révisés dix par jour ; une séance n\'en a jamais plus de trente, les plus en retard d\'abord', () => {
  const E = C.connaitre(C.neuf(), 7, 51, 100, 1); assert.equal(C.aReviser(E, 100).length, 10); assert.equal(C.aReviser(E, 104).length, 45);
  const l = C.lotDuJour(E, 104); assert.equal(l.length, 30); assert.deepEqual(l, C.lotDuJour(E, 104).sort((a, b) => a - b)); assert.ok(!l.includes(51));
});
test('retirer un passage garde les versets d\'un autre passage du programme', () => {
  const E = C.neuf(); C.ajouter(E, 0, 6, 1); C.ajouter(E, 4, 10, 2); for (let r = 0; r < 7; r++) E.x[r] = [1, 100, 3, 90];
  C.retirer(E, '0-6', 9); assert.deepEqual([0, 3, 4, 6].map(r => C.su(E, r)), [false, false, true, true]); assert.deepEqual(C.passages(E).map(p => p.id), ['4-10']);
  C.ajouter(E, 0, 6, 10); assert.equal(C.passages(E).length, 2, 'un passage retiré peut revenir');
});
test('deux appareils : le changement le plus récent l\'emporte, dans les deux sens, effacements compris', () => {
  const a = C.neuf(), b = C.neuf(); C.ajouter(a, 0, 6, 1); C.ajouter(b, 7, 9, 2); a.x[0] = [2, 110, 50, 90]; b.x[0] = [0, 101, 60, 90]; a.x[1] = [-1, 0, 80, 0]; b.x[1] = [1, 100, 70, 90];
  const m = C.fusionner(a, b); assert.deepEqual(C.fusionner(b, a).x, m.x); assert.equal(m.x[0][0], 0); assert.ok(!C.su(m, 1)); assert.equal(C.passages(m).length, 2);
});
test('une progression abîmée n\'entre pas dans l\'app', () => {
  for (const o of [null, 'x', [], { p: 3, x: null }]) assert.deepEqual(C.sain(o), C.neuf());
  const E = C.sain({ p: { a: { d: 5, f: 2, t: 1 }, b: { d: 0, f: 9999, t: 1 }, '1-2': { d: 1, f: 2, t: 1 } }, r: { rythme: 999, fois: 5, t: 1 }, x: { 7000: [1, 1, 1, 1], '<b>': [1, 1, 1, 1], 3: [9, 1, 1, 1], 4: [1, 5, 1, 1], 5: 'x' } });
  assert.deepEqual(Object.keys(E.x), ['4']); assert.deepEqual(Object.keys(E.p), ['1-2']); assert.equal(E.r.rythme, 3); assert.deepEqual(C.sain(JSON.parse(JSON.stringify(E))), E);
});
test('le jour est celui de la personne, pas celui de Londres', () => {
  const tz = process.env.TZ; process.env.TZ = 'Asia/Jakarta'; try { const soir = new Date(2026, 11, 26, 23, 30), matin = new Date(2026, 11, 27, 0, 30); assert.equal(C.jourDe(matin) - C.jourDe(soir), 1); assert.equal(C.dateDe(C.jourDe(soir)).getDate(), 26); } finally { if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz; }
});
test('les 6 236 versets se découpent en mots sans rien perdre, et chaque étape en cache davantage', () => {
  let n = 0, buffer = [];
  for (const f of readdirSync(new URL('../assets/coran/texte', import.meta.url)).sort()) for (const page of JSON.parse(lire('assets/coran/texte/' + f))) for (const ligne of page) if (ligne[0] !== '#' && ligne !== '*') for (const m of ligne.split(' ')) {
    if (!/^[٠-٩]+$/.test(m)) { buffer.push(m); continue; }
    const texte = buffer.join(' '), l = C.mots(texte); buffer = []; n++; assert.equal(l.join(' '), texte); assert.ok(l.length && l.every(x => /[\u0621-\u064a\u0671]/.test(x)), texte);
    const E = C.etapes(l.length, true); assert.equal(E[0], 'ecouter'); if (l.length > 2) assert.ok(0 < C.caches(l.length, 'cache1').length && C.caches(l.length, 'cache1').length < C.caches(l.length, 'cache2').length && C.caches(l.length, 'cache2').length < l.length); assert.equal(C.caches(l.length, 'coeur').length, l.length);
  }
  assert.equal(n, 6236); assert.deepEqual(C.etapes(1, false), ['ecouter', 'coeur']);
});

// ── La garde : un faux navigateur et un faux compte ──
const S = new Map(); globalThis.localStorage = { getItem: k => S.get(k) ?? null, setItem: (k, v) => S.set(k, String(v)), removeItem: k => S.delete(k) };
const G = await import('../memoire-garde.js');
function faux(id) {
  const base = { ligne: null, avant: null };
  const sb = { from: () => { let acte = 'select', corps, si = null; const q = { select() { return q; }, eq(k, v) { if (k === 't') si = v; return q; }, insert(c) { acte = 'insert'; corps = c; return q; }, update(c) { acte = 'update'; corps = c; return q; }, delete() { acte = 'delete'; return q; }, maybeSingle: () => q,
    then(ok) { let r = { data: null }; if (acte === 'select') r.data = base.ligne && structuredClone(base.ligne); else { base.avant?.(); base.avant = null; if (acte === 'insert') { if (base.ligne) r = { error: { code: '23505', message: '' } }; else base.ligne = structuredClone(corps); } else if (acte === 'delete') base.ligne = null; else if (base.ligne && base.ligne.t === si) { Object.assign(base.ligne, structuredClone(corps)); r.data = [{ t: 1 }]; } else r.data = []; } return Promise.resolve(r).then(ok); } }; return q; } };
  globalThis.NourAccount = { acces: async () => ({ sb, id }) }; return base;
}
test('sans accord rien ne part en ligne ; avec, la progression des deux appareils se réunit', async () => {
  S.clear(); S.set('nour_owner', 'u1'); const b = faux('u1'); G.garder(C.ajouter(C.neuf(), 0, 6, 1)); assert.equal(G.nuage(), 0); await assert.doesNotReject(async () => assert.equal(await G.synchroniser(), false)); assert.equal(b.ligne, null);
  assert.equal(await G.choisirNuage(true), true); assert.equal(G.nuage(), 2); assert.ok(!('n' in b.ligne.d));
  b.ligne.d.x[3] = [1, 5, 9, 4]; G.garder(Object.assign(G.lire(), { x: { 2: [0, 5, 9, 4] } })); await G.synchroniser(); assert.deepEqual(Object.keys(b.ligne.d.x), ['2', '3']); assert.deepEqual(Object.keys(G.lire().x), ['2', '3']);
});
test('un autre appareil écrit au même instant : on relit au lieu d\'écraser', async () => {
  const b = faux('u1'); b.ligne = { t: 5, d: { ...C.neuf(), x: { 8: [1, 1, 1, 1] } } }; b.avant = () => { b.ligne.t = 6; b.ligne.d.x[9] = [1, 1, 1, 1]; };
  await G.synchroniser(); assert.ok(b.ligne.d.x[8] && b.ligne.d.x[9] && b.ligne.d.x[2]);
});
test('effacée en ligne depuis un autre appareil, la sauvegarde n\'est pas refaite', async () => {
  const b = faux('u1'); assert.equal(await G.synchroniser(), false); assert.equal(b.ligne, null); assert.equal(G.nuage(), 0); assert.ok(Object.keys(G.lire().x).length);
});
test('déconnexion : jamais de mélange entre deux comptes ; ce qui a été appris sans compte rejoint le compte', async () => {
  await G.partir('u1', {}); S.set('nour_owner', 'u2'); assert.ok(G.vide(G.lire())); assert.ok(S.has('memorisation:u1'), 'non sauvegardée : elle attend le retour du même compte');
  S.delete('nour_owner'); G.garder(C.ajouter(C.neuf(), 50, 51, 1)); S.set('nour_owner', 'u2'); assert.equal(C.passages(G.lire()).length, 1); assert.ok(!S.has('memorisation:'));
  await G.partir('u2', { rendre: true }); S.delete('nour_owner'); assert.equal(C.passages(G.lire()).length, 1);
  await G.partir('u1', { effacer: true }); assert.ok(!S.has('memorisation:u1'));
});
test('la rubrique n\'utilise ni IA, ni micro, ni voix de synthèse ; la table est fermée aux autres comptes', () => {
  const s = lire('memoire.js') + lire('memoire-garde.js'); assert.ok(!/\/api\/|speechSynthesis|getUserMedia|history\./.test(s)); assert.ok(!/[\u0621-\u064a]{3}/.test(lire('memoire.js')), 'aucun texte arabe tapé');
  const q = lire('supabase/008_memoire.sql'); assert.match(q, /enable row level security/); assert.match(q, /revoke all[^;]*anon/); assert.match(q, /on delete cascade/);
  for (const f of ['memoire.js', 'memoire.css', 'memoire-calcul.js', 'memoire-garde.js']) assert.ok(lire('outils/deployer.py').includes(`'${f}'`), f);
});
