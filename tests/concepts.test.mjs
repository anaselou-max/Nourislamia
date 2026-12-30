// Le dictionnaire des concepts et le graphe d'essai : ils aident à chercher et à comparer, ils n'affirment rien. Aucun appel réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const K = await import('../api/_concepts.js'), M = await import('../api/_moteur.js'), { comprendre } = await import('../api/_question.js'), J = JSON.parse(readFileSync('assets/corpus/concepts.json', 'utf8')), noms = q => K.reconnaitre(q).themes.map(t => t.id), lire = f => JSON.parse(readFileSync('docs/qualite/v3/2d/' + f)).questions;
test('chaque concept a son terme, sa racine, sa discipline ; ce qui n\'est pas retrouvé dans les livres le dit ; le statut reste « à relire »', () => {
  assert.match(J.statut, /à relire/); assert.match(J.version, /^\d{4}-\d\d-\d\d\.\d+$/); for (const c of J.concepts) { assert.ok(c.terme && c.discipline && c.formes.every(f => Array.isArray(f.preuves)), c.id); for (const d of c.distincts) assert.ok(d.pourquoi && J.concepts.some(x => x.id === d.id), c.id); } assert.ok(J.concepts.length >= 150);
});
test('la même question en six langues mène au même sujet', () => { for (const [theme, attendu] of [['eclipse', 'eclipse'], ['pluie', 'pluie'], ['linceul', 'linceul'], ['serment', 'serment_vain'], ['veuve', 'veuve'], ['chasse', 'chasse'], ['fruits', 'fruits_verts'], ['ajout', 'mots_ajoutes'], ['memoire', 'memoire']]) for (const x of lire('recherche-langues.json').filter(x => x.theme === theme)) assert.ok(noms(x.q).includes(attendu), `${x.id} : ${noms(x.q)}`); });
test('deux notions proches ne sont pas confondues', () => {
  assert.ok(noms('Un hadith faible, puis-je le partager ?').includes('faible_partager')); assert.ok(!noms('Un hadith faible, puis-je le partager ?').includes('forge_partager')); assert.ok(!noms('Que se passe-t-il quand une femme demande le khul ?').includes('trois_divorces')); assert.deepEqual(noms('Le chat dort sur le canapé'), []); assert.deepEqual(noms('Je suis jeune et je mange beaucoup'), []);
});
test('hors sujet : aucun sujet reconnu', () => { for (const f of ['recherche-langues.json', 'recherche-neuves.json']) for (const x of lire(f).filter(x => !x.pages.length && x.id !== 'nh03')) assert.deepEqual(noms(x.q), [], x.q); });
test('un sujet précis remplace le sujet général, sans perdre le reste de la question', () => {
  const de = q => K.enrichir(comprendre(q), q).sous.map(s => s.sujets[0]); assert.deepEqual(de('Mon chat a bu dans le seau que je réserve à mes ablutions.'), ['chat_eau']); assert.ok(de('Je pars à 200 km ce vendredi : est-ce que je raccourcis mes prières, et suis-je obligé d\'aller à la jumu\'a ?').some(i => /vendredi/.test(i))); assert.deepEqual(K.enrichir(comprendre('Bonjour'), 'Bonjour').sous, comprendre('Bonjour').sous);
});
test('le dictionnaire trouve la page là où les mots seuls échouaient ; éteint, rien ne change', async () => {
  const q = 'Un agriculteur peut-il vendre ses dattes alors qu\'elles sont encore vertes sur l\'arbre ?', avec = await M.documenter({ question: q }), sans = await M.documenter({ question: q, concepts: false }); assert.ok([...avec.passages.keys()].some(k => /^bidayamujtahid\/11:(48|49|5[0-4])$|^malik\/130[2-4]$/.test(k))); assert.equal(sans.passages.size, 0);
});
test('le graphe : chaque relation retrouve ses mots dans son passage, et R10 garde le bon degré au bon récit', async () => {
  const G = await import('../outils/graphe/graphe.mjs'), r = await G.verifierGraphe(); assert.deepEqual(r.filter(x => x.defaut), []); assert.ok(r.every(x => x.statut));
  assert.ok(G.controler('Le récit de la prosternation a été jugé faible par les savants du Hedjaz.').bloquer); assert.ok(!G.controler('Le hadith du baiser a été jugé faible par les savants du Hedjaz.').bloquer); assert.ok(G.controler('Ce récit a été jugé faible par les savants du Hedjaz.', 'recit:prosternation').bloquer);
});
