// Phase 4C : chaque composant de la 4B s'allume et s'éteint, et la production ne les reçoit pas. Aucun appel réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url))), { controle4b, livresNommes } = await import('../api/_version.js');
const avec = async (env, f) => { const avant = { ...process.env }; Object.assign(process.env, env); try { return await f(); } finally { for (const k of Object.keys(env)) if (k in avant) process.env[k] = avant[k]; else delete process.env[k]; } };

// ── INTERRUPTEURS ──
test('en production, aucun composant de la 4B ne s’allume, quel que soit le réglage', () => avec({ VERCEL_ENV: 'production', NOUR_CONTROLE: '4b', NOUR_NOMMES: '1', NOUR_PHASE2: '1', NOUR_PLAN: 'complet' }, async () => {
  const N = await import('../api/_niveaux.js'); assert.equal(controle4b(), false); assert.equal(livresNommes(), false); assert.equal(N.phase2(), false); assert.equal(N.planComplet(), false);
}));
test('en version d’essai, ils sont allumés, et chacun se coupe seul', async () => {
  await avec({ VERCEL_ENV: 'preview' }, () => { assert.equal(controle4b(), true); assert.equal(livresNommes(), true); });
  await avec({ VERCEL_ENV: 'preview', NOUR_CONTROLE: '4a' }, () => { assert.equal(controle4b(), false); assert.equal(livresNommes(), true); });
  await avec({ VERCEL_ENV: 'preview', NOUR_NOMMES: '0' }, () => { assert.equal(controle4b(), true); assert.equal(livresNommes(), false); });
});
test('contrôle éteint : les 20 réponses de la 4A sortent à la lettre comme avec le code d’avant la 4B', async () => {
  const { temoin } = await import('../outils/qualite/temoin-4a.mjs'), T = lire('docs/qualite/v8/temoin-4a.json');
  assert.deepEqual(await avec({ NOUR_CONTROLE: '4a' }, () => temoin()), T); assert.notDeepEqual(await temoin(), T);
});

// ── CORRECTIONS FAITES APRÈS LES HUIT ESSAIS ── les phrases d'essai sont des DONNÉES DE TEST FICTIVES, sur d'autres sujets que ceux où la faute a été vue
const V = await import('../api/_verifier.js'), F = await import('../api/_final.js'), G = await import('../api/_integrite.js'), N = await import('../api/_nommes.js'), M = await import('../api/_moteur.js'), C = await import('../api/_corpus.js'), VERSION = await import('../api/_version.js'), S = await import('../api/_mesures.js');
const { flux } = await import('../outils/qualite/simulateur.mjs'); process.env.ANTHROPIC_API_KEY ||= 'essai';
const passages = async (...cles) => new Map(await Promise.all(cles.map(async c => { const [l, ...r] = c.split('/'), L = await C.livre(l), u = L.U.find(u => u.ref === r.join('/')); return [c, await M.passage(L, C.contexte(L, u).unites, 'preuve')]; })));
const lecture = (A, avis) => ({ repond: true, manques: [], phrases: V.aJuger(A).map(u => ({ n: u.id, nature: 'sans_affirmation', statut: 'sans_objet', source: '', mots: '', contradiction: '', raison: '', ...avis(u.t) })) });
const juge = async (t, avis, P = new Map(), lang = 'fr') => { const A = await V.analyser(t, { lang, passages: P }); A.lang = lang; V.juger(A, lecture(A, avis), { regles: await V.termesDeRegle(lang), liens: true }); return A; };
const preuve = (source, mots, plus = {}) => ({ nature: 'fiqh', statut: 'direct', source, mots, ...plus });
test('les corrections de la 4C ont leurs propres interrupteurs, éteints en production', async () => {
  const lu = () => [VERSION.controle4c(), VERSION.contexteCible()];
  assert.deepEqual(await avec({ VERCEL_ENV: 'preview' }, lu), [true, true]); assert.deepEqual(await avec({ VERCEL_ENV: 'preview', NOUR_CONTROLE: '4b' }, lu), [false, true]); assert.deepEqual(await avec({ VERCEL_ENV: 'preview', NOUR_CONTROLE: '4a' }, lu), [false, true]);
  assert.deepEqual(await avec({ VERCEL_ENV: 'preview', NOUR_CONTEXTE: '4b' }, lu), [true, false]); assert.deepEqual(await avec({ VERCEL_ENV: 'production', NOUR_CONTROLE: '4c', NOUR_CONTEXTE: '4c' }, lu), [false, false]);
});

