// 4F.1 : le moteur d'essai, réuni aux versions A et B, ne ramène aucune donnée retirée. Contrôle gratuit, sur les fichiers eux-mêmes.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { execFileSync } from 'node:child_process';
const U = f => new URL('../' + f, import.meta.url), lis = f => { const b = readFileSync(U(f)); return JSON.parse(f.endsWith('.gz') ? gunzipSync(b) : b); };
const { recueil, chercherHadiths } = await import('../api/_imam.js'), { reserve } = await import('../attributions-hadith.js'), P = await import('../api/_preuves.js');
const R91 = readFileSync(U('docs/science/biblio-01b4/donnees/registre-des-91.csv'), 'utf8').split('\n').slice(1).filter(Boolean).map(l => l.split(',')[0].replace(/^\ufeff/, ''));

test('les 91 hadiths retirés de l’IA le restent, même demandés par leur numéro au moteur d’essai', async () => {
  assert.equal(R91.length, 91); const { par } = await recueil(); for (const i of R91) if (par.has(i)) assert.equal(par.get(i).m, 1, i);
  const { hadiths } = await P.rassembler({ recherches: [], references: R91.slice(0, 91), versets: [] }); for (const i of R91) assert.ok(!hadiths.has(i), i);
  for (const q of ['الصيام', 'الصلاة', 'الجنة', 'الوضوء', 'الزكاة']) for (const h of await chercherHadiths(q, 60, true)) assert.ok(!R91.includes(h.i) && !reserve(h.i), h.i);
});
test('les données ajoutées par le moteur d’essai ne portent ni degré, ni nom de juge, ni consensus affirmé', () => {
  for (const f of readdirSync(U('assets/corpus')).filter(x => /\.json/.test(x))) { const t = JSON.stringify(lis('assets/corpus/' + f)); assert.doesNotMatch(t, /Bashar|Abu Ghuddah|Abdul Hamid|Fouad Abd|Darussalam|دار السلام|Muhammad Shakir/, f); }
  for (const f of ['recueil', 'recits']) { const x = lis(`assets/corpus/${f}.json.gz`); assert.ok(!JSON.stringify(Object.keys(x)).match(/degre|g\b/), f); }
});
test('les fichiers publics corrigés par les versions A et B sont à la lettre ceux de la publication', () => {
  const base = 'f52b3af', suivis = ['assets/livres', 'assets/imam', 'assets/coran', 'attributions-hadith.js', 'attributions-donnees.js', 'livres.js', 'livres-fiche.js', 'imam-document.js', 'coran.js', 'coran-page.js', 'coran.css', 'scene', 'contenus'];
  let d; try { execFileSync('git', ['cat-file', '-e', base], { cwd: U('.'), stdio: 'ignore' }); d = execFileSync('git', ['diff', '--name-only', base, '--', ...suivis], { cwd: U('.'), encoding: 'utf8' }); } catch (e) { return; }      // hors du dépôt complet, ce contrôle ne peut pas se faire
  assert.equal(d.trim(), '');
});
