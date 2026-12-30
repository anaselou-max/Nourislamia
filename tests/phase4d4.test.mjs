import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
process.env.ANTHROPIC_API_KEY ||= 'essai';
const U = await import('../api/_auditeur.js'), T = await import('../api/_trace.js'), V = await import('../api/_version.js'), P = await import('../api/_presentation.js'), K = await import('../api/_conditions.js'), S = await import('../api/_suites.js'), C = await import('../api/_corpus.js'), Ver = await import('../api/_verifier.js'), I = await import('../api/_positions.js'), { modes } = await import('../api/_integrite.js');
const avec = async (o, f) => { const a = {}; for (const k in o) { a[k] = process.env[k]; if (o[k] === undefined) delete process.env[k]; else process.env[k] = o[k]; } try { return await f(); } finally { for (const k in a) if (a[k] === undefined) delete process.env[k]; else process.env[k] = a[k]; } };
const plan = (c, sup = {}) => ({ discipline: 'fiqh', concepts: [{ arabe: c, role: 'principal' }], sous_questions: [{ texte: 'x', recherches: [c] }], faits: [], ...sup }), p = (t, o = {}) => ({ t, livre: 'mughni', titre: '', role: 'preuve', ...o });
const TAWAF = 'وان شك في عدد الطواف بني علي اليقين', DIVORCE = 'اذا شك في عدد الطلاق فطلق واحدة او طلاق ثلاث لم يقع الطلاق الا اليقين';
const E = (ps, sup) => U.entree({ question_id: 'q', question: 'doute sur le nombre de tours', etude: plan('عدد الطواف'), sous: [{ id: 1, texte: 'x', preuves: [...ps.keys()], contraires: [] }], passages: ps, ...sup });
const ia = (id, o) => ({ passage_id: id, subquestion_id: ['1'], subject: 's', applicable_conditions: [], missing_conditions: [], exceptions: [], relevant_facts: [], conflicting_facts: [], scientific_role: 'A', supporting_excerpt: '', uncertainty: '', human_review_required: false, ...o });

