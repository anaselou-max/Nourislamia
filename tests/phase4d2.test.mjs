// Phase 4D.2 : le contrôle à quatre niveaux et l'ouverture privée des livres. Aucun appel réel ; les phrases d'essai sont des DONNÉES DE TEST FICTIVES.
import test from 'node:test';
import assert from 'node:assert/strict';
process.env.ANTHROPIC_API_KEY ||= 'essai';
const V = await import('../api/_verifier.js'), Q = await import('../api/_quatre.js'), K = await import('../api/_conditions.js');
const juger = async (t, avis, passages = new Map(), lang = 'fr') => { const A = await V.analyser(t, { lang, passages }); V.juger(A, { phrases: V.aJuger(A).map((u, i) => ({ n: u.id, nature: 'fiqh', statut: 'direct', source: '', mots: '', contradiction: '', raison: '', ...avis[i] })) }, { regles: await V.termesDeRegle(lang), liens: true }); return A; };
const P = (t, x = {}) => ({ nom: 'Livre', livre: 'umm', ouvrage: true, ecole: 'shafii', ecoles: ['shafii'], natures: ['avis'], t, titre: '', ...x });
const TEXTE = 'قال الشافعي ومن كان على يقين من الوضوء وشك في الحدث فهو على يقين الوضوء';

test('quatre niveaux : preuve, information incomplète, incertitude, erreur démontrée', async () => {
  const passages = new Map([['umm/1:1', P(TEXTE)], ['mughni/2:2', P('ومن تيقن الوضوء وشك في الحدث بنى على يقين الوضوء', { livre: 'mughni', ecole: 'hanbali', ecoles: ['hanbali'] })]]);
  const t = "Ash-Shafi'i dit que la certitude demeure [[p:umm:1:1]].\n\nCette règle vaut aussi pour tout le reste [[p:umm:1:1]].\n\nLe doute ne pèse rien ici.\n\nLe contraire est écrit dans ce livre [[p:umm:1:1]].";
  const ok = { statut: 'direct', source: 'p:umm:1:1', mots: 'فهو على يقين الوضوء' };
  const A = await juger(t, [ok, { ...ok, statut: 'partiel', raison: 'plus large que la source' }, { statut: 'insuffisant' }, { statut: 'contradictoire', source: 'p:umm:1:1', contradiction: 'le livre dit autre chose' }], passages), l = Q.classer(A, { passages });
  assert.deepEqual(l.map(x => x.niveau), [1, 3, 2, 4]);
  assert.equal(l[1].publiee, false, 'une phrase en partie prouvée ne passe pas telle quelle'); assert.match(l[1].a_faire, /garde seulement/); assert.equal(l[2].definitive, false);
});
test('une faute certaine reste au niveau 4, même si le second lecteur approuve', async () => {
  const A = await juger("Le Prophète ﷺ a dit : « une phrase inventée pour cet essai ».", [{ statut: 'direct' }]), l = Q.classer(A); assert.equal(l[0].niveau, 4); assert.equal(l[0].publiee, false);
});
test('niveau 2 : les passages reçus et non cités sont proposés à relire, jamais présentés comme une preuve', async () => {
  const passages = new Map([['umm/1:1', P(TEXTE)], ['mughni/2:2', P('ومن تيقن الوضوء وشك في الحدث بنى على يقين الوضوء', { livre: 'mughni' })], ['umm/9:9', P('باب بيع الطعام قبل قبضه')]]);
  const A = await juger('Le doute après la certitude des ablutions ne change rien [[p:umm:1:1]].', [{ statut: 'insuffisant', source: 'p:umm:1:1', mots: 'فهو على يقين الوضوء' }], passages), [x] = Q.classer(A, { passages });
  assert.equal(x.niveau, 2); assert.deepEqual(x.a_lire, ['p:mughni:2:2']); assert.equal(x.publiee, false);
});
test('une règle dont la condition est retirée ne devient jamais inconditionnelle', async () => {
  const A = await V.analyser('Ce jeûne est valable.\n\nSauf si la personne a mangé avant.', { lang: 'fr' }); A.U[1].precise = A.U[0].id;
  assert.deepEqual(Q.devenuesSansCondition(A, 'Ce jeûne est valable.', 'NOTE').map(u => u.id), [A.U[0].id]);
  assert.deepEqual(Q.devenuesSansCondition(A, 'Ce jeûne est valable. NOTE', 'NOTE'), []); assert.deepEqual(Q.devenuesSansCondition(A, A.lignes.join('\n'), 'NOTE'), []);
});
test('« ce texte ne permet pas d’ignorer l’avis majoritaire » affirme un avis : refusé', async () => {
  for (const [t, garde] of [["Ce texte ne permet pas d'ignorer l'avis majoritaire de l'école hanafite.", false], ["Ce texte ne permet pas d'écarter la position retenue chez les malikites.", false], ["Ce passage ne permet pas de connaître l'avis majoritaire de l'école hanafite.", true], ["Ce passage ne suffit pas à établir la position retenue dans l'école malikite.", true]]) {
    const A = await juger(t, [{ nature: 'sans_affirmation', statut: 'sans_objet' }]); assert.equal(!V.refusee(A.U[0]), garde, t);
  }
});
test('avertissement de limite : pas sur la description d’un désaccord, ni pour une condition lue dans un autre passage', async () => {
  const u = (t, x = {}) => ({ id: 1, l: 0, t, section: 0, portee: ['p:umm:1:1'], reperes: [], source: 'p:umm:1:1', reference: 'فهو على يقين الوضوء', statut: 'direct', ...x });
  assert.equal(K.estRegle(u("Ibn Rushd signale un désaccord : un ordre indique-t-il une obligation ou une recommandation ?")), false); assert.equal(K.estRegle(u("Il est interdit de vendre cet objet.")), true);
  const r = q => ({ verification_status: 'limite écrite dans un autre passage reçu, non dite', missing_information: [{ type: q, passage: 'p:x:1' }] });
  assert.equal(Q.aDireAuLecteur(r('condition')), false); assert.equal(Q.aDireAuLecteur(r('limite de temps')), true); assert.equal(Q.aDireAuLecteur({ verification_status: 'limite du passage non dite', missing_information: [{ type: 'condition' }] }), true);
});
test('le réglage rend le contrôle essayé, et rien de neuf en production', async () => {
  const { quatreNiveaux } = await import('../api/_version.js'), avant = { ...process.env };
  try { delete process.env.NOUR_CONTROLE; delete process.env.VERCEL_ENV; assert.equal(quatreNiveaux(), true); process.env.NOUR_CONTROLE = '4c'; assert.equal(quatreNiveaux(), false); delete process.env.NOUR_CONTROLE; process.env.VERCEL_ENV = 'production'; assert.equal(quatreNiveaux(), false); } finally { for (const k of ['NOUR_CONTROLE', 'VERCEL_ENV']) avant[k] === undefined ? delete process.env[k] : process.env[k] = avant[k]; }
});

