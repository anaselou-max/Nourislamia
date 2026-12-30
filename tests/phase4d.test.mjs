// Phase 4D : ce qui part à l'IA est choisi, plus seulement trouvé. Aucun appel réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const avec = async (env, f) => { const avant = { ...process.env }; Object.assign(process.env, env); try { return await f(); } finally { for (const k of Object.keys(env)) if (k in avant) process.env[k] = avant[k]; else delete process.env[k]; } };
const VERSION = await import('../api/_version.js'), S = await import('../api/_selection.js'), C = await import('../api/_corpus.js'), M = await import('../api/_moteur.js');
const unite = async cle => { const [l, ...r] = cle.split('/'), L = await C.livre(l); return [L, L.U.find(u => u.ref === r.join('/'))]; };
// DONNÉE DE TEST : un plan écrit pour ce test, sur le doute dans la prière
const ETUDE = { intention: 'connaître une règle', discipline: 'fiqh', concepts: [{ nom: 'doute', arabe: 'الشك', role: 'principal' }], sous_questions: [{ texte: 'Que faire en cas de doute sur le nombre ?', recherches: ['من شك في عدد الركعات', 'يبني على اليقين'] }], expressions: ['فلم يدر كم صلى'], variantes: ['السهو في الصلاة'], conditions: ['يستنكحه الشك'], exceptions: [], contraires: ['يستأنف الصلاة إذا شك'], recent: false };
const juger = async (cle, etude = ETUDE, plus = {}) => { const [L, u] = await unite(cle); return (await S.trieur(etude)).juger(L, u, plus); };