test('4D.4 : tout est éteint sans réglage, et ignoré en production', async () => {
  await avec({ NOUR_AUDIT: undefined, NOUR_PREUVES: undefined }, () => { assert.equal(V.audit4d4(), ''); assert.equal(V.preuves4d4(), false); });
  await avec({ NOUR_AUDIT: 'ia', NOUR_PREUVES: '1', VERCEL_ENV: 'production' }, () => { assert.equal(V.audit4d4(), ''); assert.equal(V.preuves4d4(), false); assert.equal(V.controle4d4(), false); });
  await avec({ NOUR_AUDIT: 'oui' }, () => assert.equal(V.audit4d4(), '')); await avec({ NOUR_CONTROLE: '4d3' }, () => { assert.equal(V.controle4d4(), false); assert.equal(V.controle4d3(), true); });
});
test('4D.4 : l’auditeur refuse toute réponse provisoire', () => {
  for (const k of ['reponse', 'brouillon', 'texte', 'provisoire']) assert.throws(() => U.entree({ question: 'q', etude: plan('الطواف'), passages: new Map(), [k]: 'x' }), /entrée refusée/);
});
test('4D.4 : un autre acte est mis en doute, le bon passage ne l’est pas, et rien n’est déclaré applicable par programme', () => {
  const ps = new Map([['mughni/1', p(TAWAF, { titre: 'كتاب الحج' })], ['mughni/2', p(DIVORCE, { titre: 'كتاب الطلاق' })]]), f = U.auditer(E(ps));
  assert.equal(U.fonde(f.get('mughni/1')), true); assert.equal(U.fonde(f.get('mughni/2')), false); assert.equal(f.get('mughni/2').scientific_role, 'J'); assert.ok(f.get('mughni/2').conflicting_facts.length);
  for (const x of f.values()) assert.ok(!['applicable', 'applicable sous conditions'].includes(x.applicability_status)); assert.equal(f.size, 2);
});
test('4D.4 : un état opposé est vu ; un texte contraire garde sa place', () => {
  const e = plan('اكل ناسيا وهو صايم'), ps = new Map([['mughni/1', p('من افطر عمدا في الصوم فعليه القضاء والعامد عاص بفطره في صيامه')], ['mughni/2', p('من افطر عمدا في الصوم والعامد يقضي')]]);
  const f = U.auditer(U.entree({ question: 'q', etude: e, sous: [{ id: 1, texte: '', preuves: ['mughni/1'], contraires: ['mughni/2'] }], passages: ps })); assert.deepEqual(f.get('mughni/1').ecarts, ['état']); assert.equal(f.get('mughni/2').scientific_role, 'G');
});
test('4D.4 : la lecture de l’IA est contrôlée, extrait par extrait', () => {
  const ps = new Map([['mughni/1', p(TAWAF, { titre: 'كتاب الحج' })], ['mughni/2', p(DIVORCE, { titre: 'كتاب الطلاق' })], ['mughni/3', p('قال مالك ياخذ بغالب ظنه في عدد الطواف')]]), e = E(ps), f = U.auditer(e), lire = l => U.controler(e, f, { passages: l });
  let r = lire([ia('mughni/1', { supporting_excerpt: 'شك في عدد الطواف' })]); assert.equal(r.lus, 1); assert.equal(r.fiches.get('mughni/1').applicability_status, 'applicable'); assert.equal(r.fiches.size, 3);
  r = lire([ia('mughni/1', { supporting_excerpt: 'شك في عدد السعي' }), ia('mughni/9', { supporting_excerpt: 'x' }), ia('mughni/3', { scientific_role: 'Z', supporting_excerpt: 'غالب ظنه في' })]); assert.equal(r.lus, 0); assert.deepEqual(r.rejets.map(x => x.cause), ['extrait absent du passage', 'passage inconnu', 'classe inconnue']);
  r = lire([ia('mughni/3', { scientific_role: 'K', supporting_excerpt: 'بغالب ظنه في عدد' })]); assert.equal(r.fiches.get('mughni/3').scientific_role, 'L', 'trompeur sans différence dite');
  r = lire([ia('mughni/2', { supporting_excerpt: 'شك في عدد الطلاق' })]); assert.equal(r.fiches.get('mughni/2').scientific_role, 'L', 'applicable malgré un autre acte');
  r = lire([ia('mughni/1', { supporting_excerpt: 'شك في عدد الطواف', missing_conditions: ['le lieu'] })]); assert.equal(r.fiches.get('mughni/1').scientific_role, 'B');
  r = lire([ia('mughni/1', { scientific_role: 'M', supporting_excerpt: 'شك في عدد الطواف' })]); assert.equal(r.fiches.get('mughni/1').human_review_required, true); assert.equal(U.fonde(r.fiches.get('mughni/1')), false);
  assert.equal(U.controler(e, f, null).lus, 0); assert.equal(U.controler(e, f, { passages: 'x' }).lus, 0);
});
test('4D.4 : l’IA n’est appelée que pour une question à risque, et une panne laisse la lecture du programme', async () => {
  let n = 0; const o = { question: 'q', etude: plan('عدد الطواف'), sous: [{ id: 1, texte: '', preuves: ['mughni/1'] }], passages: new Map([['mughni/1', p(TAWAF)]]) }, appeler = async () => { n++; throw new Error('coupé'); };
  let r = await U.audit(o, { mode: 'ia', appeler }); assert.equal(n, 0); assert.deepEqual(r.raisons, []);
  r = await U.audit(o, { mode: 'ia', sensible: 'divorce', appeler }); assert.equal(n, 1); assert.equal(r.panne, 'coupé'); assert.equal(r.fiches.size, 1); await U.audit(o, { mode: 'local', sensible: 'divorce', appeler }); assert.equal(n, 1);
  assert.ok(!U.message(U.entree(o)).includes('RÉPONSE'));
});
test('4D.4 : un passage à l’applicabilité incertaine n’est plus donné comme texte trouvé, mais reste transmis', async () => {
  const M = await import('../api/_moteur.js'), base = { compris: { langue: 'fr', pieges: [], registre: '' }, demandes: [], ecoles: {}, recherches: [], formulations: null, hadiths: new Map(), etude: plan('عدد الطواف') }, passages = new Map([['mughni/1', p(TAWAF, { fonction: 'preuve', nom: 'm', sous: [1] })], ['mughni/2', p(DIVORCE, { titre: 'كتاب الطلاق', fonction: 'preuve', nom: 'm', sous: [1] })]]);
  const D = { ...base, question: 'q', passages, sous: [{ id: 1, texte: 'x', sujets: [], preuves: ['mughni/1', 'mughni/2'], contraires: [], signales: [], requetes: [] }] }, A = await U.audit({ question: 'q', etude: D.etude, sous: D.sous, passages }); let t; try { t = M.dossier({ ...D, audit: A, fiches: A.fiches }); } catch (e) { assert.fail(e.stack); }
  assert.match(t, /Textes trouvés : \[\[p:mughni:1\]\]\n/); assert.match(t, /Peut-être un autre cas[\s\S]*\[\[p:mughni:2\]\]/);
});
test('4D.4 : la page sautée entre deux pages transmises revient, dans son chapitre seulement', async () => {
  const la = l => new Map(l.map(k => [k, {}])), r = await S.trous(la(['zadmaad/5:1237', 'zadmaad/5:1239'])); assert.deepEqual(r.map(x => x.ref), ['5:1238']); assert.equal(r[0].renvoi, true);
  assert.deepEqual(await S.trous(la(['zadmaad/5:1237', 'zadmaad/5:1240'])), []); assert.deepEqual(await S.trous(la(['malik/820', 'malik/822'])), []);
  assert.deepEqual(await S.enSuite(la(['zadmaad/5:1237', 'zadmaad/5:1238', 'zadmaad/5:1300'])), [['zadmaad/5:1237', 'zadmaad/5:1238']]);
});
test('4D.4 : la présentation d’un livre ou de son auteur est contrôlée au registre', async () => {
  for (const t of ['Ibn Rushd, auteur malikite, rapporte les avis suivants.', '«مقدمة ابن الصلاح» (ت 643هـ).', 'Ibn Qudama, juriste hanbalite, cite plusieurs avis :', '«إعلام الموقعين» (ت ٧٥١هـ)']) assert.ok(await P.presentation(t), t);
  for (const t of ['«مقدمة ابن الصلاح» (ت 463هـ).', 'Ibn Rushd, auteur hanafite, rapporte les avis suivants.', 'Ibn Rushd, auteur malikite, rapporte que c’est interdit.', 'Ibn Rushd rapporte les avis suivants, tous authentiques.', 'Ibn Rushd dit que Malik l’autorise.', 'Malik rapporte les avis suivants.', '«مقدمة ابن الصلاح» قال هذا حرام', 'Un auteur malikite rapporte les avis suivants.', 'Ibn Rushd rapporte les avis suivants : c’est permis.']) assert.equal(await P.presentation(t), null, t);
  const A = await Ver.analyser('Ibn Rushd, auteur malikite, rapporte les avis suivants.', {}), u = A.U[0]; assert.ok(u.fautes.length); Ver.lever(A, u); assert.equal(Ver.refusee(u), false); await avec({ NOUR_CONTROLE: '4d3' }, async () => { const B = await Ver.analyser('Ibn Rushd, auteur malikite, rapporte les avis suivants.', {}); Ver.lever(B, B.U[0]); assert.equal(Ver.refusee(B.U[0]), true); });
});
test('4D.4 : refuser une généralité n’est pas poser une règle ; un mot de règle suffit à la garder sous contrôle', async () => {
  const r = t => K.estRegle({ t }); assert.equal(r("Cela ne veut pas dire que chaque expression n'admet qu'une seule lecture."), false); await avec({ NOUR_CONTROLE: '4d3' }, () => assert.equal(r("Cela ne veut pas dire que chaque expression n'admet qu'une seule lecture."), true));
  for (const t of ['Cela ne veut pas dire que c’est interdit : le jeûne est valide.', 'Le jeûne est valable sans intention de nuit.', 'Le voyageur raccourcit la prière, et cela ne veut pas dire qu’il peut la laisser.']) assert.equal(r(t), true, t); assert.equal(P.refuseDeGeneraliser('Cela ne veut pas dire que c’est obligatoire.', modes), false);
});
test('4D.4 : un imam nommé après « و » est reconnu, un autre Ahmad ne l’est pas', () => { assert.deepEqual(I.imamsNommes('قال الشافعي وأحمد لا يجزئ'), ['shafii', 'hanbali']); assert.deepEqual(I.imamsNommes('وأحمد بن محمد الحافظ'), []); });
// Généralisation hors de Q15 : retirer une phrase refusée laisse les questions, les annonces, les réserves et les conclusions indépendantes
for (const [nom, sujet, faux] of [['vente', 'le vendeur', 'Le vendeur doit rendre l’argent sous trois jours.'], ['jeûne', 'le jeûneur', 'Le jeûneur doit nourrir dix pauvres.'], ['prière', 'le voyageur', 'Le voyageur doit prier assis.'], ['mariage', 'l’époux', 'L’époux doit deux témoins de plus.']]) test(`4D.4 : le retrait garde ce qui est indépendant (${nom})`, async () => {
  const texte = `## Ce que disent les textes\n\nVoici ce que les textes consultés permettent de dire.\n\n${faux}\n\nJe n’ai pas trouvé de texte sur tous les cas.\n\n## Pour préciser\n\n- Quel est ton cas exact ?\n- Depuis combien de temps ?\n- As-tu déjà demandé à un savant ?`, A = await Ver.analyser(texte, { question: sujet }), u = A.U.find(u => u.t === faux), r = await Ver.publier(A, [u.id], { lang: 'fr' });
  assert.ok(!r.texte.includes(faux)); for (const t of ['Voici ce que', 'Je n’ai pas trouvé', 'Quel est ton cas exact ?', 'Depuis combien de temps ?', 'As-tu déjà demandé à un savant ?']) assert.ok(r.texte.includes(t), `${t} a disparu :\n${r.texte}`);
});
test('4D.4 : la trace ne dit que ce qui se voit', () => {
  const transmis = new Map([['mughni/1', { t: 'الشرط الاول ان يكون معلوما' }], ['umm/2', { t: 'الشرط الاول ان يكون معلوما' }], ['umm/3', { t: 'كلام آخر عن الثمن المؤجل' }]]), l = T.tracer({ transmis, ecartes: [{ passage: 'umm/9', cause: 'hors sujet' }], texte: 'C’est valable à condition que le bien soit connu [[p:mughni:1]].', attendus: { 'mughni/1': 'C', 'umm/2': 'A', 'umm/3': 'A', 'umm/8': 'A' } }), s = Object.fromEntries(l.map(x => [x.passage_id, x.statut]));
  assert.deepEqual(s, { 'umm/9': '', 'mughni/1': 'utilisée comme réserve', 'umm/2': 'peut-être déjà couverte par une source citée', 'umm/3': 'oubli potentiel à contrôler', 'umm/8': 'non transmise' }); assert.ok(Object.values(s).filter(Boolean).every(x => T.STATUTS.includes(x)));
});
test('4D.4 : Al-Muwafaqat et Ar-Risala restent fermés sans réglage, et leurs droits sont établis', async () => {
  const R = JSON.parse(readFileSync(new URL('../assets/corpus/registre.json', import.meta.url))), l = Array.isArray(R.ouvrages) ? R.ouvrages : Object.values(R.ouvrages); for (const id of ['muwafaqat', 'risalashafii']) { const o = l.find(o => o.id === id); assert.deepEqual([o.droits.utilisation, o.droits.indexation, o.droits.transmission_ia], ['oui', 'oui', 'oui']); await avec({ NOUR_LIVRES: undefined }, async () => assert.ok(!(await C.prives('tafsir')).includes(id))); await avec({ NOUR_LIVRES: id, VERCEL_ENV: 'production' }, async () => assert.ok(!(await C.prives('tafsir')).includes(id))); await avec({ NOUR_LIVRES: id }, async () => assert.ok((await C.prives('tafsir')).includes(id))); }
});
test('4D.4 : le jeu par paires est bien formé et ses passages existent', async () => {
  const J = JSON.parse(readFileSync(new URL('../docs/qualite/v13/jeu-paires.json', import.meta.url))).questions; assert.equal(new Set(J.map(q => q.type)).size, 11); for (const q of J) for (const x of q.passages) { assert.ok(U.CLASSES[x.classe]); const [l, ...r] = x.passage.split('/'); assert.ok((await C.livre(l)).U.some(u => u.ref === r.join('/')), x.passage); }
});
test('4D.4 : l’IA ne lit qu’un lot borné, preuves d’abord ; les autres passages gardent leur fiche', async () => {
  const ps = new Map(Array.from({ length: 40 }, (_, i) => [`mughni/${i + 1}`, p(`${TAWAF} ${i}`)])), sous = [{ id: 1, texte: '', preuves: ['mughni/39', 'mughni/40'], contraires: [] }], e = U.entree({ question: 'q', etude: plan('عدد الطواف'), sous, passages: ps }), f = U.auditer(e), l = U.aLire(e, f);
  assert.equal(l.passages.length, U.LOT.passages); assert.deepEqual(l.passages.slice(0, 2).map(x => x.passage_id), ['mughni/39', 'mughni/40']); assert.equal(e.passages.length, 40);
  const long = new Map([1, 2, 3].map(i => [`mughni/${i}`, p('كلمة '.repeat(3000))])); assert.ok(U.aLire(U.entree({ question: 'q', etude: plan('عدد'), sous: [], passages: long }), new Map()).passages.reduce((n, x) => n + x.t.length, 0) <= U.LOT.signes);
  const A = await U.audit({ question: 'q', etude: plan('عدد الطواف'), sous, passages: ps }, { mode: 'ia', sensible: 'x', appeler: async () => ({ passages: [] }) }); assert.equal(A.fiches.size, 40); assert.equal(A.panne, '');
});
// IA simulée : cela prouve que les pièces s'emboîtent, jamais que la vraie IA lirait bien
const flux = t => new Response([`data: ${JSON.stringify({ type: 'message_start', message: { model: 'claude-sonnet-5-6', usage: { input_tokens: 10 } } })}`, `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: t } })}`, `data: ${JSON.stringify({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 5 } })}`, ''].join('\n\n'));
test('4D.4 : de bout en bout avec une IA simulée, l’audit passe avant l’écriture, ne voit aucune réponse, et sa panne n’arrête rien', async () => {
  const x = JSON.parse(readFileSync(new URL('../docs/qualite/v12/questions-paires.json', import.meta.url))).questions.find(q => q.id === 'Q15'), { repondre } = await import('../api/chat.js'), { mesurer } = await import('../api/_mesures.js'), vrai = globalThis.fetch;
  for (const [mode, panne] of [['', false], ['local', false], ['ia', false], ['ia', true]]) await avec({ NOUR_PHASE2: '1', NOUR_PLAN: 'complet', VERCEL_ENV: 'preview', NOUR_AUDIT: mode || undefined }, async () => {
    const vus = []; globalThis.fetch = async (u, o) => { if (!String(u).includes('anthropic')) throw new Error('réseau interdit'); const c = JSON.parse(o.body), q = c.output_config?.format?.schema?.properties; vus.push(q?.passages ? 'audit' : q?.phrases ? 'relecture' : 'texte'); if (q?.passages) { assert.ok(!JSON.stringify(c).includes('RÉPONSE, PHRASE')); if (panne) return new Response('{}', { status: 529 }); return flux(JSON.stringify({ passages: [] })); } return flux(q ? JSON.stringify({ phrases: [], repond: true, manques: [] }) : 'Bismillah ar-Rahman ar-Rahim\n\nJe ne l’ai pas trouvé dans les textes consultés.'); };
    try { await mesurer({ mode: 'chat', langue: 'fr' }, async s => { s.plafond = 1; const r = await repondre({ messages: [{ role: 'user', content: x.q }], lang: 'fr', rubrique: '', req: { headers: {} }, signal: AbortSignal.timeout(50000), s, planFixe: structuredClone(x.plan), dire() {} }); assert.ok(r.texte); assert.equal(vus.includes('audit'), mode === 'ia'); if (mode === 'ia') assert.ok(vus.indexOf('audit') < vus.indexOf('texte')); assert.equal(!!s.trace.audit, !!mode); assert.equal(s.absents.includes('audit'), panne); assert.equal(/Lecture préalable/.test(s.trace.dossier), !!mode); }); } finally { globalThis.fetch = vrai; } });
});
