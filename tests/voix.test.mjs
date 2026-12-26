// L'écoute du Coran : enchaînement réel des pistes, demandes périmées, pistes absentes, et le registre des enregistrements
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as tic } from 'node:timers/promises';
import { creerLecture, piste, RESPIRATION } from '../coran-voix.js';
const json = f => JSON.parse(readFileSync(new URL('../assets/coran/' + f, import.meta.url), 'utf8')), voix = json('voix.json'), index = json('index.json');
const V = index.sourates.flatMap((s, i) => Array.from({ length: s.v }, (_, a) => ({ s: i + 1, a: a + 1 }))), rang = (s, a) => V.findIndex(v => v.s === s && v.a === a);

function banc(o = {}) {
  const joues = [], audio = { paused: true, ended: false, play() { this.paused = false; this.ended = false; joues.push(this.src); return Promise.resolve(); }, pause() { if (!this.paused) { this.paused = true; this.onpause?.(); } } };
  const etats = [], b = { l: 'fr', joues, audio, etats }; b.L = creerLecture({ audio, verset: r => V[r], adresse: (g, r) => (o.sans?.(g, r) ? null : g === 'ba' ? 'ba' : `${g === 'tr' ? b.l : g} ${V[r].s}:${V[r].a}`), sur: e => etats.push(e), introuvable: async () => true, ...o });
  b.finir = () => { audio.onplaying(); audio.ended = true; audio.paused = true; audio.onended(); }; return b;
}
test('arabe puis traduction : 15:9 en arabe, 15:9 traduit, puis 15:10 ; seule la fin réelle enchaîne', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const b = banc(); b.L.ecouter(rang(15, 9)); assert.deepEqual(b.joues, ['ar 15:9']);
  b.audio.onplaying(); t.mock.timers.tick(60000); assert.equal(b.joues.length, 1); b.finir(); assert.equal(b.L.etat.etat, 'respire'); t.mock.timers.tick(RESPIRATION); assert.deepEqual(b.joues, ['ar 15:9', 'fr 15:9']);
  assert.equal(b.L.etat.r, rang(15, 9)); b.finir(); t.mock.timers.tick(RESPIRATION); assert.deepEqual(b.joues.at(-1), 'ar 15:10');
});
test('la pause attend après la traduction ; continuer passe au verset suivant, réécouter reprend le même', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const b = banc({ pause: true }); b.L.ecouter(rang(15, 9)); b.finir(); t.mock.timers.tick(RESPIRATION); b.finir(); t.mock.timers.tick(60000);
  assert.equal(b.L.etat.etat, 'attente'); assert.equal(b.L.etat.r, rang(15, 9)); assert.equal(b.joues.length, 2); b.L.reecouter(); assert.equal(b.joues.at(-1), 'ar 15:9'); b.finir(); t.mock.timers.tick(RESPIRATION); b.finir(); b.L.basculer(); assert.equal(b.joues.at(-1), 'ar 15:10');
});
test('changer de langue ou de verset pendant un chargement : l\'ancienne piste ne fait plus rien', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const b = banc({ mode: 'tr' }); b.L.ecouter(5); const vieux = { ...b.audio }; b.l = 'en'; b.L.changerEdition(); assert.equal(b.joues.at(-1), 'en ' + `${V[5].s}:${V[5].a}`); const n = b.joues.length;
  for (const k of ['onended', 'onerror', 'onplaying', 'onpause']) vieux[k](); t.mock.timers.tick(5000); assert.equal(b.joues.length, n); assert.equal(b.L.etat.etat, 'charge'); assert.equal(b.L.etat.r, 5);
  const c = banc(); c.L.ecouter(5); c.l = 'en'; c.L.changerEdition(); assert.equal(c.joues.length, 1, 'la récitation en cours continue'); c.finir(); t.mock.timers.tick(RESPIRATION); assert.match(c.joues[1], /^en/);
  const d = banc(); d.L.ecouter(5); d.finir(); d.L.arreter(); t.mock.timers.tick(5000); assert.equal(d.joues.length, 1, 'rien ne part après la fermeture');
});
test('piste absente, réseau muet, erreur : rien d\'autre n\'est joué à la place', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const b = banc({ mode: 'tr', sans: g => g === 'tr' }); b.L.ecouter(3); assert.equal(b.L.etat.etat, 'absent'); assert.deepEqual(b.joues, []); b.L.choisirMode('ar'); assert.equal(b.joues.length, 1);
  const c = banc(); c.L.ecouter(3); t.mock.timers.tick(20000); assert.equal(c.L.etat.etat, 'panne'); c.L.reessayer(); assert.equal(c.joues.length, 2); c.audio.onerror(); await tic(); assert.equal(c.L.etat.etat, 'absent');
  const d = banc({ introuvable: () => Promise.reject(new Error('hors ligne')) }); d.L.ecouter(3); d.audio.onerror(); await tic(); assert.equal(d.L.etat.etat, 'panne');
});
test('pause et reprise, même pendant la respiration ; une interruption du téléphone met en pause', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const b = banc(); b.L.ecouter(3); b.audio.onplaying(); b.audio.pause(); assert.equal(b.L.etat.etat, 'pause'); b.L.basculer(); assert.equal(b.joues.length, 2); b.finir(); b.L.basculer(); assert.equal(b.L.etat.etat, 'pause'); t.mock.timers.tick(9000); assert.equal(b.joues.length, 2); b.L.basculer(); assert.match(b.joues.at(-1), /^fr/);
});
test('la basmala s\'entend à l\'arrivée dans une sourate, jamais deux fois en 1, jamais en 9 ; le livre finit en 114:6', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const b = banc({ mode: 'ar' }), suite = (s, a) => { b.L.ecouter(rang(s, a)); b.finir(); t.mock.timers.tick(RESPIRATION); return b.joues.at(-1); };
  assert.equal(suite(1, 7), 'ba'); b.finir(); t.mock.timers.tick(RESPIRATION); assert.equal(b.joues.at(-1), 'ar 2:1'); assert.equal(suite(8, 75), 'ar 9:1'); b.L.ecouter(rang(114, 6)); b.finir(); assert.equal(b.L.etat.etat, 'fin'); assert.equal(rang(114, 6), 6235);
});
test('le registre : l\'édition exacte affichée, sa version, une source, et rien pour les langues sans enregistrement', () => {
  const v = { s: 15, a: 9 }; assert.equal(piste(voix, 'ar', v), 'https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/015009.mp3'); assert.equal(voix.recitation.id, 6);
  assert.deepEqual(Object.keys(voix.traductions).sort(), ['en', 'fa', 'fr', 'nl', 'pt', 'ur-jalandhari', 'zh-Hans']);
  for (const [l, t] of Object.entries(voix.traductions)) { const e = index.traductions[l] || voix.directes[l]; assert.equal(t.cle, e.cle, l); assert.equal(t.version, e.version, l + ' : relancer node outils/coran/voix.mjs'); assert.ok(piste(voix, 'tr', v, l, e).startsWith('https://') && t.source && t.verifie, l); assert.ok(t.absents.length < 5); assert.equal(piste(voix, 'tr', v, l, { ...e, version: '0' }), null); }
  assert.equal(piste(voix, 'tr', { s: 82, a: 11 }, 'en', index.traductions.en), null); for (const l of ['de', 'es', 'nqo', 'ur', 'ar']) assert.equal(piste(voix, 'tr', v, l, index.traductions[l]), null, l);
});
test('une édition lue en direct n\'est jamais rangée dans le dépôt, et ne remplace pas l\'édition de la langue', () => {
  const d = voix.directes['ur-jalandhari']; assert.equal(d.ressource, 234); assert.equal(d.langue, 'ur'); assert.ok(d.nom && d.source && d.lien.includes('{s}')); assert.ok(!index.traductions['ur-jalandhari'] && !index.empreintes['ur-jalandhari']); assert.equal(index.traductions.ur.cle, 'urdu_junagarhi');
});
test('les éditions lues en direct attendent le sommaire : le registre des voix peut arriver le premier', async () => {
  const { readFile } = await import('node:fs/promises'), code = await readFile(new URL('../coran.js', import.meta.url), 'utf8');
  assert.match(code, /const sons = .*Promise\.all\(\[lire\('voix\.json'\), donnees\(\)\]\).*ajouterDirectes\(\)/);
});
test('la traduction du Coran suit la langue de l\'app : un autre choix est noté avec la langue où il a été fait', async () => {
  const { readFile } = await import('node:fs/promises'), code = await readFile(new URL('../coran.js', import.meta.url), 'utf8');
  assert.match(code, /langueTrad = \(\) => \[garder\.pour === langue && garder\.l, N\.LANGUES\[langue\]\.coran\]/); assert.equal((code.match(/noter\(\{ l: /g) || []).length, (code.match(/noter\(\{ l: [^}]+, pour: langue \}\)/g) || []).length);
});
