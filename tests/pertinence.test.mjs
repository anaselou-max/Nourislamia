import test from 'node:test';
import assert from 'node:assert/strict';
import { NIVEAUX, controler, sujetsDe, ABSENCE, soutien } from '../api/_pertinence.js';
import { adaptative, ETAPES } from '../api/_recherche.js';

const plan = { concepts: [{ nom: 'prière de l’éclipse', arabe: 'صلاة الكسوف', role: 'principal' }], variantes: ['صلاة الخسوف'], expressions: [], sous_questions: [{ texte: '', recherches: ['صفة صلاة الكسوف'] }], conditions: [], exceptions: ['الكسوف في وقت النهي'], contraires: [], premisse: '', recent: false };
const P = (t, o = {}) => ({ cle: 'malik/1', livre: 'malik', titre: '', t, natures: ['commentaire'], ...o });

test('cinq niveaux ; le programme s’arrête au quatrième, le cinquième demande une personne', () => { assert.deepEqual(Object.keys(NIVEAUX), ['1', '2', '3', '4', '5']); assert.match(NIVEAUX[5], /personne/); });
test('une grande ressemblance sans le sujet reste au niveau 2 : ce n’est pas une preuve', () => { const r = controler(P('صلاة الاستسقاء ركعتان'), { plan, proximite: .99 }); assert.equal(r.niveau, 2); assert.equal(r.garde, false); assert.ok(r.manque.includes('sujet')); });
test('le sujet nommé et une ressemblance suffisante : niveau 3', () => { const r = controler(P('صلاة الكسوف سنة، ركعتان في كل ركعة ركوعان'), { plan, proximite: .6 }); assert.equal(r.niveau, 3); assert.equal(r.garde, true); });
test('le sujet nommé en passant, sans ressemblance ni mots de la recherche : écarté', () => assert.equal(controler(P('ومثله الخسوف'), { plan: { ...plan, concepts: [{ arabe: 'الخسوف', role: 'principal' }] }, proximite: .2 }).garde, false));
test('sans aucun signe, le passage est seulement retrouvé', () => assert.equal(controler(P('البيع جائز'), { plan, proximite: .1 }).niveau, 1));
test('le niveau 4 vaut pour une affirmation précise, jamais pour la question entière', () => {
  const t = 'واتفقوا على أن صلاة الكسوف سنة', p = P(t); assert.equal(controler(p, { plan, proximite: .9 }).niveau, 3); assert.equal(soutien(p, { mots: 'صلاة الكسوف سنة', jugement: 'conseille' }).niveau, 4); assert.equal(soutien(p, { mots: 'صلاة الكسوف واجبة', jugement: 'oblige' }).niveau, 3);
  assert.equal(soutien(P('صلاة الكسوف ليست واجبة'), { mots: 'صلاة الكسوف واجبة', jugement: 'oblige' }).contredit, true);
});
test('une exception ou une condition écrite dans le passage est signalée, pas effacée', () => { const r = controler(P('صلاة الكسوف سنة إلا أن تكون في وقت النهي إذا طلعت الشمس'), { plan, proximite: .7 }); assert.ok(r.signes.includes('exception')); assert.ok(r.signes.includes('condition')); });
test('un avis n’est pas une parole du Prophète ﷺ : la nature suit le passage', () => { assert.equal(controler(P('صلاة الكسوف', { natures: ['avis'] }), { plan, proximite: .7 }).nature, 'avis'); });
test('sans provenance, un passage ne passe jamais', () => assert.equal(controler(P('صلاة الكسوف سنة', { cle: '' }), { plan, proximite: .9 }).garde, false));
test('une formulation célèbre absente du passage n’est pas dite retrouvée', () => { const o = { plan: { ...plan, citation: 'إن الشمس والقمر آيتان من آيات الله' }, proximite: .7 }; assert.equal(controler(P('صلاة الكسوف سنة'), o).formulation, false); assert.equal(controler(P('صلاة الكسوف: إن الشمس والقمر آيتان من آيات الله'), o).formulation, true); });
test('rien dans nos livres ne veut pas dire rien dans l’islam', () => { assert.match(ABSENCE, /livres consultés/); assert.match(ABSENCE, /ne veut pas dire/); });
test('les sujets viennent des concepts principaux et des variantes', () => assert.deepEqual(sujetsDe(plan), ['صلاة الكسوف', 'صلاة الخسوف']));

