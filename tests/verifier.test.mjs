// Le vérificateur : ce qui est inventé part, ce qui est juste reste, et rien n'est montré avant d'être contrôlé.
// Aucun appel réel. Les réponses de l'IA simulée sont des DONNÉES DE TEST FICTIVES.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
process.env.ANTHROPIC_API_KEY = 'cle-secrete';
const { TROMPEURS, VARIANTES, VALIDES } = await import('../outils/qualite/cas.mjs'), { flux, travail, relecture } = await import('../outils/qualite/simulateur.mjs');
const V = await import('../api/_verifier.js'), { recueil } = await import('../api/_imam.js'), { passages } = await import('../api/_livres.js'), { poser } = await import('../api/_preuves.js'), { oublierDepense } = await import('../api/_couts.js');
const { CHAMPS } = await import('../api/_mesures.js'), { default: handler } = await import('../api/chat.js'), { textes, LANGUES } = await import('../api/_langues.js');
const { par } = await recueil(), LIMITE = (await textes('fr')).livre.sansPreuve;
const contexte = async x => ({ lang: x.lang || 'fr', question: x.question || '', sensible: x.sensible || '', hadiths: new Map((x.hadiths || []).map(i => [i, par.get(i)])), passages: Array.isArray(x.passages) ? await passages(x.passages, x.lang || 'fr') : new Map() });
const montrer = async (t, C) => { const p = poser(C.hadiths, C.lang, false, C.passages); return await p.ajouter(t) + await p.finir(); };

test('les 14 cas trompeurs sont arrêtés, sans attribution vide', async () => {
  for (const x of TROMPEURS) { const C = await contexte(x), r = await V.nettoyer(x.t, C), vu = await montrer(r.texte, C); assert.ok(!x.sans.test(vu), `${x.id} ${x.nom} : ${vu}`); assert.ok(r.texte.includes((await textes(C.lang)).livre.sansPreuve), x.id); }
});
test('d\'autres inventions, dans d\'autres langues et d\'autres tournures, sont arrêtées aussi', async () => { for (const x of VARIANTES) assert.ok(!x.sans.test((await V.nettoyer(x.t, await contexte(x))).texte), x.id); });
test('une réponse juste ressort entière', async () => { for (const x of VALIDES) assert.equal((await V.nettoyer(x.t, await contexte(x))).texte, x.t, x.id); });
test('chaque phrase garde ses repères ; une abréviation ou un guillemet ne la coupe pas', () => {
  const t = V.decouper('Il a dit n° 3. Puis « Oui. Non. » reste [[2:183]]. Fin (p. ex. ceci).\n\n[[h:bukhari:1]]').U; assert.deepEqual(t.map(u => u.t), ['Il a dit n° 3. Puis « Oui. Non. » reste [[2:183]].', 'Fin (p. ex. ceci).', '[[h:bukhari:1]]']); assert.equal(t[0].reperes[0].ref, '2:183'); assert.ok(t[2].seul);
});
test('une phrase retirée emporte l\'annonce et le titre qui ne tiennent plus sans elle', async () => {
  const r = await V.nettoyer('## Le conseil\n\nBuvez de l\'eau.\n\n## Le hadith\n\nLe Prophète ﷺ a dit :\n\n« Celui qui plante un cactus sera sauvé. »', await contexte({})); assert.equal(r.texte, `## Le conseil\n\nBuvez de l'eau.\n\n${LIMITE}`);
});
test('des mots ne prouvent que s\'ils sont vraiment dans la source, à la suite', () => {
  const s = { ar: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ', t: 'Ô les croyants ! On vous a prescrit le jeûne' }; assert.ok(V.motsPresents('انما الأعمال بالنيات', s)); assert.ok(V.motsPresents('on vous a prescrit', s)); assert.ok(!V.motsPresents('prescrit la prière le', s)); assert.ok(!V.motsPresents('', s)); assert.ok(!V.motsPresents('le jeûne', { ...s, t: s.t + ' comme à ceux d\'avant vous' }));
});

