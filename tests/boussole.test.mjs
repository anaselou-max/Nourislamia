// La Qibla : relèvement, nord vrai, lecture des capteurs, guidage
import test from 'node:test'; import assert from 'node:assert/strict';
import { champ } from '../magnetisme.js'; import { lireCap, creerConfiance, consigne, court, tour, VUE, GOUTTE } from '../boussole.js'; import { qibla } from '../priere.js';
const proche = (a, b, e, m) => assert.ok(Math.abs(court(a - b)) <= e, `${m ?? ''} ${a} au lieu de ${b}`);

test('déclinaison magnétique : valeurs de contrôle officielles du WMM2025', () => {
  for (const [an, km, lat, lng, h, d] of [[2025, 28, 89, -121, 1504.3, -99.77], [2025, 65, 43, 93, 24300.8, .5], [2025, 51, -33, 109, 21838, -5.49], [2025, 18, 0, 21, 29282.2, 1.29], [2026, 46, -24, -122, 26638.5, 14.01], [2026, 34, -19, 43, 20212.4, -14.98], [2026, 82, -64, 87, 13974.2, -81.74]]) {
    const c = champ(lat, lng, new Date(Date.UTC(an, 0)), km); proche(c.declinaison, d, .01, `${lat},${lng}`); assert.ok(Math.abs(c.horizontale - h) < .2);
  }
});
test('relèvement de la Qibla, depuis le nord vrai', () => {
  for (const [lat, lng, cap] of [[48.8566, 2.3522, 119.16], [40.7128, -74.006, 58.48], [-6.2088, 106.8456, 295.15], [-33.8688, 151.2093, 277.5]]) proche(qibla(lat, lng).cap, cap, .1, `${lat},${lng}`);
});
test('le plus court chemin passe par 0° sans faire le tour', () => { assert.equal(court(1 - 359), 2); assert.equal(court(359 - 1), -2); assert.equal(tour(-10), 350); assert.equal(Math.abs(court(180)), 180); });
test('Android : cap depuis le repère absolu, dans les quatre sens de l’écran', () => {
  const e = (alpha, beta = 0, gamma = 0, absolute = true) => ({ alpha, beta, gamma, absolute });
  proche(lireCap(e(0)).cap, 0, 1e-6); proche(lireCap(e(270)).cap, 90, 1e-6); proche(lireCap(e(270, 40)).cap, 90, 1e-6, 'téléphone relevé'); proche(lireCap(e(0), 90).cap, 90, 1e-6, 'paysage'); proche(lireCap(e(0), 270).cap, 270, 1e-6);
  assert.equal(lireCap(e(10, 80)).etat, 'plat'); assert.equal(lireCap(e(10, 0, 70)).etat, 'plat');
});
test('un angle sans nord connu est refusé', () => { assert.equal(lireCap({ alpha: 90, beta: 0, gamma: 0, absolute: false }), null); assert.equal(lireCap({ alpha: null, beta: null, gamma: null, absolute: true }), null); });
test('iPhone : cap magnétique, refusé quand il est imprécis', () => {
  const e = (webkitCompassHeading, webkitCompassAccuracy, beta = 0) => ({ alpha: 12, beta, gamma: 0, absolute: false, webkitCompassHeading, webkitCompassAccuracy });
  assert.deepEqual(lireCap(e(200, 10)), { etat: 'sur', cap: 200 }); assert.equal(lireCap(e(200, -1)).etat, 'calibre'); assert.equal(lireCap(e(200, 40)).etat, 'calibre'); assert.equal(lireCap(e(-1, 10)).etat, 'calibre');
  assert.equal(lireCap(e(200, 22), 0, 'calibre').etat, 'calibre'); assert.equal(lireCap(e(200, 10, 80)).etat, 'plat'); assert.equal(lireCap(e(200, 10), 90).etat, 'plat');
});
test('consigne : bon côté, et aucun clignotement à la limite', () => {
  assert.equal(consigne(90), 'droite'); assert.equal(consigne(-90), 'gauche'); assert.equal(consigne(12), 'droitePeu'); assert.equal(consigne(-12), 'gauchePeu'); assert.equal(consigne(180), 'demi'); assert.equal(consigne(-2), 'aligned'); assert.equal(consigne(3), 'droitePeu');
  let etat = '', change = 0; for (const x of [1.8, 2.2, 1.9, 3, 4.5, 2.1, 1.7, 4.9]) { const n = consigne(x, etat); if (n !== etat) change++; etat = n; } assert.equal(change, 1); assert.equal(consigne(5.1, 'aligned'), 'droitePeu');
});
test('la version photographique est là, légère, et suit les mêmes réglages de prise de vue', async () => {
  const { stat, readFile } = await import('node:fs/promises'); let total = 0; for (const n of ['photo', 'kaaba', 'verre', 'travertin-creme']) total += (await stat(new URL(`../assets/boussole/${n}.webp`, import.meta.url))).size; assert.ok(total < 420000, `${total} octets`);
  const scene = await readFile(new URL('../scene/boussole.js', import.meta.url), 'utf8'); assert.ok(scene.includes(`SOL = ${String(VUE.socle).replace('-0.', '-.')}`)); assert.match(scene, /vue: \{ fov: FOV, pente: VUE, hauteur, largeur, centre: CENTRE \}/);
});
test('les mots arabes du cadran et de la couronne sont exacts', async () => {
  const { readFile } = await import('node:fs/promises'), lire = f => readFile(new URL(f, import.meta.url), 'utf8'), b = await lire('../boussole.js'), s = await lire('../scene/boussole.js');
  assert.ok(b.includes("ARABE = ['الشمال', 'الشرق', 'الجنوب', 'الغرب']")); assert.deepEqual([...new Set(s.match(/'[\u0600-\u06FF]+'/g))], ["'القبلة'"]);
});
test('le repère de la Qibla est symétrique : sa pointe donne l’angle, sans décalage', () => {
  for (const c of GOUTTE) { const haut = c.reduce((m, p) => p[1] > m[1] ? p : m); assert.ok(Math.abs(haut[0]) < 1e-9); assert.ok(Math.abs(Math.min(...c.map(p => p[0])) + Math.max(...c.map(p => p[0]))) < 1e-3); }
  assert.ok(Math.max(...GOUTTE[0].map(p => p[1])) < .78, 'la pointe reste sur le cadran');
});
// ── Confiance ──
const suite = (c, n, f, t0 = 0) => { let r; for (let i = 0; i < n; i++) r = c.mesurer({ t: t0 + i * 50, ...f(i) }); return r; };
test('confiance : « élevée » seulement si le téléphone annonce une bonne précision et que rien ne la contredit', () => {
  assert.equal(suite(creerConfiance(), 80, () => ({ cap: 90, relatif: 10, precision: 5 })).niveau, 'haute'); assert.equal(suite(creerConfiance(), 80, () => ({ cap: 90, relatif: 10, precision: 15 })).niveau, 'moyenne'); assert.equal(suite(creerConfiance(), 80, () => ({ cap: 90, relatif: 10, precision: 22 })).niveau, 'faible');
  assert.deepEqual(suite(creerConfiance(), 80, () => ({ cap: 90, relatif: 10 })), { niveau: 'moyenne', raison: 'sansPrecision' }, 'Android n’annonce rien : jamais « élevée »');
  assert.deepEqual(suite(creerConfiance(), 80, () => ({ cap: 90, relatif: 10, precision: 5, horizontale: 9000 })), { niveau: 'moyenne', raison: 'champFaible', n: 5 });
});
test('confiance : le cap qui bouge sans que le téléphone tourne trahit un aimant ; tourner le téléphone ne trahit rien', () => {
  const c = creerConfiance(); suite(c, 40, () => ({ cap: 90, relatif: 10, precision: 5 })); assert.equal(suite(c, 20, i => ({ cap: 90 + i * 2, relatif: 10, precision: 5 }), 2000).raison, 'perturbe');
  assert.equal(suite(c, 100, () => ({ cap: 128, relatif: 10, precision: 5 }), 3000).niveau, 'haute', 'le champ redevient stable : la mesure aussi');
  assert.equal(suite(creerConfiance(), 200, i => ({ cap: tour(350 + i * .8), relatif: tour(200 + i * .8), precision: 5 })).niveau, 'haute', 'rotation lente, en passant par le nord');
  // Tour rapide : un cap filtré arrive en retard de 300 ms, sans que rien ne soit troublé
  const angle = i => Math.min(180, Math.max(0, i - 20) * 8), d = creerConfiance(); for (let i = 0; i < 120; i++) assert.notEqual(d.mesurer({ t: i * 50, cap: angle(i - 6), relatif: angle(i), precision: 5 }).raison, 'perturbe', String(i));
});