// Une phrase qui résume plusieurs écoles
const SYNTHESE = 'Les passages hanafite et hanbalite cités ci-dessous demandent une intention de nuit pour le rattrapage de Ramadan.', HANBALI = 'Ibn Qudama demande une intention de nuit pour le rattrapage de Ramadan [[p:mughni:8:11]].', HANAFI = 'As-Sarakhsi demande une intention de nuit pour le rattrapage de Ramadan [[p:mabsut:3:85]].';
const mots = async (k, n = 5) => (await passages(k)).get(k).t.split(/\s+/).slice(0, n).join(' ');
const synthese = async (t, { hanbali = {} } = {}) => { const P = await passages('mughni/8:11', 'mabsut/3:85'), a = await mots('mabsut/3:85'), b = await mots('mughni/8:11'); return juge(t, x => (x.includes('mughni') ? preuve('p:mughni:8:11', b, hanbali) : preuve('p:mabsut:3:85', a)), P); };
test('un résumé de plusieurs écoles tient si chaque école nommée a sa phrase prouvée dans la réponse', async () => {
  const A = await synthese(`${SYNTHESE}\n\n${HANAFI}\n\n${HANBALI}`); assert.deepEqual(A.U[0].fautes, []); assert.ok(A.U[0].levees.includes('ecole'));
});
test('ce résumé reste refusé si une école n’a pas sa phrase, si cette phrase est refusée, si elle dit autre chose, ou s’il ne renvoie à aucun passage', async () => {
  const refuse = async (t, o) => V.refusee((await synthese(t, o)).U[0]);
  assert.ok(await refuse(`${SYNTHESE}\n\n${HANAFI}`), 'école absente'); assert.ok(await refuse(`${SYNTHESE}\n\n${HANAFI}\n\n${HANBALI}`, { hanbali: { statut: 'partiel' } }), 'phrase refusée');
  assert.ok(await refuse(`${SYNTHESE}\n\n${HANAFI}\n\nIbn Qudama parle du voyageur et de sa monture [[p:mughni:8:11]].`), 'autre sujet');
  assert.ok(await refuse(`Selon les passages hanafite et hanbalite cités ci-dessous, l’intention de nuit est interdite pour le rattrapage de Ramadan.\n\n${HANAFI}\n\nIbn Qudama : l’intention de nuit est obligatoire pour le rattrapage de Ramadan [[p:mughni:8:11]].`), 'force opposée');
  assert.ok(await refuse(`Les hanafites et les hanbalites demandent une intention de nuit pour le rattrapage de Ramadan.\n\n${HANAFI}\n\n${HANBALI}`), 'aucun renvoi');
});

// Une phrase qui avoue une limite
test('dire qu’un passage ne suffit pas à établir la position d’une école n’est pas donner cette position', async () => {
  for (const t of ['Ce livre est chafi’ite : il ne suffit pas à établir la position retenue dans l’école hanafite.', 'Ce seul passage ne permet pas de connaître l’avis majoritaire chez les malikites.']) assert.ok(!V.refusee((await juge(t, () => ({}))).U[0]), t);
  for (const t of ['La position retenue dans l’école hanafite est l’interdiction.', 'Ce livre ne suffit pas, mais la position retenue chez les malikites est l’interdiction.', 'Ce passage ne suffit pas à établir la position retenue, et les hanafites l’interdisent.']) assert.ok(V.refusee((await juge(t, () => ({}))).U[0]), t);
});

// La réponse essentielle
test('« j’ai compris que vous parlez de… » n’est pas la réponse : la phrase qui suit l’est', async () => {
  const P = await passages('mughni/8:11'), m = await mots('mughni/8:11'), t = `**Réponse directe :** j’ai compris que vous parlez du rattrapage du jeûne. ${HANBALI}`; const A = await juge(t, x => (x.includes('mughni') ? preuve('p:mughni:8:11', m) : {}), P); assert.match(F.essentielle(A).t, /Ibn Qudama/);
  const B = await juge(t, x => (x.includes('mughni') ? preuve('p:mughni:8:11', m, { statut: 'insuffisant' }) : {}), P); assert.ok(V.refusee(F.essentielle(B)));
  for (const [lang, x] of [['en', '**Direct answer:** I understand that you are asking about making up a fast. Making it up is due.'], ['es', '**Respuesta directa:** he entendido que pregunta por el ayuno. Hay que recuperarlo.'], ['ar', '**الجواب المباشر:** فهمت أنك تسأل عن قضاء الصوم. القضاء واجب عليه في ذلك.']]) assert.doesNotMatch(F.essentielle(await juge(x, y => (/understand|entendido|فهمت/.test(y) ? {} : { nature: 'fiqh', statut: 'insuffisant' }), new Map(), lang)).t, /understand|entendido|فهمت/, lang);
});
test('la limite avouée dès la première phrase reste la réponse essentielle', async () => { const A = await juge('**Réponse directe :** je n’ai pas trouvé, dans les textes consultés, de réponse à ce point. Consultez un savant.', () => ({})); assert.match(F.essentielle(A).t, /pas trouvé/); });