const livres = ['malik', 'bidayamujtahid'];
test('cinq étapes, chacune mesurée, aucune boucle, aucun appel à une IA', async () => { const vrai = globalThis.fetch; let n = 0; globalThis.fetch = async () => { n++; throw new Error('non'); }; try { const r = await adaptative({ question: 'Prière pendant l’éclipse ?', plan, livres }); assert.deepEqual(r.etapes.map(e => e.nom), ETAPES); for (const e of r.etapes) assert.ok(Number.isFinite(e.ms) && e.etat); assert.equal(n, 0); assert.ok(r.dossier.preuves.length); assert.ok(r.dossier.preuves.every(p => p.niveau >= 3 && p.cle && p.t)); } finally { globalThis.fetch = vrai; } });
test('une étape s’éteint, les autres continuent', async () => { const r = await adaptative({ question: 'x', plan, livres, eteintes: ['conditions'] }); assert.equal(r.etapes[3].etat, 'éteinte'); assert.ok(r.dossier.preuves.length); const s = await adaptative({ question: 'x', plan, livres, eteintes: ['mots'] }); assert.equal(s.etapes[0].etat, 'éteinte'); });
test('le sens absent ou en panne est dit, la recherche continue', async () => { const r = await adaptative({ question: 'x', plan, livres, sens: async () => { throw new Error('panne'); } }); assert.equal(r.etapes[1].etat, 'en panne'); assert.ok(r.dossier.preuves.length); assert.equal((await adaptative({ question: 'x', plan, livres })).etapes[1].etat, 'absente'); });
test('un passage trouvé par le sens seul passe le même contrôle que les autres', async () => { const r = await adaptative({ question: 'x', plan, livres, eteintes: ['mots', 'conditions'], sens: async () => [{ cle: 'malik/2', proximite: .99 }] }); assert.equal(r.dossier.preuves.length, 0); assert.equal(r.dossier.ecartes[0].niveau, 2); assert.equal(r.dossier.absence, ABSENCE); });
test('un sujet sans aucun passage : le dossier est vide et le dit, il ne remplit pas', async () => { const r = await adaptative({ question: 'x', plan: { ...plan, concepts: [{ arabe: 'العملات الرقمية', role: 'principal' }], variantes: ['البيتكوين'], sous_questions: [{ texte: 'monnaie numérique', recherches: ['حكم البيتكوين'] }], exceptions: [] }, livres }); assert.equal(r.dossier.preuves.length, 0); assert.ok(r.dossier.manques.length); });
test('les demandes sont bornées', async () => { const r = await adaptative({ question: 'x', livres, plan: { ...plan, expressions: Array.from({ length: 80 }, (_, i) => 'صلاة ' + 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'[i % 27].repeat(3)) } }); assert.ok(r.etapes[0].demandes <= 24); });
test('le sens : la question compte double, et chaque passage garde sa proximité avec la question', async () => {
  const { parSens } = await import('../api/_recherche.js'), T = { q: [1, 0], a: [0, 1] }, index = [['malik/1', [1, 0]], ['malik/2', [0, 1]], ['malik/3', [.7, .7]]];
  const r = await parSens(['q', 'a'], [2, 1], { livres: ['malik'], plonger: async l => l.map(x => T[x]), chercher: async (v, { max }) => index.map(([cle, w]) => ({ cle, proximite: v[0] * w[0] + v[1] * w[1] })).sort((a, b) => b.proximite - a.proximite).slice(0, max) });
  assert.equal(r[0].cle, 'malik/1'); assert.equal(r.find(x => x.cle === 'malik/2').proximite, 0); assert.equal(r.find(x => x.cle === 'malik/1').proximite, 1);
});
test('un sujet que le plan dit récent : ce qui est gardé n’est pas une règle directe, et le dossier le dit', async () => { const r = await adaptative({ question: 'x', plan: { ...plan, recent: true }, livres }); assert.ok(r.dossier.preuves.length === 0 && r.dossier.analogies.length > 0); assert.match(r.dossier.absence, /livres consultés/); const s = await adaptative({ question: 'x', plan, livres }); assert.deepEqual(s.dossier.analogies, []); assert.ok(s.dossier.preuves.length); });
