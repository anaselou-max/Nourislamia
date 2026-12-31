// Le sens après un retrait, une correction, une traduction ou une mise en page. Aucun appel réel ; les phrases d'essai sont des DONNÉES DE TEST FICTIVES.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAS, CATEGORIES } from '../outils/qualite/contresens/cas.mjs';
import { CAS as CAS2 } from '../outils/qualite/contresens/cas-2.mjs';
import { CAS as CAS3 } from '../outils/qualite/contresens/cas-3.mjs';
import { banc, contexteDe } from '../outils/qualite/contresens/banc.mjs';
const V = await import('../api/_verifier.js'), I = await import('../api/_integrite.js'), { flux, travail, relecture } = await import('../outils/qualite/simulateur.mjs'), { textes, LANGUES } = await import('../api/_langues.js');
await import('../langues.js'); await import('../export.js');
const B59 = '[[p:bidayamujtahid:1:59]]', B58 = '[[p:bidayamujtahid:1:58]]', M681 = '[[p:malik:681]]';
const appels = []; let role = {}; process.env.ANTHROPIC_API_KEY = 'cle-secrete';
test.beforeEach(() => { appels.length = 0; role = {}; for (const k of ['NOUR_PHASE2', 'NOUR_CORRECTION', 'VERCEL_ENV']) delete process.env[k]; for (const k of ['info', 'error', 'warn']) console[k] = () => {}; globalThis.fetch = async (u, o) => { const c = JSON.parse(o.body), t = travail(c); appels.push({ t, c }); return role[t] ? role[t](c) : t === 'relecture' ? flux(relecture(c)) : t === 'analyse' ? flux('{"recherches":[],"references":[],"versets":[]}') : flux('Buvez de l\'eau.'); }; });

test('le banc couvre les vingt catégories, avec des fautes et des cas justes, dans les vingt langues', () => {
  assert.equal(CATEGORIES.length, 20); for (let c = 1; c <= 20; c++) { assert.ok(CAS.filter(x => x.cat === c && x.genre === 'faute').length >= 5, 'fautes ' + c); assert.ok(CAS.filter(x => x.cat === c && x.genre === 'juste').length >= 4, 'justes ' + c); }
  assert.ok(CAS.length >= 200); assert.deepEqual([...new Set(CAS.map(x => x.lang))].sort(), LANGUES.slice().sort());
});
test('aucune faute de sens du premier et du second lot n\'atteint le lecteur ; au plus une du troisième', async () => {
  for (const [l, max] of [[CAS, 0], [CAS2, 0], [CAS3, 1]]) { const r = (await banc(l)).filter(x => x.genre === 'faute' && x.echec); assert.ok(r.length <= max, r.map(x => `${x.id} ${x.echec}`).join('\n')); }
});
test('la prudence ne coûte pas plus de quatre phrases justes sur 194', async () => { const r = (await banc([...CAS, ...CAS2, ...CAS3])).filter(x => x.genre === 'juste' && x.echec); assert.ok(r.length <= 4, r.map(x => `${x.id} ${x.echec}`).join('\n')); });

