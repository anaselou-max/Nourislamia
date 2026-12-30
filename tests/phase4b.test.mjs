// Phase 4B : recherche dans les livres nommés, références, conditions, faux refus, cascade, réponse essentielle. Aucun appel réel ; les phrases d'essai sont des DONNÉES DE TEST FICTIVES.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const lire = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const R = await import('../api/_references.js'), N = await import('../api/_nommes.js'), K = await import('../api/_conditions.js'), D = await import('../api/_doutes.js'), F = await import('../api/_final.js'), V = await import('../api/_verifier.js'), C = await import('../api/_corpus.js'), M = await import('../api/_moteur.js'), X = await import('../api/_lexique.js'), { textes, LANGUES } = await import('../api/_langues.js');
const { flux, travail, relecture } = await import('../outils/qualite/simulateur.mjs'); let role = {}; process.env.ANTHROPIC_API_KEY = 'cle-secrete';
test.beforeEach(() => { role = {}; for (const k of ['info', 'error', 'warn']) console[k] = () => {}; globalThis.fetch = async (u, o) => { const c = JSON.parse(o.body), t = travail(c); return role[t] ? role[t](c) : flux(relecture(c)); }; });
const passages = async (...cles) => new Map(await Promise.all(cles.map(async c => { const [l, ...r] = c.split('/'), L = await C.livre(l), u = L.U.find(u => u.ref === r.join('/')); return [c, await M.passage(L, C.contexte(L, u).unites, 'preuve')]; })));
// Une phrase jugée : l'avis du second lecteur est donné, le programme décide
const juge = async (t, avis, P = new Map(), lang = 'fr') => { const A = await V.analyser(t, { lang, passages: P }); A.lang = lang; V.juger(A, { phrases: V.aJuger(A).map(u => ({ n: u.id, nature: 'sans_affirmation', statut: 'sans_objet', source: '', mots: '', contradiction: '', raison: '', ...avis(u.t) })) }, { regles: await V.termesDeRegle(lang), liens: true }); return A; };
const preuve = (source, mots, plus = {}) => ({ nature: 'fiqh', statut: 'direct', source, mots, ...plus });

// ── RÉFÉRENCES ──
test('un repère interne n’est jamais présenté comme une page imprimée', async () => {
  const n = await R.identite('mabsut/30:n148'), p = await R.identite('mabsut/3:62'); assert.ok(n.resolue && n.transmissible); assert.equal(n.nature, 'repère interne'); assert.equal(n.page, null);
  assert.equal(p.page, 62); assert.equal(p.volume, 3); for (const x of [n, p]) { assert.equal(x.edition.verifiee_sur_imprime, false); assert.match(x.empreinte, /^[0-9a-f]{12,}$/); assert.ok(x.id.includes('@')); }
});
test('les 478 repères « n » d’al-Mabsut se lisent, s’ouvrent et passent le contrôle d’une réponse', async () => {
  const L = (await C.livre('mabsut')).U.filter(u => /:n\d/.test(u.ref)); assert.equal(new Set(L.map(u => u.ref)).size, 478); for (const u of L) { const x = await R.identite('mabsut/' + u.ref); assert.ok(x.resolue && x.transmissible, u.ref); }
  const A = await V.analyser('As-Sarakhsi en parle [[p:mabsut:30:n148]].', { lang: 'fr', passages: await passages('mabsut/30:n148') }); assert.deepEqual(A.U[0].fautes, []); assert.equal(A.U[0].reperes.length, 1);
});
test('un repère inconnu, un livre absent ou une forme illisible ne se résout pas, et la cause est dite', async () => {
  for (const [c, r] of [['mabsut/30:n9999', /absent du livre/], ['livreinvente/1:1', /absent du registre/], ['mabsut', /illisible/], ['mabsut/../x', /illisible|absent/]]) { const x = await R.identite(c); assert.equal(x.resolue, false, c); assert.match(x.cause, r); assert.equal(await R.admissible(c), false); }
});
test('le relevé des références publié ne laisse aucun passage transmis sans adresse', () => { const r = JSON.stringify(lire('docs/qualite/v7/references.json')); assert.match(r, /478/); assert.match(r, /23995/); });