// Comparer deux brouillons
test('« si quelqu’un… » et « celui qui… » posent la même condition ; une condition vraiment perdue est toujours vue', () => {
  const codes = (a, b) => G.ecarts(a, b, 'fr').map(x => x.code);
  assert.ok(!codes('Si le voyageur renonce avant d’arriver, il prie au complet.', 'Celui qui renonce avant d’arriver prie au complet.').includes('condition'));
  assert.ok(codes('Si le voyageur renonce avant d’arriver, il prie au complet.', 'Le voyageur prie au complet.').includes('condition'));
  assert.ok(codes('Celui qui jeûne garde sa récompense s’il s’abstient.', 'Celui qui jeûne garde sa récompense.').includes('condition'));
});
test('un écart que le programme lève ne compte plus contre la correction', () => { const e = [{ codes: ['personne'], leve: true }, { codes: ['negation'], leve: false }]; assert.equal(V.ecartsQuiComptent(e), 1); });

// Ne pas payer une correction que rien ne pourra relire
test('une correction ne part que si sa relecture tient dans la limite de jetons', () => {
  const s = S.creerSuivi({ mode: 'essai', plafond: { appels: 7, jetons: 150000 } }), pose = l => { s.appels.length = 0; s.appels.push(...l.map(([role, entree, sortie]) => ({ role, entree, sortie, cache: 0, ecriture: 0, usd: 0, motif: 'end_turn' }))); return s.relisible(); };
  assert.equal(pose([['reponse', 60000, 5000], ['relecture', 30000, 7000]]), false); assert.equal(pose([['reponse', 50000, 3500], ['relecture', 18000, 6000]]), true); assert.equal(pose([]), true);
});
test('si la relecture ne tiendrait pas, la correction n’est pas demandée', async () => {
  const avant = globalThis.fetch; let demandes = 0; const t = 'Le jeûne est interdit ce jour-là. Le voyage est interdit. La vente est interdite.'; globalThis.fetch = async () => flux(JSON.stringify(lecture(await V.analyser(t, { lang: 'fr' }), () => ({ nature: 'fiqh', statut: 'insuffisant' }))));
  try { for (const [oui, n] of [[false, 0], [true, 1]]) { demandes = 0; await V.verifier(t, { lang: 'fr', question: 'x', passages: new Map(), hadiths: new Map(), liens: true }, { reste: () => 3, relisible: () => oui, corriger: async () => { demandes++; return ''; } }); assert.equal(demandes, n); } } finally { globalThis.fetch = avant; }
});

// Le contexte
test('le passage qui porte mot pour mot l’expression attendue entre dans une petite place à part, sans chasser aucun autre', async () => {
  const E = lire('docs/qualite/v8/essais/essai-4c.json'), ouvrir = (x, v) => avec({ NOUR_CONTEXTE: v }, async () => { const D = await M.documenter({ question: x.q, plan: x.essai.plan, planifie: true }); return D; });
  for (const id of ['Q12', 'Q15']) { const x = E.find(y => y.id === id), a = await ouvrir(x, '4b'), b = await ouvrir(x, '4c'), taille = D => [...D.passages.values()].reduce((n, p) => n + p.t.length, 0); assert.deepEqual([...a.passages.keys()].filter(k => !b.passages.has(k)), [], id); assert.ok(taille(b) - taille(a) <= N.RESERVE, id); if (id === 'Q15') assert.ok(!a.passages.has('mughni/13:159') && b.passages.has('mughni/13:159')); }
});
test('un mot isolé n’est pas une expression : il n’ouvre pas la place à part', async () => {
  const p = e => ({ sous_questions: [{ texte: 'x', recherches: ['بيع الطعام'] }], recherches: [], concepts: [], variantes: [], conditions: [], exceptions: [], contraires: [], expressions: [e], ouvrages: ['bidayamujtahid'] });
  assert.ok((await N.ouvrirLesNommes(p('صدقة تصدق الله بها عليكم فاقبلوا صدقته'))).choix.some(c => c.exacte && c.cle === 'bidayamujtahid/2:133')); assert.ok(!(await N.ouvrirLesNommes(p('حتى يقبضه'))).choix.some(c => c.exacte));
});
test('seuls les versets proposés pour la question ouvrent un commentaire ; ceux qu’un mot ressemblant ramène n’en ouvrent plus', async () => {
  const { versetsAOuvrir } = await import('../api/chat.js'); assert.deepEqual(await versetsAOuvrir(['2:187'], ['الصيام']), ['2:187']); assert.deepEqual(await versetsAOuvrir([], ['الشك']), []); assert.ok((await avec({ NOUR_CONTEXTE: '4b' }, () => versetsAOuvrir(['2:187'], ['الصيام']))).length > 1);
});
test('« l’avis de l’école ne permet pas… » est un avis, pas l’aveu d’une limite du texte', async () => {
  for (const t of ['L’avis retenu chez les hanafites ne permet pas cette pratique.', 'L’école malikite ne permet pas cette pratique au voyageur.']) assert.ok(V.refusee((await juge(t, () => ({}))).U[0]), t);
  for (const t of ['Ce passage ne permet pas de connaître l’avis majoritaire chez les malikites.', 'Les textes reçus ne permettent pas de répondre pour l’école malikite.']) assert.ok(!V.refusee((await juge(t, () => ({}))).U[0]), t);
});
