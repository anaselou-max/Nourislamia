import test from 'node:test';
import assert from 'node:assert/strict';
import { nettoyer, definir, SCHEMA, CONSIGNE } from '../api/_planificateur.js';

const brut = { intention: 'définir', sous_discipline: 'types de transmission', concepts: [{ nom: 'transmission entre pairs', arabe: 'المدبج', role: 'principal' }], faits: ['deux savants du même âge'], manquants: [], hypotheses: ['la question porte sur la science du hadith'], variantes: ['رواية الأقران'], ouvrages: ['ibnsalah', 'livre-inconnu'], contraires: ['غير المدبج'], clarifier: '' };

test('un concept proposé par l’IA reste une hypothèse', () => {
  const p = nettoyer(brut); assert.equal(p.concepts[0].statut, 'hypothèse'); assert.equal(p.concepts[0].arabe, 'المدبج'); assert.equal(p.valide, undefined);
});
test('un ouvrage que l’app n’a pas est retiré, et compté', () => {
  const p = nettoyer(brut); assert.deepEqual(p.ouvrages, ['ibnsalah']); assert.ok(p.retires.some(x => x.champ === 'ouvrages'));
});
test('aucune référence fabriquée ne passe, dans aucun champ', () => {
  for (const x of ['Sahih al-Bukhari 1423', 'رواه البخاري 1423', 'https://exemple.org/x', 'tome 3, page 45', 'ج3 ص45', '[[h:bukhari:1]]', 'n° 512']) {
    const p = nettoyer({ ...brut, variantes: [x], contraires: [x], faits: [x], hypotheses: [x], concepts: [{ nom: x, arabe: 'المدبج', role: 'principal' }] });
    assert.equal(p.variantes.length + p.contraires.length + p.hypotheses.length + p.concepts.length, 0, x);
  }
});
test('un nombre donné par le lecteur reste un fait', () => assert.deepEqual(nettoyer({ ...brut, faits: ['il reste six jours, 120 km'] }).faits, ['il reste six jours, 120 km']));
test('le plan ne donne pas de règle religieuse', () => {
  for (const x of ['il est obligatoire de refaire la prière', "c'est haram", 'it is permissible to eat', 'يجب عليه القضاء', 'لا يجوز له ذلك']) assert.equal(nettoyer({ ...brut, hypotheses: [x] }).hypotheses.length, 0, x);
});
test('demander si une chose est permise n’est pas une règle', () => assert.equal(nettoyer({ ...brut, hypotheses: ['le lecteur demande si cela est permis'] }).hypotheses.length, 1));
test('une réponse illisible donne un plan vide, sans arrêter la recherche', () => { for (const x of [null, undefined, 'texte', { concepts: 'x', faits: 3 }]) assert.deepEqual(nettoyer(x).concepts, []); });
test('le schéma et la consigne vont ensemble', () => { for (const k of Object.keys(SCHEMA)) assert.ok(CONSIGNE.includes(k), k); });
test('un mot absent du dictionnaire : sa définition est cherchée dans les livres', async () => {
  const d = await definir(nettoyer(brut)); assert.equal(d.length, 1); assert.equal(d[0].terme, 'المدبج'); assert.equal(d[0].etat, 'définition lue dans un livre'); assert.ok(['ibnsalah/364', 'nukhba/18'].includes(d[0].passage)); assert.ok(d[0].mots.length > 5);
});
test('un mot qu’aucun livre ne définit : on le dit, rien n’est inventé', async () => {
  const d = await definir(nettoyer({ ...brut, concepts: [{ nom: 'terme inventé', arabe: 'الزغبطوش', role: 'principal' }] })); assert.equal(d[0].etat, 'aucune définition trouvée'); assert.equal(d[0].passage, null);
});
const PLAN_B1 = { recherches: [], sous_questions: [{ texte: 'nom de cette transmission', discipline: 'mustalah', recherches: ['رواية بعضهم عن بعض'] }] };
test('éteint : le plan ne change rien au dossier', async () => {
  const { documenter } = await import('../api/_moteur.js'), q = 'Two scholars pass on reports from each other, is there a name?';
  const a = await documenter({ question: q, plan: PLAN_B1 }), b = await documenter({ question: q, plan: { ...PLAN_B1, etude: nettoyer(brut) } }); assert.deepEqual([...a.passages.keys()], [...b.passages.keys()]); assert.equal(b.definitions, undefined);
});
test('allumé : la définition lue dans le livre entre dans le dossier, avec le statut du terme', async () => {
  const { documenter, dossier } = await import('../api/_moteur.js'), D = await documenter({ question: 'Two scholars pass on reports from each other, is there a name?', plan: { ...PLAN_B1, etude: nettoyer(brut) }, planifie: true });
  assert.ok(D.passages.has('ibnsalah/364') || D.passages.has('nukhba/18')); assert.equal(D.definitions[0].etat, 'définition lue dans un livre'); const t = dossier(D); assert.match(t, /proposé par une IA/); assert.match(t, /المدبج/);
});
test('allumé : un terme sans définition est dit tel quel dans le dossier', async () => {
  const { documenter, dossier } = await import('../api/_moteur.js'), D = await documenter({ question: 'Que veut dire ce terme ?', plan: { ...PLAN_B1, etude: nettoyer({ ...brut, concepts: [{ nom: 'x', arabe: 'الزغبطوش', role: 'principal' }], variantes: [] }) }, planifie: true }); assert.match(dossier(D), /aucune définition trouvée/);
});
test('le réglage reste éteint en production', async () => {
  const { planifie } = await import('../api/_niveaux.js'), e = { ...process.env }; Object.assign(process.env, { NOUR_PHASE2: '1', NOUR_PLAN: '1', VERCEL_ENV: 'production' }); assert.equal(planifie(), false); process.env.VERCEL_ENV = 'preview'; assert.equal(planifie(), true); delete process.env.NOUR_PLAN; assert.equal(planifie(), false); process.env = e;
});
test('définition : le chapitre que l’auteur consacre au terme passe avant une phrase au hasard', async () => {
  const { definir, nettoyer } = await import('../api/_planificateur.js'), C = await import('../api/_corpus.js'), L = await C.livre('ibnsalah');
  for (const t of ['المرفوع', 'المرسل', 'المنقطع']) { const [r] = await definir(nettoyer({ concepts: [{ nom: 'terme', arabe: t, role: 'principal' }] })); assert.match(r.passage || '', /^(?:ibnsalah|nukhba)\//, t); assert.match(r.u.titre, new RegExp(t), t); }
});
test('définition : seuls les livres désignés par le plan sont lus', async () => { const { definir, nettoyer } = await import('../api/_planificateur.js'); const [r] = await definir(nettoyer({ concepts: [{ nom: 'narrateur', arabe: 'الراوي', role: 'principal' }], ouvrages: ['ibnsalah', 'nukhba'] })); assert.ok(!r.passage?.startsWith('bidaya')); });

// ── PLAN COMPLET ── phase 3C : un appel dédié, en version d'essai seulement
const complet = { ...brut, langue: 'fr', discipline: 'mustalah', situation: '', premisse: '', recent: false, sous_questions: [{ texte: 'nom de cette transmission', recherches: ['رواية القرين عن القرين', 'nom en français'] }], expressions: ['رواية الأقران'], conditions: ['شرط المدبج'], exceptions: ['غير المدبج'] };
test('plan complet : les dix-huit rubriques demandées, et la consigne les explique toutes', async () => {
  const { COMPLET, CONSIGNE_COMPLETE } = await import('../api/_planificateur.js'), k = Object.keys(COMPLET.properties);
  for (const x of ['langue', 'intention', 'discipline', 'sous_discipline', 'concepts', 'situation', 'faits', 'manquants', 'hypotheses', 'premisse', 'recent', 'sous_questions', 'expressions', 'variantes', 'ouvrages', 'conditions', 'exceptions', 'contraires', 'clarifier']) { assert.ok(k.includes(x), x); assert.ok(CONSIGNE_COMPLETE.includes(x), x); } assert.deepEqual(COMPLET.required, k);
});
test('plan complet : une recherche qui n’est pas en arabe, une règle ou une référence est retirée', async () => {
  const { nettoyerComplet } = await import('../api/_planificateur.js'), p = nettoyerComplet({ ...complet, expressions: ['رواية الأقران', 'رواه البخاري 1423'], situation: 'il est obligatoire de refaire' });
  assert.deepEqual(p.sous_questions[0].recherches, ['رواية القرين عن القرين']); assert.deepEqual(p.expressions, ['رواية الأقران']); assert.equal(p.situation, ''); assert.equal(p.concepts[0].statut, 'hypothèse'); assert.equal(p.retires.length, 4);
});
test('plan complet : ce que le lecteur tient pour vrai est gardé à part, comme une chose à vérifier', async () => {
  const { nettoyerComplet } = await import('../api/_planificateur.js'); assert.equal(nettoyerComplet({ ...complet, premisse: 'tous les savants disent que c’est interdit' }).premisse, 'tous les savants disent que c’est interdit');
});
test('plan complet : une réponse illisible donne un plan vide', async () => { const { nettoyerComplet } = await import('../api/_planificateur.js'); for (const x of [null, 'texte', { sous_questions: 'x' }]) assert.deepEqual(nettoyerComplet(x).sous_questions, []); });
test('les recherches du plan : le sujet pèse 1, ses voisins la moitié, sans répétition', async () => {
  const { nettoyerComplet, demandes } = await import('../api/_planificateur.js'), d = demandes(nettoyerComplet(complet)), poids = Object.fromEntries(d.map(x => [x.q, x.poids]));
  assert.deepEqual(poids, { 'رواية القرين عن القرين': 1, 'رواية الأقران': 1, 'المدبج': 1, 'شرط المدبج': .5, 'غير المدبج': .5 });
});