test('livres en privé : un interrupteur par livre, jamais en production, jamais sans droits ni texte complet', async () => {
  const C = await import('../api/_corpus.js'), avant = { ...process.env }, mettre = (l, prod) => { l === null ? delete process.env.NOUR_LIVRES : process.env.NOUR_LIVRES = l; prod ? process.env.VERCEL_ENV = 'production' : delete process.env.VERCEL_ENV; };
  try {
    mettre(null); assert.deepEqual(await C.prives('fiqh'), []); assert.equal(await C.generable('zadmaad'), false); const connus = await C.ouvrages('generation'), ecole = await C.renforts();
    mettre('zadmaad'); assert.deepEqual(await C.prives('fiqh'), ['zadmaad']); assert.equal(await C.generable('zadmaad'), true); assert.equal(await C.generable('ilam'), false); assert.deepEqual(await C.prives('mustalah'), [], 'la discipline décide');
    assert.deepEqual(await C.ouvrages('generation'), connus, 'la recherche générale ne change pas'); assert.deepEqual(await C.renforts(), ecole);
    mettre('mukhtasar,qurtubi,jalalayn,inconnu'); assert.deepEqual(await C.prives('tafsir'), []); assert.deepEqual(await C.prives('fiqh'), []);
    mettre('zadmaad', true); assert.deepEqual(await C.prives('fiqh'), []); assert.equal(await C.generable('zadmaad'), false);
  } finally { for (const k of ['NOUR_LIVRES', 'VERCEL_ENV']) avant[k] === undefined ? delete process.env[k] : process.env[k] = avant[k]; }
});

test('un livre ouvert en privé reçoit une place à part et ne chasse aucun passage', async () => {
  const { readFileSync } = await import('node:fs'), M = await import('../api/_moteur.js'), E = JSON.parse(readFileSync('docs/qualite/v8/essais/essai-4c.json')), x = E.find(x => x.id === 'Q15'), avant = process.env.NOUR_LIVRES, faire = async () => (await M.documenter({ question: x.q, plan: structuredClone(x.essai.plan), planifie: true })).passages;
  try { delete process.env.NOUR_LIVRES; const a = await faire(); process.env.NOUR_LIVRES = 'zadmaad'; const b = await faire(); assert.deepEqual([...a.keys()].filter(k => !b.has(k)), []); const neufs = [...b.keys()].filter(k => !a.has(k)); assert.ok(neufs.length > 0); assert.ok(neufs.reduce((n, k) => n + b.get(k).t.length, 0) <= 9000); assert.ok(neufs.every(k => k.startsWith('zadmaad/'))); } finally { avant === undefined ? delete process.env.NOUR_LIVRES : process.env.NOUR_LIVRES = avant; }
});