const publier = async (t, refus, lang = 'fr') => { const K = await contexteDe(t, lang), A = await V.analyser(t, K); for (const u of A.U) { u.fautes = []; u.statut = refus.some(r => u.t.includes(r)) ? 'insuffisant' : 'direct'; } return V.publier(A, A.U.filter(u => u.statut === 'insuffisant').map(u => u.id), K, { programme: false }); };
test('R10 : le degré du hadith du baiser ne passe jamais au récit de la prosternation', async () => {
  const r = await publier(`Ibn Rushd rapporte que le Prophète ﷺ touchait 'A'isha pendant la prosternation ${B59}.\n\nIl mentionne aussi le hadith du baiser. Ce récit a été jugé faible par les savants du Hedjaz et authentique par ceux de Koufa ${B59}.`, ['hadith du baiser']);
  assert.match(r.texte, /prosternation/); assert.doesNotMatch(r.texte, /jugé faible|Koufa/);
});
test('R12 : « je ne l\'ai pas trouvé » ne passe jamais au hadith affiché juste avant', async () => {
  const r = await publier('[[h:muslim:2026]]\n**Sens :** que personne ne boive debout.\n\n**Le récit selon lequel il a bu debout**\n\nJe ne l\'ai pas trouvé dans les textes consultés, ce qui ne dit rien de son authenticité.', ['a bu debout']);
  assert.match(r.texte, /muslim:2026/); assert.doesNotMatch(r.texte, /pas trouvé dans les textes/);
});
test('une exception retirée est signalée à sa place, dans chaque langue', async () => {
  for (const lang of LANGUES) { const n = (await textes(lang)).livre.incomplet; assert.ok(n && n.length > 12, lang); }
  const r = await publier(`Le toucher annule les ablutions ${B58}.\n\nToutefois, l'enfant est excepté ${B58}.\n\nLe voyage est un autre sujet.`, ['excepté']), n = (await textes('fr')).livre.incomplet; assert.ok(r.texte.indexOf(n) > 0 && r.texte.indexOf(n) < r.texte.indexOf('Le voyage'));
});
test('un mot de liaison devenu faux part seul quand la phrase a sa propre preuve', async () => { const r = await publier(`Le café est interdit.\n\nToutefois, Malik demande un jour ${M681}.`, ['café']); assert.ok(r.texte.startsWith(`Malik demande un jour ${M681}.`), r.texte); });
test('le contrôle final arrête un texte où un renvoi a changé d\'objet, même si le retrait l\'a laissé passer', async () => {
  const t = `Le récit du toucher est rapporté ${B59}.\n\nLe récit du baiser est rapporté ${B59}.\n\nCe récit est faible ${B59}.`, K = await contexteDe(t, 'fr'), A = await V.analyser(t, K), B = await V.analyser(`Le récit du toucher est rapporté ${B59}.\n\nCe récit est faible ${B59}.`, K), d = I.controleFinal(A, B);
  assert.ok(d.some(x => x.code === 'renvoi' && /faible/.test(x.t))); assert.deepEqual(I.controleFinal(A, await V.analyser(t, K)), []); assert.ok(I.controleFinal(A, await V.analyser(t + '\n\nUne phrase ajoutée.', K)).some(x => x.code === 'texte'));
});
test('les liens donnés par la seconde lecture sont suivis, même sans mot reconnu', async () => {
  const t = `Malik demande un jour ${M681}.\n\nLa seconde thèse est plus dure.\n\nOn y voit un excès ${B58}.`, K = { ...await contexteDe(t, 'fr'), liens: true };
  role.relecture = c => { assert.ok(c.output_config.format.schema.properties.phrases.items.properties.depend); return flux(relecture(c, x => ({ depend: /excès/.test(x) ? [2] : [], precise: 0, ...(/seconde thèse/.test(x) && { nature: 'fiqh', statut: 'insuffisant' }) }))); };
  const r = await V.verifier(t, K, {}); assert.match(r.texte, /Malik/); assert.doesNotMatch(r.texte, /excès/);
  role.relecture = c => { assert.ok(!c.output_config.format.schema.properties.phrases.items.properties.depend); return flux(relecture(c)); }; await V.verifier('Buvez de l\'eau.', { ...K, liens: false }, {});
});
test('chaque affirmation du registre a tous ses champs et ses liens par numéro', async () => {
  const t = `Le récit du baiser est rapporté ${B59}. Ce récit est faible ${B59}.`, A = await V.analyser(t, await contexteDe(t, 'fr')), r = I.registre(A, { question_id: 'R10', corpus: 'x', modele: 'y' });
  assert.deepEqual(Object.keys(r[0]), ['claim_id', 'question_id', 'subquestion_id', 'subject_id', 'claim_type', 'claim_text', 'source_ids', 'passage_ids', 'attribution', 'narrator', 'scholar', 'school', 'scope', 'conditions', 'exceptions', 'dependencies', 'contradictions', 'verification_status', 'corpus_version', 'model_version']);
  assert.equal(r[1].subject_id, 'R10-001'); assert.deepEqual(r[1].dependencies, [{ claim_id: 'R10-001', type: 'renvoi' }]);
});