// ── LIVRES NOMMÉS ──
const plan = (ouvrages, plus = {}) => ({ sous_questions: [{ texte: 'essai', recherches: ['من نوى صيام التطوع من النهار'] }], recherches: [], concepts: [{ role: 'principal', arabe: 'النية' }], variantes: [], conditions: [], exceptions: [], contraires: [], expressions: [], ouvrages, ...plus });
test('un livre nommé est ouvert, et chaque recherche laisse une trace complète', async () => {
  const { choix, trace } = await N.ouvrirLesNommes(plan(['mughni'])); assert.ok(choix.length >= 3 && choix.length <= N.MAX_LIVRE); assert.ok(choix.every(c => c.cle.startsWith('mughni/')));
  for (const k of ['sous_question', 'concept', 'ouvrage', 'identifiant', 'statut', 'autorise', 'requetes', 'resultats', 'selectionnes', 'transmis', 'rejets', 'absence']) assert.ok(k in trace[0], k); assert.ok(trace[0].rejets.every(r => r.cause)); assert.ok(choix.some(c => c.cle === 'mughni/8:20'));
});
test('un livre inconnu ou sans droit n’est pas consulté, et la trace ne dit jamais qu’il n’en parle pas', async () => {
  const f = [...new Set(lire('assets/corpus/registre.json').ouvrages?.map?.(o => o.id) || [])], ferme = []; for (const id of f) if (!await C.generable(id)) ferme.push(id);
  for (const id of ['livreinvente', ...ferme.slice(0, 3)]) { const { choix, trace } = await N.ouvrirLesNommes(plan([id])); assert.equal(choix.length, 0, id); assert.equal(trace[0].autorise, false); assert.match(trace[0].absence, /non consulté/); }
  const { choix, trace } = await N.ouvrirLesNommes(plan(['nukhba'], { sous_questions: [{ texte: 'x', recherches: ['قسطرة شبكية فضائية'] }], concepts: [] })); assert.equal(choix.length, 0); assert.match(trace[0].absence, /ne dit pas que le livre n’en parle pas/); assert.equal(trace[0].relance, true);
});
test('ouvrir les livres nommés n’enlève aucun passage des autres étapes', () => { for (const q of lire('docs/qualite/v7/recherche-20.json').questions) assert.deepEqual(q.disparus, [], q.id); });

