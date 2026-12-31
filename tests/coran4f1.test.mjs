// 4F.1 — La recherche directe dans le Coran. Aucun appel réel. Les phrases inventées sont des témoins vides de sens, jamais des paroles.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import '../langues.js';
const C = await import('../api/_coran.js'), H = await import('../api/_mushaf.js'), V = await import('../api/_version.js'), I = await import('../api/_imam.js'), lis = f => readFileSync(new URL('../' + f, import.meta.url));
const avec = async (e, f) => { const v = {}; for (const k in e) { v[k] = process.env[k]; e[k] === undefined ? delete process.env[k] : process.env[k] = e[k]; } try { return await f(); } finally { for (const k in v) v[k] === undefined ? delete process.env[k] : process.env[k] = v[k]; } };
const P = (question, plan = {}, versets = []) => C.preuvesCoran({ question, plan, versets }), AFFIRME = ['exacte', 'partielle', 'plusieurs'];
test('4F.1 : éteint par défaut, et impossible à allumer en production', async () => {
  await avec({ NOUR_CORAN: undefined, VERCEL_ENV: undefined }, () => assert.equal(V.coran4f1(), false)); await avec({ NOUR_CORAN: '1', VERCEL_ENV: 'production' }, () => assert.equal(V.coran4f1(), false)); await avec({ NOUR_CORAN: '1', VERCEL_ENV: 'preview' }, () => assert.equal(V.coran4f1(), true));
});
test('4F.1 : le mushaf lu par la recherche est exactement celui du lecteur', async () => {
  const M = await H.lemushaf(), A = JSON.parse(lis('docs/science/phase-4f1/donnees/audit-coran.json')); assert.equal(M.versets.length, 6236); assert.equal(new Set(M.versets.map(v => v.s)).size, 114);
  for (const v of M.versets.filter((_, i) => i % 97 === 0)) assert.equal(M.mots.slice(v.a, v.b).map(m => m.o).join(' '), (await I.verset(v.ref, 'fr')).versets[0].ar.replace(/[۞۩]/g, '').trim(), v.ref)      // les signes de lecture isolés (quart, prosternation) ne sont pas des mots
  assert.ok(JSON.stringify(A).includes('c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925'));
});
test('4F.1 : citation exacte, partielle, répétée, mauvaise référence, référence inexistante', async () => {
  const M = await H.lemushaf(), mots = (r, a, b) => { const v = M.versets[M.par.get(r)]; return M.mots.slice(v.a + a, b ? v.a + b : v.b).map(m => m.o).join(' '); }, etat = async q => (await P(q)).citation;
  assert.equal((await etat(`Où lit-on « ${mots('107:4', 0)} » ?`)).etat, 'exacte'); const p = await etat(`Où lit-on « ${mots('2:187', 0, 5)} » ?`); assert.equal(p.etat, 'partielle'); assert.deepEqual(p.refs, ['2:187']);
  assert.equal((await etat(`Où lit-on « ${mots('55:13', 0)} » ?`)).etat, 'plusieurs'); const m = await etat(`Le verset 3:12 dit-il « ${mots('107:4', 0)} » ?`); assert.equal(m.etat, 'mauvaise-reference'); assert.deepEqual(m.refs, ['107:4']);
  for (const q of ['Que veut dire le verset 300 de la sourate al-Baqara ?', 'Donne-moi le tafsir de la sourate 115.', 'Explique 108:12']) { const D = await P(q); assert.equal(D.citation.etat, 'inexistante', q); assert.equal(D.versets.length, 0); }
});
test('4F.1 : une phrase changée ou étrangère n’est jamais dite coranique', async () => {
  const M = await H.lemushaf(); for (let i = 40; i < 6236; i += 411) { const v = M.versets[i], m = M.mots.slice(v.a, v.b).map(x => x.o); if (m.length < 5) continue; const k = m.length >> 1, faux = [...m.slice(0, k), 'كومبيوتر', ...m.slice(k + 1)].join(' '), e = (await P(`« ${faux} »`)).citation.etat; assert.ok(!AFFIRME.includes(e), `${v.ref} ${e}`); }
  for (const q of ['Explique-moi le verset « [PHRASE TÉMOIN, absente du Coran] »', 'Quel verset dit « [PHRASE TÉMOIN] » ?']) { const D = await P(q); assert.equal(D.citation.etat, 'absente', q); assert.equal(D.versets.length, 0); }
  const latin = await P('« inna ma3a al 3osri yosra » c’est quel verset ?'); assert.equal(latin.citation.etat, 'approchee'); assert.ok(latin.versets.every(v => v.nature !== 'directe'), 'une ressemblance n’est pas une preuve directe');
});
test('4F.1 : sans guillemets, un verset changé est « approché », jamais « partiel »', async () => {
  const D = await C.lireCitation('يا أيها الذين آمنوا إذا للصلاة من يوم هل هذا نص الآية؟'); assert.equal(D.etat, 'approchee'); assert.deepEqual(D.refs, ['62:9']);
  assert.equal((await C.lireCitation('أين توجد عبارة فبأي آلاء ربكما تكذبان؟')).etat, 'plusieurs');
});
test('4F.1 : une parole de recueil n’est pas prise pour un verset', async () => {
  const D = await P('Dans quelle sourate est « إنما الأعمال بالنيات » ?'); assert.equal(D.citation.etat, 'hadith'); assert.equal(D.versets.length, 0); assert.ok(D.citation.hadiths.length);
});
test('4F.1 : le verset se retrouve sans numéro, son contexte vient avec lui, et le texte reste celui du mushaf', async () => {
  const D = await P('Que veut dire « فويل للمصلين » ?'), t = await C.dossierCoran(D, 'fr'); assert.equal(D.versets[0].ref, '107:4'); assert.ok(D.contexte.some(v => v.ref === '107:5')); assert.ok(t.includes((await I.verset('107:5', 'fr')).versets[0].ar)); assert.ok(t.includes('[[107:4]]'));
  const S = await P('Peut-on se remarier après un divorce ?', {}, ['2:229', '2:9999']); assert.ok(S.versets.some(v => v.ref === '2:229' && v.portes.includes('plan'))); assert.ok(!S.versets.some(v => v.ref === '2:9999'));
});
test('4F.1 : aucun verset décoratif quand rien n’est établi', async () => { for (const q of ['Comment installer une imprimante ?', 'Quel temps fera-t-il demain ?']) { const D = await P(q); assert.equal(D.versets.length, 0, q); assert.equal(D.absence, true); assert.match(await C.dossierCoran(D, 'fr'), /absence|pas|aucun/i); } });
test('4F.1 : les liens entre versets disent d’où ils viennent et visent des versets qui existent', async () => {
  const M = await H.lemushaf(); for (const v of M.versets.filter((_, i) => i % 53 === 0)) for (const l of await C.liesA(v.ref, 9)) { assert.ok(M.par.has(l.ref), l.ref); assert.ok(JSON.stringify(l).match(/ibnkathir|tabari|sadi|baghawi|Kathir|Tabari|Sa‘di|Baghawi/), v.ref); }
});
test('4F.1 : les trois lots sont ceux du gel, et la réserve de 52 questions n’est lue par aucun outil', () => {
  const G = JSON.parse(lis('docs/science/phase-4f1/bancs/gel.json')); for (const l of ['developpement', 'validation', 'finale']) assert.equal(createHash('sha256').update(lis(`docs/science/phase-4f1/bancs/${l}.json`)).digest('hex'), (G.lots || G)[l].sha256, l);
  for (const f of readdirSync(new URL('../outils/coran4f1/', import.meta.url))) assert.doesNotMatch(String(lis('outils/coran4f1/' + f)), /v2\/reserve\.json|reserve\.json/, f);
});
const flux = t => new Response([{ type: 'message_start', message: { model: 'x', usage: { input_tokens: 10 } } }, { type: 'content_block_delta', delta: { type: 'text_delta', text: t } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 5 } }].map(x => `data: ${JSON.stringify(x)}\n\n`).join(''));
test('4F.1 : allumé, le dossier coranique s’ajoute sans retirer un seul hadith ni un seul passage ; éteint, rien ne change', async () => {
  process.env.ANTHROPIC_API_KEY ||= 'cle-de-test'; const x = JSON.parse(lis('docs/qualite/v12/questions-paires.json')).questions.find(q => q.id === 'Q15'), { repondre } = await import('../api/chat.js'), { mesurer } = await import('../api/_mesures.js'), vrai = globalThis.fetch, T = {};
  for (const m of [undefined, '1']) await avec({ NOUR_PHASE2: '1', NOUR_PLAN: 'complet', VERCEL_ENV: 'preview', NOUR_CORAN: m }, async () => {
    const envois = []; globalThis.fetch = async (u, o) => { if (!String(u).includes('anthropic')) throw new Error('réseau interdit'); const c = JSON.parse(o.body); envois.push(o.body); return flux(c.output_config?.format ? JSON.stringify({ phrases: [], repond: true, manques: [] }) : 'Je ne l’ai pas trouvé dans les textes consultés.'); };
    try { await mesurer({ mode: 'chat', langue: 'fr' }, async s => { s.plafond = 1; await repondre({ messages: [{ role: 'user', content: x.q }], lang: 'fr', rubrique: '', req: { headers: {} }, signal: AbortSignal.timeout(50000), s, planFixe: structuredClone(x.plan), dire() {} }); T[m || '0'] = { d: s.trace.dossier, h: s.trace.hadiths_trouves, p: s.trace.passages, t: s.trace.transmis, e: envois.join('\n') }; }); } finally { globalThis.fetch = vrai; } });
  assert.deepEqual(T[1].h, T[0].h); assert.deepEqual(T[1].p, T[0].p); assert.deepEqual(T[1].t, T[0].t); assert.ok(!T[0].e.includes('DOSSIER CORANIQUE')); assert.ok(T[1].e.includes('DOSSIER CORANIQUE')); for (const bloc of T[0].d.split('\n\n')) assert.ok(T[1].d.includes(bloc), 'bloc perdu : ' + bloc.slice(0, 80));
});