test('la sélection de la 4D s’éteint seule et ne s’allume jamais en production', async () => {
  const lu = () => VERSION.selection4d(); assert.equal(await avec({ VERCEL_ENV: 'preview' }, lu), true); assert.equal(await avec({ VERCEL_ENV: 'preview', NOUR_SELECTION: '4c' }, lu), false); assert.equal(await avec({ VERCEL_ENV: 'production', NOUR_SELECTION: '4d' }, lu), false);
});
test('un seul mot partagé ne suffit pas : un passage sur un autre sujet n’est pas transmis, et la raison est écrite', async () => {
  const j = await juger('bidayamujtahid/5:17'); assert.equal(j.garde, false); assert.match(j.cause, /aucune recherche précise/);
});
test('un passage qui répond à une recherche précise est gardé, avec sa sous-question et sa fonction', async () => {
  const j = await juger('bidayamujtahid/2:189'); assert.equal(j.garde, true); assert.deepEqual(j.sous, [1]); assert.equal(j.fonction, 'preuve');
});
test('une condition ou un avis opposé demandé par le plan garde sa fonction : elle n’est pas présentée comme la règle', async () => {
  const etude = { ...ETUDE, sous_questions: [{ texte: 'x', recherches: ['زكاة الفطر عن العبد'] }], expressions: [], variantes: [], contraires: ['من شك في صلاته فلم يدر كم صلى'] }, j = await juger('bidayamujtahid/2:189', etude);
  assert.equal(j.garde, true); assert.equal(j.fonction, 'limite ou avis opposé'); assert.deepEqual(j.sous, []);
});
test('une réponse ou une exception collée au passage reste avec lui, même sans mot de la recherche', () => {
  for (const t of ['ولنا، أن النبي نهى عنه', 'إلا أن يكون مريضا فله ذلك', 'والجواب عن هذا أنه لا يصح', 'لكن هذا القول ضعيف', 'وهذا ليس بصحيح لأن الأصل بقاؤه']) assert.equal(S.liee({ t }, 1), true, t);
  assert.equal(S.liee({ t: 'مسألة: قال وإذا اشترى ثوبا' }, 1), false);
});
test('un avis cité pour être réfuté reste devant sa réfutation', () => { assert.equal(S.liee({ t: 'وقال قوم يجوز' }, -1, { t: 'ولنا، أن النبي نهى عنه' }), true); assert.equal(S.liee({ t: 'وقال قوم يجوز' }, -1, { t: 'مسألة: قال وإذا اشترى ثوبا' }), false); });
test('le second commentaire d’un verset ne vient que si l’on demande d’expliquer ou de comparer', () => {
  const P = () => new Map([['sadi/2:184', { t: 'أ' }], ['ibnkathir/2:184', { t: 'ب' }]]), cles = e => [...S.commentaires(P(), e).keys()];
  assert.deepEqual(cles({ discipline: 'fiqh', intention: 'situation personnelle' }), ['sadi/2:184']); assert.equal(cles({ discipline: 'tafsir', intention: 'connaître une règle' }).length, 2); assert.equal(cles({ discipline: 'fiqh', intention: 'comparer des avis' }).length, 2); assert.equal(cles(null).length, 2);
  assert.equal(S.commentaires(new Map([['ibnkathir/2:184', { t: 'ب' }]]), { discipline: 'fiqh', intention: 'situation personnelle' }).size, 1);      // le seul commentaire disponible n'est jamais retiré
});
const E = lire('docs/qualite/v8/essais/essai-4c.json'), ouvrir = (x, v) => avec({ NOUR_SELECTION: v }, () => M.documenter({ question: x.q, plan: x.essai.plan, planifie: true }));
test('éteinte, la sélection rend exactement les passages d’avant ; allumée, elle n’en perd aucun de cité', async () => {
  const x = E.find(x => x.id === 'Q01'), ref = lire('docs/qualite/v9/reference.json').selections.find(y => y.phase === '4c' && y.id === 'Q01'), avant = await ouvrir(x, '4c'), apres = await ouvrir(x, '4d');
  assert.deepEqual([...avant.passages.keys()], ref.cles.filter(k => !/^(?:sadi|ibnkathir)\//.test(k))); assert.ok(apres.passages.size < avant.passages.size); for (const k of ref.cites.filter(k => avant.passages.has(k))) assert.ok(apres.passages.has(k), k);
  assert.ok(apres.ecartes_4d.length > 0); for (const e of apres.ecartes_4d) assert.ok(e.passage && e.cause); assert.equal(avant.ecartes_4d, undefined);
});
test('chaque passage transmis a une fonction, et le dossier sépare la preuve de l’appoint', async () => {
  const D = await ouvrir(E.find(x => x.id === 'Q01'), '4d'); for (const [k, p] of D.passages) assert.ok(S.FONCTIONS.includes(p.fonction), k);
  const t = M.dossier(D), [k] = [...D.passages].find(([, p]) => p.fonction === 'appoint'); assert.match(t, /Passages d’appoint/); assert.ok(t.split('\n').find(l => l.includes('Passages d’appoint')).includes(k.replace('/', ':')));
  assert.doesNotMatch(M.dossier(await ouvrir(E.find(x => x.id === 'Q01'), '4c')), /Passages d’appoint/);
});
test('le dossier ne renvoie jamais à un passage qui n’a pas été transmis', async () => {
  const D = await ouvrir(E.find(x => x.id === 'Q04'), '4d'); for (const [, k] of M.dossier(D).matchAll(/\[\[p:([\w]+:[\w:~]+)\]\]/g)) assert.ok(D.passages.has(k.replace(':', '/')), k);
});
test('question sans réponse dans les livres : presque rien n’est transmis, et ce n’est jamais comblé', async () => {
  const x = lire('docs/qualite/v9/jeu-developpement.json').find(x => x.id === 'D5'), n = async v => (await ouvrir({ q: x.q, essai: { plan: x.plan } }, v)).passages.size, a = await n('4c'), b = await n('4d'); assert.ok(b <= a / 3, `${b} sur ${a}`);
});
test('un passage qui répond à une sous-question lui est rattaché, et un appoint n’est pas rangé parmi les textes trouvés', async () => {
  const D = await ouvrir(E.find(x => x.id === 'Q01'), '4d'), { etude } = E.find(x => x.id === 'Q01').essai.plan; for (const [k, p] of D.passages) if (p.fonction === 'preuve') for (const i of p.repond) assert.ok(D.sous.filter(s => s.requetes.includes(etude.sous_questions[i - 1].recherches[0])).every(s => s.preuves.includes(k)), k);
  const lignes = M.dossier(D).split('\n').filter(l => l.includes('Textes trouvés')).join(' '); for (const [k, p] of D.passages) if (p.fonction === 'appoint') assert.ok(!lignes.includes(k.replace('/', ':') + ']]'), k);
});
test('la trace garde chaque passage écarté et sa cause ; un livre nommé ne dit plus « faute de place » à sa place', async () => {
  const D = await ouvrir(E.find(x => x.id === 'Q15'), '4d'), B = M.bilan(D, []); assert.deepEqual(B.ecartes_4d, D.ecartes_4d); assert.equal(M.bilan(await ouvrir(E.find(x => x.id === 'Q01'), '4c'), []).ecartes_4d, undefined);
  const causes = new Map(D.ecartes_4d.map(e => [e.passage, e.cause])), vus = D.nommes.flatMap(t => t.rejets).filter(r => causes.has(r.passage) && !/ressemblance|classé/.test(r.cause)); for (const r of vus) assert.equal(r.cause, causes.get(r.passage));
});
test('un passage écarté ne laisse pas sa place à un autre : la sélection retire, elle ne remplit jamais', async () => {
  for (const id of ['Q01', 'Q12', 'Q15']) { const x = E.find(x => x.id === id), avant = await ouvrir(x, '4c'), apres = await ouvrir(x, '4d'); assert.deepEqual([...apres.passages.keys()].filter(k => !avant.passages.has(k)), [], id); assert.equal(apres.passages.size + apres.ecartes_4d.length, avant.passages.size, id); }
});
test('une école dont le seul passage est écarté redevient « insuffisamment documentée »', async () => {
  for (const id of ['Q04', 'Q12']) { const D = await ouvrir(E.find(x => x.id === id), '4d'); for (const e of Object.values(D.ecoles)) { for (const a of e.avis) assert.ok(D.passages.has(a.passage)); assert.equal(e.etat, e.avis.length ? 'avis rapporté' : 'insuffisamment documentée'); } for (const t of D.nommes) for (const k of t.transmis) assert.ok(D.passages.has(k)); }
});
// Vu en rejouant les 28 plans réels : 7 passages cités par la vraie IA auraient été perdus
test('la suite d’une phrase coupée reste avec elle, et un livre de science du hadith répond avec peu de mots', async () => {
  const [L, u] = await unite('bidayamujtahid/1:3'), v = L.U[u.i + 1]; assert.equal(u.ouverte, true); assert.equal(S.liee(v, 1, u), true); assert.equal(S.liee({ t: 'واما المسالة الثانية' }, 1, { t: 'x. x', ouverte: true }), true); assert.equal(S.liee({ t: 'واما المسالة. الثانية', ouverte: true }, -1, { t: 'x' }), true); assert.equal(S.liee({ t: 'واما المسالة الثانية' }, 1, { t: 'x' }), false); assert.equal(S.liee({ t: 'واما المسالة الثانية' }, 1, { t: 'x', ouverte: true }), false);
  const etude = { ...ETUDE, discipline: 'mustalah', sous_questions: [{ texte: 'x', recherches: ['ضعيف روي من وجوه', 'الحسن لغيره تعدد الطرق'] }], concepts: [], expressions: [], variantes: ['انجبار الحديث الضعيف'], conditions: [], contraires: [] };
  assert.equal((await juger('nukhba/3', etude)).garde, true); assert.equal((await juger('bidayamujtahid/5:17', etude)).garde, false);
});
test('le second commentaire reste s’il répond lui-même à une recherche du plan', async () => {
  const P = new Map([['sadi/4:11', { t: 'أ' }], ['ibnkathir/4:11', { t: 'من شك في عدد الركعات فلم يدر كم صلى' }], ['sadi/4:12', { t: 'ب' }], ['ibnkathir/4:12', { t: 'ب' }]]); assert.deepEqual([...S.commentaires(P, { ...ETUDE, intention: 'situation personnelle' }, await S.trieur(ETUDE)).keys()], ['sadi/4:11', 'ibnkathir/4:11', 'sadi/4:12']);
});
