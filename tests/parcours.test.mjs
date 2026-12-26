// Le parcours commun (index.html) : « Retour » défait un seul pas, et l'historique du navigateur suit
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const code = readFileSync(new URL('../index.html', import.meta.url), 'utf8').split('/*<parcours>*/')[1].split('/*</parcours>*/')[0];
const attendre = () => new Promise(ok => setTimeout(ok, 15));
function navigateur(etats = [null], garde = '[]') {
  let i = etats.length - 1, entendre; const boite = { nour_parcours: garde };
  const history = { get state() { return etats[i]; }, pushState(e) { etats.length = i + 1; etats.push(e); i++; }, go(n) { setTimeout(() => { i = Math.max(0, Math.min(etats.length - 1, i + n)); entendre(); }, 2); } };
  const P = new Function('window', 'history', 'sessionStorage', 'addEventListener', code + ';return Parcours;')({}, history, { setItem: (k, v) => { boite[k] = v; }, getItem: k => boite[k] }, (_, f) => { entendre = f; });
  return { P, history, boite, ou: () => i };
}

test('le retour du téléphone et celui de l’app défont un pas à la fois, dans l’ordre', async () => {
  const { P, history, ou } = navigateur(), faits = [];
  for (const n of ['a', 'b', 'c']) P.ouvrir({ defaire: () => faits.push(n) });
  assert.equal(ou(), 3);
  history.go(-1); await attendre(); assert.deepEqual(faits, ['c']);
  P.reculer(); assert.deepEqual(faits, ['c', 'b']); await attendre(); assert.equal(ou(), 1);
  history.go(-1); await attendre(); assert.deepEqual(faits, ['c', 'b', 'a']); assert.equal(ou(), 0);
});

test('fermer un écran puis en ouvrir un autre prend la même place ; fermer une rubrique emporte ses pas', async () => {
  const { P, ou } = navigateur(), menu = P.ouvrir({});
  P.retirer(menu); const r = P.ouvrir({ d: { k: 'imam' } }); await attendre(); assert.equal(ou(), 1);
  P.ouvrir({}); P.ouvrir({}); P.retirer(r); await attendre(); assert.equal(ou(), 0);
  P.retirer(r); await attendre(); assert.equal(ou(), 0);
});

test('un écran ouvert depuis la colonne y ramène, par « Retour » comme en le fermant ; pas si un autre prend sa place', async () => {
  const { P, ou } = navigateur(); let vu = 0; P.ouvrir({ retour: () => vu++ });
  P.ouvrir({}); P.reculer(); await attendre(); assert.equal(vu, 1);
  const r = P.ouvrir({}); P.ouvrir({}); P.retirer(r); await attendre(); assert.equal(vu, 2);
  const f = P.ouvrir({}); P.retirer(f); P.ouvrir({}); await attendre(); assert.equal(vu, 2); assert.equal(ou(), 2);
});

test('« Suivant » du navigateur ne crée pas de retour vide, et un retour pendant une fermeture n’est pas perdu', async () => {
  const { P, history, ou } = navigateur(), faits = [];
  P.ouvrir({ defaire: () => faits.push('a') }); P.ouvrir({ defaire: () => faits.push('b') });
  history.go(-1); await attendre(); history.go(1); await attendre(); await attendre(); assert.equal(ou(), 1);
  history.go(-1); await attendre(); assert.deepEqual(faits, ['b', 'a']); assert.equal(ou(), 0);
});

test('après un rechargement, les pas ne sont rendus que s’ils correspondent à l’historique', () => {
  const l = JSON.stringify([{ k: 'imam' }, { s: 1 }]);
  assert.equal(navigateur([null, { nour: 1 }, { nour: 2 }], l).P.gardes().length, 2);
  assert.equal(navigateur([null], l).P.gardes().length, 0);
  assert.equal(navigateur([null], 'abîmé').P.gardes().length, 0);
});