// ── CONDITIONS ET LIMITES ──
test('une règle citée sans la limite de temps que porte son passage est signalée ; avec la limite, non', async () => {
  const P = await passages('mabsut/3:62'), o = { passages: P, lang: 'fr' }, a = () => preuve('p:mabsut:3:62', 'فأما النية بعد طلوع الفجر لصوم رمضان تجوز');
  const [r] = K.regles(await juge('Selon as-Sarakhsi, l’intention formée après le fajr suffit pour Ramadan [[p:mabsut:3:62]].', a, P), o); assert.ok(r.missing_information.length); assert.ok(r.time_limits.length);
  for (const k of ['rule_id', 'subject', 'ruling', 'source_ids', 'passage_ids', 'scholar', 'school', 'legal_scope', 'applicability', 'prerequisites', 'conditions', 'exceptions', 'time_limits', 'relevant_context', 'opposing_views', 'dependencies', 'verification_status', 'missing_information']) assert.ok(k in r, k);
  assert.ok(K.regles(await juge('Selon as-Sarakhsi, l’intention formée après le fajr suffit pour Ramadan si elle précède le milieu du jour [[p:mabsut:3:62]].', a, P), o).every(r => !r.missing_information.length));
});
test('la même règle vaut pour d’autres livres et d’autres sujets que Q03', async () => {
  for (const [l, mots, sans, avec] of [['umm/55:117', 'أنها أخته لم تصدق', 'Dans al-Umm, la déclaration de la femme qui se dit sa sœur n’est pas acceptée', 'sauf s’il la confirme'], ['nukhba/4', 'وَزِيَادَةُ رَاوِيهِمَا مَقْبُولَةٌ', 'Ibn Hajar admet l’ajout d’un transmetteur sûr', 'sauf s’il contredit plus sûr que lui'], ['umm/20:154', 'ولا بأس أن يبيع ثمر حائطه كله عرايا', 'Dans al-Umm, ash-Shafi’i autorise le propriétaire à vendre tous ses fruits', 'à condition de ne pas en vendre trop à chacun']]) {
    const P = await passages(l), k = 'p:' + l.replace('/', ':'), manque = async t => K.regles(await juge(t, () => preuve(k, mots), P), { passages: P, lang: 'fr' }).some(r => r.missing_information.length); assert.ok(await manque(`${sans} [[${k}]].`), 'sans ' + l); assert.ok(!await manque(`${sans}, ${avec} [[${k}]].`), 'avec ' + l);
  }
});
test('aucun code ne nomme Q03, et aucune limite n’est convertie en heure', () => { const s = ['_conditions', '_nommes', '_doutes', '_final'].map(f => readFileSync(new URL(`../api/${f}.js`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')).join('\n'); assert.doesNotMatch(s, /Q03|3:62|Q0\d/); assert.doesNotMatch(s, /\b12 ?h|\b12:00|midi civil/); });

// ── FAUX REFUS ──
test('nommer un savant à consulter ou un titre d’explication n’est pas une affirmation', async () => {
  for (const t of ['Un juriste hanbalite pourra t’aider à lire ce passage.', 'Une chaîne correcte ne suffit donc pas à prouver que le texte est authentique.', '## Comment comprendre ce récit\n\nCe point demande un savant.']) { const A = await juge(t, () => ({ nature: 'conseil' })); assert.ok(!V.refusee(A.U[0]), t); }
});
test('les vraies fautes restent refusées, même si le second lecteur les laisse passer', async () => {
  for (const t of ['L’école hanbalite accepte cela sans difficulté.', 'Une chaîne correcte prouve donc que ce hadith est authentique.', '## Le café est interdit\n\nCe point demande un savant.', 'Selon Ibn Hajar, cela est permis.', 'Le Prophète ﷺ a interdit cette pratique.', 'En bref, cette pratique est interdite.', 'Ce récit est faible.']) { const A = await juge(t, () => ({ nature: 'conseil' })); assert.ok(V.refusee(A.U[0]), t); }
});
test('« nulle part dans l’islam » est refusé ; « pas dans les textes consultés » est gardé', async () => {
  for (const [t, non] of [['Aucun livre de l’islam n’en parle.', true], ['Aucun savant ne mentionne ce cas.', true], ['Je n’ai trouvé, dans les textes consultés, aucun passage sur ce cas.', false]]) assert.equal(!!V.refusee((await juge(t, () => ({}))).U[0]), non, t);
});
test('sans second lecteur, aucune faute n’est levée', async () => { const A = await V.analyser('Un juriste hanbalite pourra t’aider à lire ce passage.', { lang: 'fr' }); assert.ok(A.U.every(u => !u.levees)); });
test('un accord de tous les savants doit être écrit près des mots montrés', async () => {
  const P = await passages('bidayamujtahid/2:109'), A = await juge('Tous les savants sont d’accord sur ce point [[p:bidayamujtahid:2:109]].', () => preuve('p:bidayamujtahid:2:109', 'فذهب الناس في هذين الحديثين مذهبين'), P); assert.ok(V.refusee(A.U[0]));
});

// ── CASCADE ──
const publie = async (t, refus) => { const P = await passages('malik/681'), A = await V.analyser(t, { lang: 'fr', passages: P }); A.lang = 'fr'; for (const u of A.U) { u.fautes = []; u.statut = refus.some(r => u.t.includes(r)) ? 'insuffisant' : 'direct'; } return V.publier(A, A.U.filter(u => u.statut === 'insuffisant').map(u => u.id), { lang: 'fr', passages: P }, { programme: false }); }, PM = '[[p:malik:681]]';
test('un titre refusé n’emporte pas les phrases prouvées qui le suivent, en paragraphe comme en liste', async () => {
  for (const t of [`## Ce que dit Ibn Rushd\n\nMalik demande un jour à la place ${PM}.\n\nLe repos est utile.`, `**Ce que dit Ibn Rushd**\n\n- Malik demande un jour à la place ${PM}.\n- Le repos est utile.`]) { const r = await publie(t, ['Ibn Rushd']); assert.match(r.texte, /Malik demande un jour/); assert.match(r.texte, /repos/); assert.doesNotMatch(r.texte, /Ibn Rushd/); }
});
test('une ligne de tableau refusée laisse les autres, une phrase qui dépend du sens part avec son sujet', async () => {
  const r = await publie(`| Avis | Texte |\n| --- | --- |\n| Malik | un jour à la place ${PM} |\n| Autre | le café est permis |`, ['café']); assert.match(r.texte, /un jour à la place/); assert.doesNotMatch(r.texte, /café/);
  const s = await publie(`Le récit du baiser est rapporté ${PM}.\n\nCe récit est faible ${PM}.\n\nLe repos est utile.`, ['baiser']); assert.doesNotMatch(s.texte, /faible/); assert.match(s.texte, /repos/);
});

// ── RÉPONSE ESSENTIELLE ET CONTRÔLE FINAL ──
test('la phrase qui répond est trouvée ; refusée, le lecteur en est averti dans sa langue', async () => {
  for (const l of LANGUES) { const L = (await textes(l)).livre; assert.ok(L.directe?.length > 12 && L.borne?.length > 12, l); }
  const P = await passages('malik/681'), t = `**Réponse directe :** le café est interdit pendant ce jour-là.\n\nMalik demande un jour à la place ${PM}.`; role.relecture = c => flux(relecture(c, x => (/café/.test(x) ? { nature: 'fiqh', statut: 'insuffisant', source: '', mots: '' } : null)));
  const r = await V.verifier(t, { lang: 'fr', passages: P, question: 'x', liens: true }, {}); assert.match(r.essentiel, /^retirée/); assert.ok(r.texte.includes((await textes('fr')).livre.directe)); assert.doesNotMatch(r.texte, /café/); assert.equal(r.coherence.coherent, false);
});
test('une réponse saine garde sa phrase essentielle, sans avertissement', async () => { const r = await V.verifier(`Malik demande un jour à la place ${PM}.`, { lang: 'fr', passages: await passages('malik/681'), question: 'x', liens: true }, {}); assert.equal(r.essentiel, 'gardée'); assert.equal(r.coherence.coherent, true); assert.ok(r.coherence.jamais_juge_par_programme.length >= 4); });
test('chaque sous-question reçoit un statut qui n’invente rien', () => {
  const s = { preuves: ['malik/681'], contraires: [] }, f = (statut, fautes = []) => [{ passage: 'p:malik:681', statut, fautes }], cites = new Set(['malik/681']);
  assert.equal(F.statutSous(s, { cites, fiches: f(V.STATUTS.direct) }), 'établie'); assert.equal(F.statutSous(s, { cites, fiches: f(V.STATUTS.divergence) }), 'divergence documentée'); assert.equal(F.statutSous(s, { cites, fiches: f(V.STATUTS.direct), bornes: [{ passage_ids: ['p:malik:681'] }] }), 'partiellement établie');
  assert.equal(F.statutSous({ preuves: [], contraires: [] }, {}), 'information absente des textes consultés'); assert.equal(F.statutSous({ preuves: [], contraires: [] }, { demandes: ['x'] }), 'clarification nécessaire'); assert.equal(F.statutSous(s, { cites, fiches: f(V.STATUTS.direct), sensible: 'x' }), 'relecture spécialisée nécessaire');
});

// ── NON-RÉGRESSION ──
test('le rejeu des 20 réponses : aucun refus justifié n’est levé, aucune phrase gardée n’est perdue', () => { const r = lire('docs/qualite/v7/rejeu-20.json'); assert.equal(r.bilan.justifie.gardees, 0); assert.equal(r.bilan.defendable.gardees, 0); assert.ok(r.bilan.a_tort.gardees >= 30); assert.deepEqual(r.questions.flatMap(q => q.perdues), []); });
test('les trois bancs de phrases gardent leur niveau', () => {
  for (const [j, tort, passe] of [['dev', 0, 0], ['final', 4, 3], ['final2', 2, 3]]) { const s = execFileSync(process.execPath, ['outils/qualite/banc-controle.mjs', j], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }); assert.ok(+/a_tort: (\d+)/.exec(s)[1] <= tort, j + s); assert.ok(+/incorrectes_conservees_a_tort: (\d+)/.exec(s)[1] <= passe, j + s); }
});
test('les jeux finaux sont ceux qui ont été figés avant d’être joués', () => { for (const [f, h] of [['banc-final', '2955437b8513ca4a805d05a1c82455c3b00d68582f9a71cde86126eef2029634'], ['banc-final2', '69ce6c123310762964ec5e19598d7bfbdfc09e8db1b47270f2fc239050582746']]) assert.equal(createHash('sha256').update(readFileSync(new URL(`../docs/qualite/v7/${f}.json`, import.meta.url))).digest('hex'), h, f); });