// ── CORRECTION CONDITIONNELLE ── simulée : aucun appel réel, aucune dépense
const essai = async (t, corrige, C = {}) => { let n = 1, ouvert = 0, demande = ''; const K = { ...await contexteDe(t + corrige, 'fr'), ...C }; const r = await V.verifier(t, K, { reste: () => n, ouvrir: () => { ouvert++; n = 2; }, corriger: async d => { demande = d; return corrige; } }); return { r, ouvert, demande }; };
test('un défaut important ouvre une seule correction, dont la demande nomme les défauts et les seules preuves permises', async () => {
  const x = await essai(`Selon an-Nawawi, un jour est à refaire ${M681}.`, `Malik demande un jour à la place ${M681}.`); assert.equal(x.ouvert, 1); assert.equal(x.r.corrections, 1); assert.match(x.demande, /attribution incorrecte/); assert.ok(x.demande.includes(`PREUVES UTILISABLES, aucune autre : ${M681}`)); assert.match(x.demande, /N'invente aucune référence/); assert.equal(x.r.texte, `Malik demande un jour à la place ${M681}.`);
});
test('sans défaut important, rien n\'est ouvert ; sans autorisation non plus', async () => {
  role.relecture = c => flux(relecture(c, t => (/café/.test(t) ? { nature: 'conseil', statut: 'insuffisant' } : null))); const x = await essai(`Malik demande un jour ${M681}.\n\nLe café est bon.\n\nLe repos est utile.\n\nLa marche est utile.\n\nLe sommeil est utile.`, 'X'); assert.equal(x.ouvert, 0); assert.equal(x.r.corrections, 0);
  const t = `Selon an-Nawawi, un jour est à refaire ${M681}.`, r = await V.verifier(t, await contexteDe(t, 'fr'), { reste: () => 1, corriger: async () => 'X' }); assert.equal(r.corrections, 0); assert.doesNotMatch(r.texte, /Nawawi/);
});
test('une correction ratée ne remplace pas la première version, et la phrase fautive part', async () => {
  const x = await essai(`Malik demande un jour ${M681}.\n\nSelon an-Nawawi, un autre jour est à refaire ${M681}.`, `Selon an-Nawawi, un jour est à refaire ${M681}.\n\nSelon al-Ghazali, deux jours sont à refaire ${M681}.`); assert.equal(x.r.brouillons[0].garde, true); assert.match(x.r.texte, /Malik/); assert.doesNotMatch(x.r.texte, /Nawawi|Ghazali/);
});
test('une correction qui perd une négation déjà acceptée n\'est pas publiée ainsi', async () => {
  const x = await essai(`Le toucher sans plaisir n'annule pas les ablutions chez Malik ${B58}.\n\nSelon an-Nawawi, un jour est à refaire ${M681}.\n\nSelon al-Ghazali, deux jours sont à refaire ${M681}.`, `Le toucher sans plaisir annule les ablutions chez Malik ${B58}.\n\nMalik demande un jour ${M681}.`); assert.ok(x.r.ecarts.length); assert.doesNotMatch(x.r.texte, /plaisir annule/);
});
test('en vrai parcours : la correction au niveau 2 reste éteinte sans son réglage, et ne dépasse jamais cinq appels', async () => {
  const { default: handler } = await import('../api/chat.js'), { EventEmitter } = await import('node:events'); const envoyer = async () => { appels.length = 0; const r = Object.assign(new EventEmitter(), { statut: 200, corps: '', headersSent: false, setHeader() {}, status(s) { r.statut = s; return r; }, json() { return r; }, write(x) { r.headersSent = true; r.corps += x; return true; }, end() { r.writableEnded = true; r.emit('close'); } }); await handler({ method: 'POST', headers: { host: 'x', origin: 'https://x', 'content-type': 'application/json', 'x-real-ip': '9.9.9.' + (envoyer.n = (envoyer.n || 0) + 1) }, socket: {}, body: { mode: 'chat', lang: 'fr', messages: [{ role: 'user', content: 'Que dit la politesse du repas ?' }] } }, r); return appels.map(a => a.t); };
  process.env.NOUR_PHASE2 = '1'; role.reponse = () => flux('Selon an-Nawawi, le repas est obligatoire.\n\nBois de l\'eau.\n\nRepose-toi.\n\nMange lentement.\n\nPartage ton repas.'); role.correction = () => flux('Mange lentement.');
  assert.deepEqual(await envoyer(), ['analyse', 'reponse', 'relecture']); process.env.NOUR_CORRECTION = '1'; assert.deepEqual(await envoyer(), ['analyse', 'reponse', 'relecture', 'correction', 'relecture']);
  process.env.VERCEL_ENV = 'production'; const avec = await envoyer(); delete process.env.NOUR_CORRECTION; delete process.env.NOUR_PHASE2; assert.deepEqual(avec, await envoyer());      // en production, le réglage ne change rien
});

// ── ÉCRAN, PDF, TRADUCTION ──
test('une phrase que l\'affichage a coupée est repérée', async () => { const t = `Le jeûne est prescrit [[2:183]]. Il a dit « من صام » hier.`, B = V.decouper(t); assert.deepEqual(I.nonAffichees(B, 'Le jeûne est prescrit (Al-Baqara 2:183). Il a dit « من صام » hier.'), []); assert.deepEqual(I.nonAffichees(B, 'Le jeûne est prescrit (2:183). Il a dit « … » hier.'), [2]); });
test('le PDF dit exactement ce que dit l\'écran, après un retrait', async () => {
  const { texte } = await publier(`## Le toucher\n\nMalik exige le plaisir ${B58}.\n\nToutefois, l'enfant est excepté ${B58}.\n\n- un jour ${M681} ;\n- deux jours.`, ['excepté', 'deux jours']), { poser } = await import('../api/_preuves.js'), K = await contexteDe(texte, 'fr'), p = poser(K.hadiths, 'fr', false, K.passages), fin = await p.ajouter(texte) + await p.finir();
  const h = globalThis.nourDocument({ hist: [{ role: 'user', content: 'Q ?' }, { role: 'assistant', content: fin }], L: { dir: 'ltr' }, lang: 'fr', date: 'x', iso: '2026-12-30', css: '', entete: 'e', rosace: 'r' }), net = s => s.replace(/<[^>]*>/g, '').replace(/&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&').replace(/[\s\u2066-\u2069*#-]/g, '');
  for (const phrase of ['Malik exige le plaisir', (await textes('fr')).livre.incomplet, 'un jour']) assert.ok(net(h).includes(net(phrase)), phrase); assert.doesNotMatch(h, /excepté|deux jours/);
});
test('une traduction qui perd une preuve, une personne ou une négation est vue ; une nuance est seulement signalée', () => {
  const s = `Malik ne demande pas d'expiation ${M681}.`, c = (a, b, l) => I.controleTraduction(a, b, 'fr', l).filter(x => !x.regarder).map(x => x.code); assert.deepEqual(c(s, `Malik does not require expiation ${M681}.`, 'en'), []); assert.deepEqual(c(s, `Malik requires expiation ${M681}.`, 'en'), ['negation']); assert.deepEqual(c(s, 'Malik does not require expiation.', 'en'), ['reperes']); assert.ok(I.controleTraduction('Certains savants jeûnent.', 'All scholars fast.', 'fr', 'en').every(x => x.regarder));
});

// ── LES ESSAIS RÉELS DU 30/12/2026 (phase 2D) ── phrases exactes de l'IA, refusées à tort ce jour-là, et les fautes voisines qui doivent rester refusées
const fautesDans = async (t, lang = 'fr') => { const A = await V.analyser(t, await contexteDe(t, lang)); return A.U.filter(u => !u.seul).flatMap(u => u.fautes.map(f => f.code)); };
test('un recueil ou un savant nommé dans le passage cité n\'est plus refusé (R10, R03)', async () => {
  const T = { nom: 'Tafsir Ibn Kathir', t: 'وقال الترمذي: سمعت البخاري يضعف هذا الحديث، وقال: حبيب بن أبي ثابت لم يسمع من عروة', ecoles: [], natures: [] }, K = { lang: 'fr', question: '', hadiths: new Map(), passages: new Map([['ibnkathir/4:43', T]]) }, f = async t => (await V.analyser(t, K)).U.flatMap(u => u.fautes.map(x => x.code));
  assert.deepEqual(await f("Ibn Kathir rapporte qu'at-Tirmidhi a entendu al-Boukhari affaiblir la version transmise par Habib ibn Abi Thabit [[p:ibnkathir:4:43]]."), []);
  assert.deepEqual(await f("Ibn Kathir rapporte qu'an-Nasa'i a affaibli la version transmise par Habib [[p:ibnkathir:4:43]]."), ['recueil']);
  assert.deepEqual(await fautesDans("Ibn Rushd rapporte que la majorité le considère comme pécheur et tenu de rattraper, tandis que certains zahirites, dont Ibn Hazm, le considèrent comme pécheur sans rattrapage [[p:bidayamujtahid:2:160]]."), []);
  assert.deepEqual(await fautesDans("Ibn Taymiyya le considère comme pécheur sans rattrapage [[p:bidayamujtahid:2:160]]."), ['savant']);
});
test('dire qu\'une école est insuffisamment documentée n\'affirme rien d\'elle (R12)', async () => {
  assert.deepEqual(await fautesDans('- **Hanafite :** insuffisamment documentée.\n- **Hanbalite :** insuffisamment documentée.'), []); assert.deepEqual(await fautesDans("- **Hanafite :** c'est interdit."), ['ecole']);
});
test('« il n\'y a pas accord » se prouve par une divergence ; « aucun savant ne conteste » non (R10)', async () => {
  assert.deepEqual(await fautesDans(`Les savants ont divergé ${B58}.\n\nIl n'y a donc pas, d'après ces textes, d'accord de tous les savants : la divergence porte à la fois sur le sens du verset et sur la règle.`), []);
  for (const t of [`Les savants ont divergé ${B58}.\n\nTous les savants sont d'accord sur ce point.`, `Les savants ont divergé ${B58}.\n\nAucun savant ne conteste cet accord unanime.`, "Il n'y a pas d'accord de tous les savants."]) assert.ok((await fautesDans(t)).includes('consensus'), t);
});
test('une attribution sans repère est levée si le second lecteur la prouve dans une source citée ailleurs (R04)', async () => {
  const t = `**الجواب:** أتمم صومك. أما القضاء ففيه قول للإمام مالك بوجوبه.\n\n- من أكل ناسيا فعليه قضاء يوم مكانه ${M681}.`, K = await contexteDe(t, 'ar'), lire = async mots => { const A = await V.analyser(t, K); assert.ok(A.U.some(u => u.fautes.some(f => f.code === 'savant'))); role.relecture = () => flux(JSON.stringify({ repond: true, manques: [], phrases: A.U.filter(u => !u.seul).map(u => ({ n: u.id, nature: 'fiqh', statut: 'direct', source: 'p:malik:681', mots, raison: '', contradiction: '' })) })); await V.lireReponse(A, K); return A.U.flatMap(u => u.fautes.map(f => f.code)); };
  assert.deepEqual(await lire('أَنَّ عَلَيْهِ قَضَاءَ يَوْمٍ مَكَانَهُ'), []); assert.deepEqual(await lire('كلام ليس في الموطأ أبدا هنا'), ['savant']);
  const t2 = t.replace('للإمام مالك', 'للإمام أحمد'), A = await V.analyser(t2, K); role.relecture = () => flux(JSON.stringify({ repond: true, manques: [], phrases: A.U.filter(u => !u.seul).map(u => ({ n: u.id, nature: 'fiqh', statut: 'direct', source: 'p:malik:681', mots: 'أَنَّ عَلَيْهِ قَضَاءَ يَوْمٍ مَكَانَهُ', raison: '', contradiction: '' })) })); await V.lireReponse(A, K); assert.ok(A.U.some(u => u.fautes.length), 'Ahmad n\'est pas dans ce passage');
});
test('un tableau dont toutes les lignes partent disparaît avec son en-tête et son titre (R05)', async () => {
  const t = `## Définition\n\nMalik impose un jour à la place ${M681}.\n\n## Comparaison\n\n| Point | Un | Deux |\n|---|---|---|\n| Mémoire | complète ${M681} | plus légère ${M681} |\n| Cause | la chaîne ${M681} | d'autres voies ${M681} |\n\n## Fin\n\nMalik le dit dans le Muwatta' ${M681}.`;
  const r = await publier(t, ['Mémoire', 'Cause']); assert.doesNotMatch(r.texte, /Point|---|Comparaison/); assert.match(r.texte, /Définition/); assert.match(r.texte, /## Fin/);
  const s = await publier(t, ['Cause']); assert.match(s.texte, /\| Point \| Un \| Deux \|\n\|---\|---\|---\|\n\| Mémoire/);
});
test('le cœur de la réponse retiré est un défaut important : il ouvre la correction, si elle est allumée (R04, R05)', async () => {
  const cas = async (t, refus) => { const A = await V.analyser(t, await contexteDe(t, 'fr')); for (const u of A.U) { u.fautes = []; u.statut = refus.some(r => u.t.includes(r)) ? 'partiel' : 'direct'; } return V.defautsImportants(A, { repond: true, manques: [] }).map(d => d.code); };
  const t = `Bismillah ar-Rahman ar-Rahim\n\n## Réponse directe\n\nTermine ton jeûne ${M681}. Pour le jour à refaire, Malik l'impose ${M681}.\n\n## Détails\n\nLe premier détail est là ${M681}.\n\nLe détail final est là ${M681}.`;
  assert.deepEqual(await cas(t, ['Malik l\'impose']), ['coeur']); assert.deepEqual(await cas(t, ['détail final']), []);
  assert.ok((await cas(`Phrase une ${M681}. Phrase deux ${M681}.\n\n| Point | Un |\n|---|---|\n| Mémoire | complète ${M681} |\n| Cause | chaîne ${M681} |`, ['Mémoire', 'Cause'])).includes('comparaison'));
});
test('les réponses réelles repassées dans le contrôle : une phrase levée reste jusqu\'au bout, une phrase refusée ne revient pas', async () => {
  const { rejouer } = await import('../outils/qualite/rejeu-2d.mjs'), { questions } = JSON.parse(readFileSync('docs/qualite/v3/2d/essai-2d.json')), R = Object.fromEntries(await Promise.all(questions.map(async q => [q.id, await rejouer(q)])));
  for (const r of Object.values(R)) { for (const l of r.levees) assert.ok(r.texte.includes(l.texte.replace(/\*\*/g, '').slice(0, 40)) || r.texte.replace(/\*\*/g, '').includes(l.texte.replace(/\*\*/g, '').slice(0, 40)), `${r.id} perd : ${l.texte}`); for (const x of r.refusees_aujourdhui) assert.ok(!r.texte.includes(x.texte), r.id); }
  assert.match(R.R04.texte, /أما القضاء ففيه قول للإمام مالك/); assert.match(R.R02.texte, /Ach-Chafi'i \| quatre jours/); assert.equal(R.R02.refusees_aujourdhui.length, 0); assert.doesNotMatch(R.R05.texte, /وجه المقارنة/); assert.match(R.R10.texte, /at-Tirmidhi a entendu al-Boukhari/);
});