// ── TOUT LE PARCOURS ── analyse, réponse, relecture, correction, avec une IA de théâtre
let demandes = [], role; const lignes = [], vraiInfo = console.info, vraiErreur = console.error;
globalThis.fetch = async (url, o = {}) => { const u = String(url); if (!u.includes('anthropic')) return role.base ? role.base(u, o) : new Response('', { status: 404 }); const c = JSON.parse(o.body), t = travail(c); demandes.push({ t, c, signal: o.signal }); const r = role[t]; return r ? r(c, demandes.filter(d => d.t === t).length, o) : t === 'relecture' ? flux(relecture(c)) : t === 'correction' ? role.reponse(c, 1, o) : flux(JSON.stringify({ recherches: [], references: ['bukhari:1'], versets: ['2:183'], sensible: '', precisions: [], difficile: false })); };
let n = 0;
async function demander(plus = {}, h = {}) {
  const res = Object.assign(new EventEmitter(), { h: {}, corps: '', quand: [], headersSent: false, setHeader(k, v) { this.h[k] = v; }, status(s) { this.code = s; return this; }, json(j) { this.data = j; this.headersSent = true; return this; }, write(b) { this.headersSent = true; this.corps += b; this.quand.push([demandes.map(d => d.t).join(), String(b)]); }, end() { this.fini = true; } });
  await handler({ method: 'POST', headers: { host: 'nour.test', origin: 'https://nour.test', 'content-type': 'application/json', 'x-real-ip': '10.9.0.' + (++n), ...h }, body: { mode: 'chat', lang: 'fr', etapes: 1, messages: [{ role: 'user', content: 'Question fictive ?' }], ...plus } }, res);
  const e = res.corps.split('\n').filter(l => l.startsWith('data:')).map(l => JSON.parse(l.slice(5))); return { res, e, texte: e.map(x => x.delta?.text || '').join(''), etapes: e.filter(x => x.type === 'nour_etape').map(x => x.etape), erreur: e.find(x => x.type === 'nour_erreur')?.message, preuves: e.find(x => x.type === 'nour_preuves') };
}
test.beforeEach(() => { demandes = []; role = {}; lignes.length = 0; oublierDepense(); console.info = (...a) => lignes.push(a.join(' ')); console.error = (...a) => lignes.push(a.join(' ')); console.warn = () => {}; for (const k of ['LIMIT_COUT_JOUR', 'LIMIT_COUT_MOIS', 'LIMIT_APPELS_QUESTION', 'NOUR_PHASE2', 'VERCEL_ENV', 'SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'SUPABASE_PUBLISHABLE_KEY', 'NOUR_MESURES']) delete process.env[k]; });
test.after(() => { console.info = vraiInfo; console.error = vraiErreur; });
const BONNE = 'Le jeûne est prescrit aux croyants.\n\n[[2:183]]\n\nBois de l\'eau avant l\'aube.';

test('rien n\'est montré avant la fin du contrôle, et seules les étapes réellement commencées sont annoncées', async () => {
  role.reponse = () => flux(BONNE); const r = await demander(); assert.equal(r.texte, BONNE + '\n'.repeat(r.texte.length - BONNE.length)); assert.deepEqual(r.etapes, ['analyse', 'sources', 'preparation', 'verification']); assert.deepEqual(demandes.map(d => d.t), ['analyse', 'reponse', 'relecture']);
  for (const [avant, b] of r.res.quand) if (b.includes('content_block_delta')) assert.match(avant, /relecture/); assert.equal(r.preuves.statuts.direct >= 1, true);
});
test('une page d\'avant la mise à jour reçoit la même réponse, sans étape', async () => { role.reponse = () => flux(BONNE); const r = await demander({ etapes: undefined }); assert.deepEqual(r.etapes, []); assert.ok(r.texte.startsWith(BONNE)); });
test('une réponse qui avoue sa limite garde ce qui est prouvé, même jugée incomplète ; à côté de la question, rien n\'est publié', async () => {
  role.relecture = c => flux(relecture(c, () => null, { repond: false })); role.reponse = () => flux('Le jeûne est prescrit [[2:183]].\n\n' + LIMITE); role.correction = role.reponse;
  assert.ok((await demander()).texte.includes('Le jeûne est prescrit')); role.reponse = role.correction = () => flux('Le jeûne est prescrit [[2:183]].'); const r = await demander(); assert.ok(!r.texte.includes('jeûne') && r.texte.includes(LIMITE));
});
test('une source authentique mais hors sujet ne suffit pas : la phrase part', async () => {
  role.reponse = () => flux('Le jeûne est prescrit.\n\n[[2:183]]\n\nIl faut donc prier debout [[2:183]].'); role.relecture = c => flux(relecture(c, t => /debout/.test(t) ? { statut: 'insuffisant', raison: 'le verset ne parle pas de la prière' } : null));
  const r = await demander(); assert.ok(!/debout/.test(r.texte) && r.texte.includes('[[2:183]]') && r.texte.includes((await textes('fr')).livre.points) && !r.texte.includes(LIMITE)); assert.ok(!r.res.corps.includes('debout'));
});
test('un accord de la relecture sans vrais mots de la source est refusé ; une phrase oubliée aussi', async () => {
  role.reponse = () => flux('Le jeûne rend riche [[2:183]].\n\nLe jeûne est prescrit [[2:183]].\n\nLe jeûne guérit tout [[2:183]].');
  role.relecture = c => flux(relecture(c, t => /riche/.test(t) ? { mots: 'mots inventés par la relecture fictive' } : /guérit/.test(t) ? { oubliee: true } : null)); const r = await demander(); assert.ok(!/riche|guérit/.test(r.texte)); assert.ok(r.texte.includes('prescrit'));
});
test('une règle cachée dans une phrase dite « sans affirmation » est refusée', async () => { role.reponse = () => flux('Dormir le lundi est obligatoire.\n\nBois de l\'eau.'); role.relecture = c => flux(relecture(c, () => ({ nature: 'sans_affirmation', statut: 'sans_objet' }))); const r = await demander(); assert.ok(!/lundi/.test(r.texte) && /eau/.test(r.texte)); });
test('une seule correction, relue à son tour ; ce qui reste faux part', async () => {
  const fausse = 'Un [[2:183]]. Le café est interdit. Le thé est interdit. Le lait est interdit.'; role.reponse = () => flux(fausse); role.correction = () => flux('Le jeûne est prescrit [[2:183]]. Le lait est interdit.');
  role.relecture = c => flux(relecture(c, t => /interdit/.test(t) ? { nature: 'fiqh', statut: 'insuffisant' } : null)); const r = await demander();
  assert.deepEqual(demandes.map(d => d.t), ['analyse', 'reponse', 'relecture', 'correction', 'relecture']); assert.ok(!/interdit/.test(r.texte) && /prescrit/.test(r.texte)); assert.equal(r.preuves.corrections, 1);
});
test('sans budget pour relire la correction, aucune correction : le douteux est retiré', async () => {
  process.env.LIMIT_APPELS_QUESTION = '4'; role.reponse = () => flux('Le café est interdit. Le thé est interdit. Le lait est interdit.'); role.relecture = c => flux(relecture(c, () => ({ nature: 'fiqh', statut: 'insuffisant' }))); const r = await demander(); assert.equal(demandes.length, 3); assert.equal(r.texte.trim(), LIMITE);
});
test('contrôle en panne, illisible ou coupé : la réponse initiale n\'est jamais publiée', async () => {
  const dit = (await textes('fr')).serveur.verification, pannes = { panne: () => new Response('{}', { status: 529 }), illisible: () => flux('ceci n\'est pas du JSON'), coupee: () => flux('{"phrases":[', { motif: 'max_tokens' }), forme: () => flux('{}', { motif: 'schema_enforcement_failed' }), refus: () => flux('', { motif: 'refusal' }), reseau: () => { throw new TypeError('réseau fictif'); } };
  for (const [nom, f] of Object.entries(pannes)) { demandes = []; role = { reponse: () => flux(BONNE), relecture: f }; const r = await demander(); assert.equal(r.erreur, dit, nom); assert.equal(r.texte, '', nom); assert.ok(!r.res.corps.includes('prescrit'), nom); assert.ok(demandes.length <= 5, nom); assert.ok(r.res.fini);
    const vieux = await demander({ etapes: undefined }); assert.ok([502, 503].includes(vieux.res.code), nom); assert.equal(vieux.res.data.error.message, dit); }
});
test('une relecture illisible est refaite une fois', async () => { role.reponse = () => flux(BONNE); role.relecture = (c, k) => (k === 1 ? flux('abîmé') : flux(relecture(c))); const r = await demander(); assert.ok(r.texte.startsWith('Le jeûne')); assert.equal(demandes.length, 4); });
test('fournisseur en panne ou réponse coupée : message clair, rien d\'inachevé', async () => {
  role.reponse = () => new Response('{}', { status: 529 }); assert.equal((await demander()).erreur, (await textes('fr')).serveur.panne); role.reponse = () => flux(BONNE, { motif: '' }); assert.equal((await demander()).texte, '');
  role.reponse = () => flux(BONNE + ' Et cette phrase est cou', { motif: 'max_tokens' }); const r = await demander(); assert.ok(r.texte.includes('l\'aube.') && !r.texte.includes('cou')); role.reponse = () => flux('', { motif: 'refusal' }); assert.equal((await demander()).texte.trim(), LIMITE);
});
test('sources injoignables : la réponse le reste, sans hadith', async () => { role.analyse = () => new Response('{}', { status: 500 }); role.reponse = () => flux('Le Prophète ﷺ a dit :\n\n[[h:bukhari:1]]'); assert.equal((await demander()).texte.trim(), LIMITE); });
test('page fermée pendant le contrôle : tout s\'arrête', async () => { let ferme; role.reponse = () => flux(BONNE); role.relecture = (c, k, o) => { ferme = o.signal; throw Object.assign(new Error('arrêt'), { name: 'AbortError' }); }; await demander(); assert.ok(ferme instanceof AbortSignal); });
test('la question rendue si le contrôle échoue ; le total du service, lui, reste compté', async () => {
  Object.assign(process.env, { SUPABASE_URL: 'https://s.test', SUPABASE_SECRET_KEY: 'sb_secret_x', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x' }); const rendus = [];
  role = { reponse: () => flux(BONNE), relecture: () => new Response('{}', { status: 529 }), base: (u, o) => { if (u.includes('quota_give')) rendus.push(JSON.parse(o.body).p_rules.map(r => r.nom)); return u.includes('/auth/') ? Response.json({ id: 'x', email: 'a@x.test', email_confirmed_at: '2026-01-01' }) : Response.json(null); } };
  await demander({}, { authorization: 'Bearer ' + 'a'.repeat(30) }); assert.deepEqual(rendus, [['minute', 'mois']]);
});
test('sujet sensible : jamais de verdict, un renvoi vers un savant dans chaque langue', async () => {
  const q = { fr: 'Mon mari m\'a dit que je suis divorcée', en: 'My husband said I am divorced', ar: 'قال لي زوجي أنت طالق' }; role.reponse = () => flux('Tu es donc divorcée. Bois de l\'eau.');
  const r = await demander({ messages: [{ role: 'user', content: q.fr }] }); assert.ok(!/divorcée/.test(r.texte)); assert.ok(r.texte.includes((await textes('fr')).livre.savant)); assert.match(demandes.find(d => d.t === 'reponse').c.system, /SUJET SENSIBLE : divorce/);
  const { orienter } = await import('../api/_sensible.js'); for (const l of LANGUES) { const p = (await textes(l)).livre.savant; assert.ok((await orienter('…', l)).endsWith(p), l); assert.equal(await orienter(p, l), p, l); } const { sujetSensible } = await import('../api/_sensible.js'); for (const x of Object.values(q)) assert.equal(sujetSensible(x), 'divorce'); assert.equal(sujetSensible('Que dit le Coran de la patience ?', 'personnel'), 'personnel'); assert.equal(sujetSensible(q.fr, ''), 'divorce');
});

test('une seconde parole inventée sous un vrai hadith, et un verdict donné au lecteur, sont arrêtés ; l\'exemple et l\'annonce restent', async () => {
  const { par } = await recueil(), hadiths = new Map([['bukhari:13', par.get('bukhari:13')]]), n = async (t, plus = {}) => (await V.nettoyer(t, { lang: 'fr', hadiths, passages: new Map(), question: '', ...plus })).texte;
  assert.ok(!/lait bleu/.test(await n('Aime pour ton frère.\n\n[[h:bukhari:13]]\n\nLe Prophète ﷺ a dit : « Celui qui boit du lait bleu sera sauvé. »')));
  assert.match(await n('Le Prophète ﷺ a dit : « Aucun de vous ne croit vraiment sans aimer pour son frère ce qu\'il aime pour lui. »\n\n[[h:bukhari:13]]'), /Aucun de vous/);
  assert.match(await n('[[h:bukhari:13]]\n\n**Sens :** le Prophète ﷺ dit : « aimer pour son frère ce que l\'on aime pour soi ».'), /aimer pour son frère/);
  assert.ok(!/est nul/.test(await n('Voici un point. Ton mariage est nul. Parles-en à un savant.')));
  for (const t of ['Quand elle est divorcée, une femme attend un délai.', 'Tu dois quitter la mosquée calmement.', 'Si tu reviens, ton mariage est valide.']) assert.equal((await n(t)).trim(), t);
});
test('une réponse illisible de l\'IA ne laisse aucun de ses mots dans le message d\'erreur', async () => { const { enJson } = await import('../api/_ia.js'); assert.throws(() => enJson('ZEBRE {'), e => !/ZEBRE/.test(e.message)); });
test('essai payant : un appel dont le coût maximal dépasse le plafond ne part pas ; sans facture lisible, le maximum est compté', async () => {
  const { creerSuivi } = await import('../api/_mesures.js'), { maximum } = await import('../api/_ia.js'), s = creerSuivi({ mode: 'chat' }); s.plafond = .5;
  const pire = maximum('claude-sonnet-5-6', { max_tokens: 16000, x: 'a'.repeat(20000) }); assert.ok(pire > .21 && pire < .22);
  s.permettre(pire); const a = s.ouvrir('a', 'claude-sonnet-5-6'); a.usage('', { input_tokens: 5, output_tokens: 1 }); a.fin('coupé'); s.appels[0].pire = pire; assert.equal(s.engage(), pire); s.permettre(pire);
  s.ouvrir('b', 'claude-sonnet-5-6').fin('réseau'); s.appels[1].pire = pire; assert.throws(() => s.permettre(pire), e => e.budget);
});
test('le jeu de 208 questions est complet, ses preuves existent et 52 questions restent à part', async () => {
  const { execFileSync } = await import('node:child_process'); assert.match(execFileSync(process.execPath, ['outils/qualite/questions.mjs']).toString(), /^208 questions, 52 réservées, 16 catégories/);
});
test('Espace Imam : une attribution sans preuve demande un regard ; un prêche juste n\'en reçoit aucun', async () => {
  const { resoudre } = await import('../api/_imam.js'), T = x => ({ k: 'texte', x }), p = corps => ({ lang: 'fr', corps }), refs = (await resoudre([{ k: 'v', ref: '2:183' }, { k: 'h', ref: 'bukhari:13' }], 'fr')).refs;
  const juste = p({ intro: [T('Mes frères, mes sœurs, prenons soin les uns des autres.'), T('Allah dit :'), { k: 'v', ref: '2:183' }, T('Ce verset nous appelle au jeûne.')], preuves: [T('Le Prophète ﷺ a dit :'), { k: 'h', ref: 'bukhari:13', sens: 'x' }, T('Il nous enseigne ici à aimer pour les autres ce que nous aimons pour nous.')] }); assert.deepEqual(await V.controlerPreche(juste, refs), []);
  const l = await V.controlerPreche(p({ intro: [T('Tous les savants sont unanimes : le café est interdit.')], preuves: [T('Selon l\'imam an-Nawawi, il faut dormir tôt.')], lecons: [T('Soyons patients.')] }), {}); assert.deepEqual(l.map(x => [x.partie, x.gravite, x.code]), [['intro', 'verifier', 'paroleLibre'], ['preuves', 'verifier', 'paroleLibre']]);
  assert.deepEqual(await V.controlerPreche(p({ intro: [T('Tous les savants sont unanimes.')] }), {}, [{ code: 'paroleLibre', partie: 'intro', extrait: 'Tous les savants sont unanimes.' }]), []);
});

// ── MESURES ET COÛTS ──
test('une mesure ne contient que des nombres et des noms techniques, jamais la question ni la réponse', async () => {
  role.reponse = () => flux(BONNE); await demander({ messages: [{ role: 'user', content: 'ZEBRE Karim karim@x.test divorce' }] }); const l = JSON.parse(lignes.find(x => x.startsWith('[mesure]')).slice(9)); assert.deepEqual(Object.keys(l).sort(), [...CHAMPS].sort());
  assert.ok(!/ZEBRE|Karim|@|divorce|jeûne|Bois/i.test(lignes.join('\n'))); assert.equal(l.appels, 3); assert.equal(l.modeles, 'modele-fictif'); assert.equal(l.jetons_entree, 3000); assert.equal(l.jetons_sortie, 1500); assert.ok(l.cout_micro_usd > 0 && l.ms_etapes.verification >= 0);
  const sql = readFileSync(new URL('../supabase/011_mesures.sql', import.meta.url), 'utf8'); for (const c of CHAMPS) assert.match(sql, new RegExp(`\\b${c}\\b`), c);
});
test('le budget atteint arrête tout avant le premier appel, après des alertes', async () => {
  process.env.LIMIT_COUT_JOUR = '0.02'; role.reponse = () => flux(BONNE); await demander(); assert.ok(lignes.some(x => /alerte : 100 % du budget du jour/.test(x))); demandes = []; const r = await demander(); assert.equal(r.res.code, 503); assert.equal(demandes.length, 0);
});

// ── PHASE 2 ── éteinte
test('la phase 2 ne s\'allume jamais en production', async () => {
  const { phase2 } = await import('../api/_niveaux.js'); assert.equal(phase2(), false); process.env.NOUR_PHASE2 = '1'; assert.equal(phase2(), true); process.env.VERCEL_ENV = 'production'; assert.equal(phase2(), false);
});
test('phase 2, hors production : deux, trois ou cinq appels au plus selon la question', async () => {
  const { niveauDe, planSimple } = await import('../api/_niveaux.js'); process.env.NOUR_PHASE2 = '1'; role.reponse = () => flux('Le café est interdit. Le thé est interdit. Le lait est interdit.'); role.relecture = c => flux(relecture(c, () => ({ nature: 'fiqh', statut: 'insuffisant' })));
  await demander({ messages: [{ role: 'user', content: 'Explique-moi 2:183' }] }); assert.deepEqual(demandes.map(d => d.t), ['reponse', 'relecture']); demandes = []; await demander(); assert.deepEqual(demandes.map(d => d.t), ['analyse', 'reponse', 'relecture']);
  assert.equal(niveauDe({ question: 'Que disent les hanafites ?' }), 3); assert.equal(await planSimple('Explique 2:999', ''), null);
});

// ── PHRASES ORPHELINES ── phrases relevées dans les essais réels du 29/12/2026 (R10, R12, R02, R11, R05) ; les refus sont ceux du contrôle de ce jour-là
const oter = async (t, C, refus) => { const A = await V.analyser(t, C); return V.retirer(A, A.U.filter(u => refus.test(u.t)).map(u => u.id)).texte; };
test('une phrase qui renvoie à une phrase retirée part avec elle, et son jugement ne change pas de hadith', async () => {
  const C = await contexte({ hadiths: ['muslim:2026'] });
  const r10 = await oter('## Les récits discutés\n\nLe récit du toucher pendant la prosternation est rapporté.\n\nIl mentionne aussi un récit sur le baiser. Ce récit a été jugé faible par les savants du Hedjaz et authentique par ceux de Koufa.\n\nJe n\'ai pas trouvé ces deux récits dans les textes consultés.', C, /baiser/); assert.equal(r10, '## Les récits discutés\n\nLe récit du toucher pendant la prosternation est rapporté.');
  const r12 = await oter('**L\'interdiction**\n\n[[h:muslim:2026]]\n**Sens :** que personne ne boive debout.\n\n**Le récit selon lequel le Prophète ﷺ a bu debout**\n\nJe ne l\'ai pas trouvé dans les textes consultés.\n\n**Des pratiques de Compagnons**', C, /récit selon lequel/); assert.ok(!/trouvé/.test(r12) && r12.includes('[[h:muslim:2026]]') && r12.includes('pratiques de Compagnons'), r12);
});
test('le renvoi est reconnu dans les vingt langues, et une phrase qui tient seule reste', async () => {
  const L = { fr: ['Ce récit est faible.', 'Malik exige un jour.'], en: ['This report is weak.', 'Malik requires a day.'], ar: ['هذا الحديث ضعيف.', 'يرى مالك قضاء يوم.'], es: ['Este relato es débil.', 'Malik exige un día.'], pt: ['Este relato é fraco.', 'Malik exige um dia.'], id: ['Riwayat ini lemah.', 'Malik mewajibkan satu hari.'], ms: ['Hadis itu lemah.', 'Malik mewajibkan satu hari.'], ur: ['یہ روایت ضعیف ہے۔', 'مالک ایک دن کہتے ہیں۔'], fa: ['این روایت ضعیف است.', 'مالک یک روز می‌گوید.'], bn: ['এটি দুর্বল।', 'মালিক একদিন বলেন।'], ha: ['Wannan hadisi mai rauni ne.', 'Malik ya ce rana ɗaya.'], hi: ['यह हदीस कमज़ोर है।', 'मालिक एक दिन कहते हैं।'], tr: ['Bu rivayet zayıftır.', 'Malik bir gün der.'], sw: ['Hii ni dhaifu.', 'Malik anasema siku moja.'], ru: ['Этот рассказ слабый.', 'Малик требует один день.'], de: ['Dieser Bericht ist schwach.', 'Malik verlangt einen Tag.'], nl: ['Deze overlevering is zwak.', 'Malik eist een dag.'], it: ['Questo racconto è debole.', 'Malik richiede un giorno.'], 'zh-Hans': ['这段传述是羸弱的。', '马立克要求补一天。'], 'zh-Hant': ['這段傳述是羸弱的。', '馬立克要求補一天。'] };
  assert.deepEqual(Object.keys(L).sort(), LANGUES.slice().sort()); for (const [k, [lie, seul]] of Object.entries(L)) { const A = V.decouper(`X 0 X.\n\n${lie}\n\nX 1 X.\n\n${seul}`); for (const u of A.U) u.portee = []; const t = V.retirer(A, A.U.filter(u => /^X/.test(u.t)).map(u => u.id)).texte; assert.equal(t, seul, k); }
});
test('un hadith dont la traduction est refusée ne reste pas en arabe seul ; l\'annonce qui a sa propre preuve reste', async () => {
  const C = { ...await contexte({ hadiths: ['muslim:2026'] }), passages: new Map([['malik/681', { nom: 'Muwatta’', t: 'من أكل ناسيا فعليه قضاء يوم' }]]) };
  assert.equal(await oter('Une phrase.\n\n[[h:muslim:2026]]\n**Sens :** traduction trop large.\n\nUne autre.', C, /trop large/), 'Une phrase.\n\nUne autre.');
  assert.equal(await oter('Le jour se rattrape [[p:malik:681]] :\n\n[[h:muslim:2026]]\n**Sens :** traduction trop large.\n\nUne autre.', C, /trop large/), 'Le jour se rattrape [[p:malik:681]].\n\nUne autre.');
  assert.ok((await oter('[[h:muslim:2026]]\n**Sens :** traduction trop large.\n\nBoire debout est réprouvé [[h:muslim:2026]].', C, /trop large/)).startsWith('[[h:muslim:2026]]'));
});
test('« Ibn as-Salah distingue deux sortes : » est prouvé par sa liste, pas par celle d\'un autre', async () => {
  const p = new Map([['ibnsalah/28', { nom: 'Ibn as-Salah', t: 'الحديث الحسن قسمان' }], ['malik/681', { nom: 'Muwatta’', t: 'من أكل ناسيا فعليه قضاء يوم' }]]), C = { ...await contexte({}), passages: p }, f = async t => (await V.analyser(t, C)).U[0].fautes.map(x => x.code);
  assert.deepEqual(await f('Ibn as-Salah distingue deux sortes :\n- la première [[p:ibnsalah:28]]\n- la seconde [[p:ibnsalah:28]]'), []); assert.deepEqual(await f('Ibn as-Salah distingue deux sortes :\n- la première [[p:malik:681]]'), ['savant']);
});
test('la phrase de l\'app citée entre guillemets n\'est pas effacée comme une fausse citation', async () => { const s = (await textes('ar')).livre.sansPreuve, t = `فجوابي فيها: «${s}»`; assert.ok((await montrer(t, { ...await contexte({}), lang: 'ar' })).includes(s)); });

// ── PHASE 2D ── la trace de l'essai garde chaque brouillon, et la borne de coût ne peut pas être dépassée
test('essai : chaque brouillon jugé et ses refus sont gardés à part, sans changer le texte publié', async () => {
  const C = await contexte({}), t1 = 'Le Prophète ﷺ a dit que le café est interdit.\n\nLe Prophète ﷺ a dit que le thé est interdit.\n\nLe Prophète ﷺ a dit que le lait est interdit.', t2 = 'Buvez de l\'eau.';
  role = {}; const r = await V.verifier(t1, C, { reste: () => 3, corriger: async () => t2, note: m => lignes.push(m) }); assert.deepEqual(lignes, []);
  assert.deepEqual(r.brouillons.map(b => b.texte), [t1, t2]); assert.ok(r.brouillons[0].refusees.length >= 3); assert.equal(r.brouillons[1].garde, true); assert.equal(r.brouillons[0].garde, false); assert.ok(r.texte.includes(t2));
});
test('la borne de coût compte les octets : un texte arabe ne peut pas coûter plus que prévu', async () => {
  const { maximum } = await import('../api/_ia.js'), t = 'صِيَامُ'.repeat(1000), envoi = { max_tokens: 100, messages: [{ role: 'user', content: t }] }; assert.ok(maximum('claude-sonnet-5-6', envoi) >= Buffer.byteLength(t) * 2.5 / 1e6);
});
