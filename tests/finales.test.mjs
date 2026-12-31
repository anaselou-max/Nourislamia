// 01B.5 : dernières mentions, points de traduction, et un numéro ne prouve jamais un récit
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { bloc, statut } from '../attributions-hadith.js';
const lu = f => readFileSync(new URL('../' + f, import.meta.url)), J = f => JSON.parse(lu(f)), G = f => JSON.parse(gunzipSync(lu(f))), L = readdirSync(new URL('../assets/livres/textes/', import.meta.url)).map(f => f.slice(0, -5));
test('guides : aucun degré n’est donné au nom d’un éditeur ; sans auteur établi, la fiche le dit', () => {
  const H = Object.entries(J('assets/rites/sources.json').hadiths).filter(([, h]) => h.d); assert.equal(H.length, 12);
  for (const [k, h] of H) { if (h.p) assert.equal(statut(`${h.r}:${h.n}`, h.p), 'A', k); }
  assert.equal(H.filter(([, h]) => !h.p).length, 7);
  for (const l of L) { const u = J(`assets/rites/${l}.json`); assert.ok(u.ui.sansJuge.includes('{d}'), l); assert.ok(!('Darussalam' in u.juges), l); } assert.match(lu('hajj.js').toString(), /u\.sansJuge/);
});
test('accueil : ni chaînes complètes, ni exactitude promises, dans aucune langue', () => { for (const l of L) { const d = J(`langues/${l}.json`).desc; assert.ok(!/complètes|complete transmission|exact|الكاملة|الدقيقة|完整|полными|lengkap|tam rivayet|مکمل|completas|vollständigen/i.test(d), l + ' ' + d); assert.equal((d.match(/<strong>/g) || []).length, 1, l); } });
test('une réserve n’est jamais réduite à une exception ou à une condition, une édition de comparaison n’est pas dite de référence', () => {
  const PIEGE = { fa: /استثنا/, hi: /अपवाद/, bn: /ব্যতিক্রম/, ha: /keɓew/, sw: /sharti/ }; for (const [l, r] of Object.entries(PIEGE)) { const u = J(`assets/livres/textes/${l}.json`), i = J(`assets/imam/textes/${l}.json`); for (const t of [u.avecReserve, u.lireReserve, u.avisReserve, i.reserve]) assert.ok(t && !r.test(t), l + ' ' + t); assert.equal(u.avecReserve, i.reserve); }
  const REF = { fa: /مرجع/, nl: /referentie/, ru: /эталон/, sw: /marejeleo/, en: /reference/ }; for (const [l, r] of Object.entries(REF)) assert.ok(!r.test(J(`assets/livres/textes/${l}.json`).manque.part), l);
});
// Tous les récits dont le texte diffère de celui de la base des degrés sous le même numéro (outils/biblio01b5/correspondance.py). Ces six-là gardent un avis : la page de l'édition, reconnue à son texte et non à son numéro, porte ce jugement.
const LUS = ['tirmidhi:1424~2', 'tirmidhi:1425~2', 'nasai:77~2', 'ibnmajah:2464', 'ibnmajah:2476', 'ibnmajah:2477'];
test('un numéro partagé ne donne à aucun récit le degré d’un autre', () => {
  const C = lu('docs/science/biblio-01b5/donnees/correspondance.csv').toString().split('\n').slice(1).filter(l => /AUTRE RÉCIT|proche|aucun texte/.test(l)).map(l => l.match(/"[^"]*"|[^,]+/g)).filter(l => ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah'].includes(l[0])).map(l => l[0] + ':' + l[1].replace(/"/g, '')); assert.ok(C.length > 200, C.length);
  const avis = {}; for (const b of ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah']) for (const f of readdirSync(new URL(`../assets/livres/${b}/ar/`, import.meta.url))) for (const s of G(`assets/livres/${b}/ar/${f}`)) if (s[1] === 'h') avis[b + ':' + s[0]] = s[5] || [];
  for (const r of C) assert.ok(avis[r], r);
  assert.deepEqual(C.filter(r => avis[r].length).sort(), [...LUS].sort());
  for (const r of LUS) for (const [nom] of avis[r]) assert.notEqual(nom, 'Zubair Ali Zai', r);
  for (const r of ['ibnmajah:2528', 'ibnmajah:2528~2']) { assert.deepEqual(avis[r], []); assert.match(bloc(r, [['Al-Albani', 'Sahih'], ['Zubair Ali Zai', 'Sahih']], { u: J('assets/livres/textes/fr.json'), esc: x => x }), /non établi/); }
});
