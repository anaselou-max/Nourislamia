// Contrôle documentaire de l'audit BIBLIO 01 : les registres disent ce que contient vraiment la bibliothèque.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync, readdirSync } from 'node:fs';
const R = new URL('../', import.meta.url), D = 'docs/science/biblio-01/', lis = f => JSON.parse(readFileSync(new URL(f, R), 'utf8')), O = lis(D + 'donnees/ouvrages.json');
test('les 75 ouvrages, leur texte et leur nombre de passages suivent le registre de l’app', () => {
  const reg = lis('assets/livres/registre.json'), textes = O.filter(o => o.texte_present === 'oui');
  assert.equal(O.length, 75); assert.equal(new Set(O.map(o => o.identifiant)).size, 75);
  assert.deepEqual(textes.map(o => o.identifiant).sort(), Object.keys(reg.editions).sort());
  assert.equal(O.length - textes.length, reg.externes.length);
});
test('aucun livre n’est dit vérifié, ni contrôlé par une personne, sans preuve', () => {
  for (const o of O) { assert.notEqual(o.statut, 1, o.identifiant); assert.equal(o.controle_humain, 'aucun'); assert.ok(o.lacunes && o.statut_en_clair); }
});
test('la bibliothèque cible : 10, 25 et 50, chaque titre justifié, pas plus de 400', () => {
  const B = lis(D + 'donnees/bibliotheque-cible.json'), n = r => B.filter(x => x.rang === r).length;
  assert.deepEqual([n('10 urgents'), n('25 utiles'), n('50 suivants')], [10, 25, 50]); assert.ok(B.length <= 400);
  for (const x of B) assert.ok(x.raison && x.droits && 'ABCD'.includes(x.niveau), x.titre);
  assert.equal(new Set(B.map(x => x.titre + '|' + x.auteur)).size, B.length);
});
test('trente disciplines, et des preuves universitaires avec page et lien', () => {
  assert.equal(lis(D + 'donnees/disciplines.json').length, 30);
  for (const u of lis(D + 'donnees/universites.json')) assert.ok(u.page && /^https:\/\//.test(u.url) && u.statut, u.ouvrage);
});
test('les quinze documents existent, leurs liens internes aussi, et aucun email n’y figure', () => {
  const F = readdirSync(new URL(D, R)).filter(f => /^\d\d_.*\.md$/.test(f)); assert.equal(F.length, 15);
  for (const f of [...F, 'README.md']) { const t = readFileSync(new URL(D + f, R), 'utf8'); assert.doesNotMatch(t, /@@|[\w.]+@[\w-]+\.\w/); if (f !== 'README.md') assert.match(t, /Aucune validation humaine/);
    for (const [, l] of t.matchAll(/\]\((?!https?:)([^)#]+)\)/g)) assert.ok(existsSync(new URL(D + l, R)), f + ' → ' + l); }
});
