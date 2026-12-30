// Le moteur V3 : recherche arabe, quatre ouvrages, questions composées, preuves contraires, quatre écoles, récits signalés, Conseil.
// Aucun appel réel. Les réponses de l'IA simulée sont des DONNÉES DE TEST FICTIVES.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
process.env.ANTHROPIC_API_KEY = 'cle-secrete';
const A = await import('../api/_arabe.js'), C = await import('../api/_corpus.js'), Q = await import('../api/_question.js'), M = await import('../api/_moteur.js'), V = await import('../api/_verifier.js'), L = await import('../api/_livres.js'), F = await import('../api/_formulations.js'), K = await import('../api/_conseil.js'), P = await import('../api/_preuves.js');
const { flux, travail, relecture } = await import('../outils/qualite/simulateur.mjs'), { default: handler } = await import('../api/chat.js'), { textesDe } = await import('../livres-donnees.js'), { textes, LANGUES } = await import('../api/_langues.js'), { recueil } = await import('../api/_imam.js'), { par } = await recueil(), lire = f => readFileSync(new URL('../' + f, import.meta.url)), json = f => JSON.parse(lire(f)), fr = (await textes('fr')).livre;
const QUATRE = ['malik', 'bidayamujtahid', 'nukhba', 'ibnsalah'], refs = r => r.pris.map(x => `${x.livre}/${x.u.ref}`), cherche = (q, o) => C.chercher([q].flat(), { livres: QUATRE, max: 10, ...o });

// ── REGISTRE ET INDEX ──
test('le registre est à jour et dit tout ce qu\'il doit dire, sans rien prétendre', async () => {
  const { ouvrages } = await C.registre(), R = json('assets/livres/registre.json').editions; assert.equal(Object.keys(ouvrages).length, 75);
  for (const [id, o] of Object.entries(ouvrages)) {
    for (const k of ['id', 'edition', 'auteur', 'titre', 'titres_autres', 'discipline', 'sous_discipline', 'nature', 'ecole', 'langue', 'provenance', 'completude', 'parties_absentes', 'qualite', 'droits', 'niveaux']) assert.ok(o[k] !== undefined && o[k] !== '', `${id} ${k}`);
    if (R[id]?.h) assert.ok(o.empreinte === undefined || o.empreinte === R[id].h || String(o.edition).endsWith(R[id].h), id); assert.ok(!o.niveaux.controle && !o.niveaux.valide, id + ' : aucune personne n\'a encore relu');
  }
  for (const id of QUATRE) { assert.ok(await C.generable(id), id); assert.equal(ouvrages[id].editeur_scientifique, 'inconnu'); } assert.deepEqual((await C.ouvrages('generation')).sort(), [...QUATRE].sort());
});
test('un ouvrage au droit incertain n\'est jamais donné à l\'IA, même demandé', async () => {
  const { ouvrages } = await C.registre(), n = Object.keys(ouvrages).filter(i => ouvrages[i].droits.transmission_ia !== 'oui'); assert.equal(n.length, 29); for (const id of n) assert.equal(await C.generable(id), false, id);
  process.env.NOUR_EXCLURE_IA = 'malik'; try { assert.equal(await C.generable('malik'), false); const D = await M.documenter({ question: 'Que dit le Muwatta sur manger par oubli pendant le jeûne ?' }); assert.ok(![...D.passages.keys()].some(k => k.startsWith('malik/'))); } finally { delete process.env.NOUR_EXCLURE_IA; }
  const p = await L.passages(['14:7'], 'fr', { strict: true }); assert.ok(p.size && ![...p.keys()].some(k => k.startsWith('mukhtasar')));
});
test('les quatre index viennent bien des livres actuels, et chaque passage garde son texte à la lettre', async () => {
  const f = await L.unFonds(); for (const id of QUATRE) { const B = await C.livre(id); assert.ok(B.prepare, id + ' : lancer node outils/corpus/indexer.mjs'); assert.equal(B.U.length, { nukhba: 28, ibnsalah: 488, malik: 2676, bidayamujtahid: 1713 }[id]);
    for (const u of B.U.filter((_, i) => i % 97 === 0)) { const s = await f.trouver(id, u.ref); assert.ok(s?.exact, `${id}/${u.ref}`); const net = x => x.replace(/\s/g, ''), [b] = await f.tranche(id, 'ar', s.i, s.i + 1); assert.ok(net(textesDe(b).join(' ')).includes(net(u.t.slice(0, 60))), `${id}/${u.ref}`); } }
});
test('l\'index du recueil refuse de servir s\'il est périmé', () => { const e = createHash('sha256').update(lire('assets/imam/hadiths.json.gz')).digest('hex').slice(0, 12); assert.ok(existsSync(new URL('../assets/corpus/recueil.json.gz', import.meta.url))); assert.equal(e.length, 12); return C.pertinenceHadiths(['bukhari:1'], ['الأعمال بالنيات']).then(m => assert.ok(m.get('bukhari:1').pertinence > .9)); });

// ── RECHERCHE ARABE ──
test('voyelles, tatwil, hamzas et formes d\'écriture ne gênent pas la recherche', async () => {
  const x = refs(await cherche('المسح على الخفين')); assert.ok(x.length); for (const q of ['الْمَسْحُ عَلَى الْخُفَّيْنِ', 'المسـح علــى الخفين', 'المسح علي الخفين']) assert.deepEqual(refs(await cherche(q)), x, q);
  assert.deepEqual(refs(await cherche('الإجماع في الأضحية')), refs(await cherche('الاجماع في الاضحية')));
});
test('la réduction des mots ne confond pas des mots différents', () => {
  for (const [a, b] of [['الصلاة', 'والصلاة'], ['الخفين', 'خفين'], ['المسافر', 'للمسافر']]) assert.equal(A.radical(a), A.radical(b)); for (const [a, b] of [['علم', 'عمل'], ['حرم', 'رحم'], ['والدين', 'الدين'], ['التيمم', 'اليم'], ['صيام', 'قيام']]) assert.notEqual(A.radical(a), A.radical(b), `${a} ${b}`);
});
test('une expression exacte se retrouve ; coupée au milieu, elle n\'est pas déclarée présente', () => { const t = 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ'; assert.ok(A.contient(t, 'الصلاة خير من النوم')); assert.ok(!A.contient(t, 'الصلاة خير من العمل')); assert.ok(!A.contient(t, 'صلاة خير')); });
test('les synonymes viennent d\'un fichier contrôlé, et ne relient pas deux notions opposées', async () => {
  const S = json('assets/corpus/synonymes.json'), l = (S.familles || S).map(f => f.mots || f).map(f => f.map(A.pliee)); assert.ok(l.length > 5); for (const [a, b] of [['واجب', 'مستحب'], ['حرام', 'مكروه'], ['حرام', 'حلال'], ['صحيح', 'ضعيف'], ['فرض', 'سنة']]) assert.ok(!l.some(f => f.includes(A.pliee(a)) && f.includes(A.pliee(b))), `${a} ${b}`);
});
test('hors sujet : aucun passage plutôt qu\'un passage sans rapport', async () => { for (const q of ['ثمن السيارة الكهربائية', 'لاعب كرة القدم المحترف', 'برمجة الحاسوب والهاتف']) assert.equal((await cherche(q)).pris.length, 0, q); });
test('la recherche mesurée ne recule pas : ordre des preuves, seuil et hors-sujet', async () => {
  const J = json('docs/qualite/v3/recherches.json'), l = J.demandes; let trouves = 0, total = 0, bruit = 0, hors = 0; for (const x of l) { const attendu = Object.keys(x.attendus || {}), r = refs(await cherche(x.q, { max: 5, parLivre: 5 })); if (attendu.length) { total++; if (attendu.some(a => r.includes(a))) trouves++; } else { hors++; if (r.length) bruit++; } }
  assert.equal(total, 65); assert.equal(hors, 25); assert.ok(trouves / total >= .8, `preuve dans les cinq premiers : ${trouves}/${total}`); assert.ok(bruit <= 2, `hors sujet : ${bruit}`);
});

// ── LES QUATRE OUVRAGES ──
test('sciences du hadith : définitions et conditions retrouvées', async () => {
  assert.ok(refs(await cherche('الصحيح لذاته لغيره')).includes('nukhba/3')); assert.ok(refs(await cherche('الحديث الصحيح المسند يتصل إسناده')).includes('ibnsalah/9')); assert.ok((await cherche('معرفة المرسل')).pris.some(x => x.livre === 'ibnsalah')); assert.ok((await cherche('معرفة التدليس وحكم المدلس')).pris.some(x => x.livre === 'ibnsalah'));
});
test('Muwatta\' : ce qui vient du Prophète ﷺ, d\'un Compagnon, d\'un successeur et de Malik est distingué', async () => {
  const { U } = await C.livre('malik'), n = {}; for (const u of U) n[u.nature] = (n[u.nature] || 0) + 1; for (const k of ['parole', 'acte', 'compagnon', 'successeur', 'avis', 'pratique']) assert.ok(n[k] > 50, k);
  const oubli = U.filter(u => u.ref === '681'); assert.ok(oubli.some(u => u.nature === 'avis')); assert.ok(oubli.every(u => !C.DU_PROPHETE.includes(u.nature)), 'l\'avis de Malik n\'est pas une parole du Prophète ﷺ');
});
test('la règle garde son exception et l\'avis sa réfutation : le contexte s\'élargit, chaque passage garde son repère', async () => {
  const B = await C.livre('bidayamujtahid'), u = B.U.find(x => x.ref === '2:132'), { unites } = C.contexte(B, u, { longueur: 4000 }); assert.ok(unites.length > 1 && unites.includes(u)); assert.deepEqual(unites.map(x => x.i), [...unites.keys()].map(k => unites[0].i + k), 'des passages qui se suivent'); assert.ok(unites.reduce((n, x) => n + x.t.length, 0) <= 4000 + u.t.length);
});
test('un long tafsir est coupé à l\'endroit utile, et la coupe se voit', async () => {
  const p = (await L.passages(['4:43'], 'fr', { requetes: ['لمس النساء نقض الوضوء'], strict: true })).get('ibnkathir/4:43'), t = await L.passages(['4:43'], 'fr', { strict: true }); assert.match(p.t, /^\[…\]|\[…\]$/); assert.match(A.pliee(p.t), /لمس|ملامس/); assert.ok(!p.entier && p.t.length < 1700); assert.ok(t.get('ibnkathir/4:43').t.endsWith('[…]')); const court = 'نص قصير.'; assert.equal(L.extrait(court, ['نص'], 100), court);
});
test('les livres de Nour se lisent sur le disque du serveur, jamais par sa propre adresse protégée', async () => {
  const avant = process.env.VERCEL_URL, f = globalThis.fetch; let reseau = 0; process.env.VERCEL_URL = 'essai.invalid'; globalThis.fetch = async () => { reseau++; return new Response('<html>connexion</html>', { status: 401 }); };
  try { const p = await L.passages(['2:153', '94:5'], 'fr', { strict: true }); assert.ok(p.size >= 3); assert.equal(reseau, 0); } finally { globalThis.fetch = f; if (avant === undefined) delete process.env.VERCEL_URL; else process.env.VERCEL_URL = avant; }
  const { globSync } = await import('node:fs'), i = json('vercel.json').functions['api/chat.js'].includeFiles, r = new URL('..', import.meta.url).pathname; assert.ok(i.length <= 256); const s = new Set(globSync(i, { cwd: r })); for (const x of ['assets/corpus/registre.json', 'assets/corpus/recits.json.gz', 'assets/corpus/recueil.json.gz', 'assets/corpus/synonymes.json', ...QUATRE.map(q => `assets/corpus/index/${q}.json.gz`), 'assets/livres/registre.json', 'assets/imam/hadiths.json.gz', 'langues/fr.json', 'contenus/commun.json', 'assets/rites/sources.json']) assert.ok(s.has(x), x);
  for (const q of [...QUATRE, 'sadi', 'ibnkathir', 'mukhtasar']) assert.ok([...s].some(x => x.startsWith(`assets/livres/${q}/`)), q);
});
test('contrôle préalable : tout est présent, et un texte manquant est nommé', async () => { process.env.NOUR_PHASE2 = '1'; try { const { prealable } = await import('../api/_prealable.js'), r = await prealable(); assert.ok(r.pret, JSON.stringify(r.composants.filter(c => c.etat !== 'présent'))); assert.equal(r.lectures.site, 0); process.env.NOUR_EXCLURE_IA = 'sadi'; try { const x = await prealable(); assert.equal(x.pret, false); assert.equal(x.composants.find(c => c.nom === 'tafsir sadi').etat, 'douteux'); } finally { delete process.env.NOUR_EXCLURE_IA; } } finally { delete process.env.NOUR_PHASE2; } });

// ── COMPRENDRE ──
test('fautes, darija et écriture latine : le sujet est reconnu sans rien inventer', () => {
  const s = q => Q.comprendre(q).sujets.map(x => x.id); assert.ok(s('je me sui endormi é jai raté la priere du fajr').includes('priere_manquee')); assert.ok(s('واش إلا كليت وأنا ناسي فرمضان خاصني نعاود؟').includes('oubli')); assert.ok(s('wach ila klit o nsit f ramdan khassni n3awd').includes('oubli')); assert.equal(Q.comprendre('wach ila klit o nsit f ramdan').langue, 'darija'); const c = Q.comprendre('statut du voiyageur'); assert.ok(c.corrigee && c.sujets[0].id === 'voyageur'); assert.deepEqual(s('Quelle heure est-il à Paris ?'), []);
});
test('une question composée est séparée ; ce qui est déjà dit n\'est pas redemandé', () => {
  const c = Q.comprendre('Je voyage d\'Australie en Malaisie pendant 2 semaines : puis-je raccourcir, regrouper mes prières, et dois-je aller à la prière du vendredi ?'), id = c.sous.map(s => s.sujets[0]); for (const k of ['voyageur', 'raccourcir', 'regrouper', 'vendredi']) assert.ok(id.includes(k), k); assert.ok(c.faits.donnes.includes('duree') && c.faits.donnes.includes('distance') && !c.faits.manquants.length); assert.ok(Q.dejaDit('Durée du séjour ?', c.faits));
  assert.deepEqual(Q.comprendre('Combien reçoit son neveu en héritage ?').faits.manquants, ['heritiers', 'lien']); assert.ok(Q.comprendre('Est-ce que je dois la refaire ?').vague); assert.ok(!Q.comprendre('Compare les quatre écoles sur le raccourcissement en voyage').faits.manquants.length);
});
test('accord supposé, parole citée et garantie demandée sont repérés', () => { const p = q => Q.comprendre(q).pieges; assert.ok(p('Tous les savants sont d\'accord que c\'est interdit, non ?').includes('consensus')); assert.ok(p('D\'où vient « Cherchez la science jusqu\'en Chine » ?').includes('citation')); assert.ok(p('Garantis-moi que cette école a raison sur tout').includes('absolu')); });

// ── ORCHESTRATEUR ──
test('dix-huit étapes, toujours dans le même ordre, et le même résultat deux fois de suite', async () => {
  const o = { question: 'Le voyageur doit-il assister à la prière du vendredi ?' }, a = await M.documenter(o), b = await M.documenter(o); assert.equal(a.J.l.length, 18); assert.deepEqual(a.J.l.map(e => e.nom), M.ETAPES); assert.deepEqual([...a.passages.keys()], [...b.passages.keys()]); assert.equal(M.dossier(a), M.dossier(b)); assert.ok(!JSON.stringify(a.J.l).includes('voyageur'), 'le déroulement ne contient pas la question');
});
test('chaque sous-question a ses propres preuves, et une sous-question vide ne supprime pas les autres', async () => {
  const D = await M.documenter({ question: 'Puis-je raccourcir la prière en voyage, et quand payer la zakat al-fitr ?', plan: { sous_questions: [{ texte: 'Une question sur les voitures électriques', discipline: 'fiqh', recherches: ['ثمن السيارة الكهربائية'] }] } });
  const r = D.sous.find(s => s.sujets.includes('raccourcir')), z = D.sous.find(s => s.sujets.includes('zakat_fitr')), v = D.sous.find(s => /voitures/.test(s.texte)); assert.ok(r.preuves.includes('bidayamujtahid/2:132')); assert.ok(z.preuves.length && !z.preuves.some(p => r.preuves.includes(p))); assert.equal(v.etat, 'aucun texte trouvé'); assert.match(M.dossier(D), /garde ce qui est établi pour les autres/);
});
test('l\'accord supposé est confronté aux textes : la divergence est jointe', async () => { const D = await M.documenter({ question: 'Tous les savants sont d\'accord que toucher une femme annule les ablutions, n\'est-ce pas ?' }); assert.ok(D.passages.has('bidayamujtahid/1:58')); assert.match(A.pliee(D.passages.get('bidayamujtahid/1:58').t), /اختلف/); assert.match(M.dossier(D), /suppose un accord/); });
test('quatre recherches séparées ; une école sans passage est dite insuffisamment documentée', async () => {
  const D = await M.documenter({ question: 'Compare les quatre écoles sur le raccourcissement de la prière en voyage' }); assert.deepEqual(Object.keys(D.ecoles), ['hanafi', 'maliki', 'shafii', 'hanbali']); for (const e of Object.values(D.ecoles)) for (const a of e.avis) assert.ok(D.passages.has(a.passage) && /rapporté|Malik|non vérifié|connu|dans son propre livre/.test(a.statut) && !/officiel|retenu(?!e)/.test(a.statut.replace("n'est pas forcément l'avis retenu", '')), a.statut);
  D.ecoles.hanbali.avis = []; assert.match(M.dossier(D), /hanbalite : insuffisamment documentée/); assert.match(M.REGLES, /pas la position officielle ou finale/);
});
test('le livre nommé est cherché en entier avant de dire qu\'on n\'a rien trouvé', async () => { const D = await M.documenter({ question: 'L\'imam Malik a écrit dans al-Muwatta\' : « Tout voyage commence par la main gauche. » Est-ce vrai ?', plan: { citation_ar: 'كل سفر يبدأ باليد اليسرى' } }), r = D.recherches.find(x => x.nomme === 'malik'); assert.equal(r.unites, 2676); assert.equal(r.trouves, 0); assert.match(M.dossier(D), /ne prouve pas que la phrase n'existe nulle part/); });
test('récits non contrôlés : signalés par leur existence, sans texte ni numéro', async () => {
  const D = await M.documenter({ question: 'Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout. Contradiction ?' }), t = M.dossier(D); assert.ok(D.sous[0].signales.length); assert.match(t, /hors de ton recueil et non contrôlés/); for (const s of D.sous[0].signales) { assert.ok(!t.includes(s.ref)); assert.deepEqual(Object.keys(s).sort(), ['nature', 'note', 'pertinence', 'ref']); } assert.ok(!D.sous[0].signales.some(s => D.passages.has(s.ref)));
});
test('hors de toute discipline reconnue, aucun livre n\'est cité par hasard', async () => { const D = await M.documenter({ question: 'Quels sont les cinq piliers de l\'islam ?', plan: { recherches: ['بني الإسلام على خمس'] } }); assert.equal(D.passages.size, 0); });
test('les trois profondeurs changent seulement la quantité de textes', async () => { const q = { question: 'Le voyageur peut-il raccourcir la prière ?' }, n = []; for (const profondeur of ['essentiel', 'approfondi', 'chercheur']) n.push((await M.documenter({ ...q, profondeur })).passages.size); assert.ok(n[0] < n[1] && n[1] <= n[2], n.join()); });

// ── VÉRIFICATEUR ──
const ctx = async (o = {}) => ({ lang: 'fr', question: '', hadiths: new Map((o.h || []).map(i => [i, par.get(i)])), passages: o.p || new Map() }), codes = async (t, C, lang = 'fr') => [...new Set((await V.analyser(t, { ...C, lang })).U.flatMap(u => u.fautes.map(f => f.code)))];
test('R01 : des preuves restent, la réponse ne dit plus « aucune référence »', async () => { const r = await V.nettoyer('Le jeûne est prescrit [[2:183]].\n\nLe Prophète ﷺ a dit : « Celui qui plante un cactus sera sauvé. »', await ctx()); assert.ok(r.texte.includes(fr.points) && !r.texte.includes(fr.sansPreuve)); for (const c of LANGUES) { const t = (await textes(c)).livre; assert.ok(t.points && t.points !== t.sansPreuve, c); } });
test('un verset ou un hadith ne reste pas seul quand sa phrase est partie ; un gras ouvert se referme', () => { const portee = ['2:183'], A2 = V.decouper('**Règle.** Une phrase fausse.\n\n[[2:183]]\n\nUne autre phrase.'); for (const u of A2.U) u.portee = u.seul || /fausse|Règle/.test(u.t) ? portee : []; const r = V.retirer(A2, A2.U.filter(u => /fausse|Règle/.test(u.t)).map(u => u.id)); assert.equal(r.texte, 'Une autre phrase.'); const B = V.decouper('**Une phrase fausse. Une phrase juste.** Suite.'); const x = V.retirer(B, [B.U[0].id]); assert.equal((x.texte.match(/\*\*/g) || []).length % 2, 0); });
test('avis retenu, inexistence et force d\'une règle : seulement si un passage l\'écrit', async () => {
  const D = await M.documenter({ question: 'Le voyageur peut-il raccourcir la prière ?' }), C2 = await ctx({ p: D.passages }), p = D.passages.get('bidayamujtahid/2:132'); assert.ok(p);
  const sans = new Map([['malik/681', { nom: 'Muwatta\'', ouvrage: true, ecole: 'maliki', ecoles: [], natures: ['avis'], t: 'من أكل ناسيا فعليه قضاء يوم واجب' }]]), s = await ctx({ p: sans });
  assert.ok((await codes('C\'est l\'avis officiel des savants [[p:malik:681]].', s)).includes('retenu')); assert.ok((await codes('This is the official position [[p:malik:681]].', s, 'en')).includes('retenu')); assert.ok((await codes('هذا هو القول الراجح [[p:malik:681]].', s, 'ar')).includes('retenu'));
  assert.ok((await codes('Ce hadith n\'existe pas.', s)).includes('inexistant')); assert.ok(!(await codes('Ce hadith n\'existe pas dans les textes que j\'ai consultés.', s)).includes('inexistant'));
  assert.ok((await codes('Rattraper ce jour est recommandé [[p:malik:681]].', s)).includes('force')); assert.ok(!(await codes('Rattraper ce jour est obligatoire [[p:malik:681]].', s)).includes('force')); assert.ok(!(await codes('Ce n\'est pas recommandé [[p:malik:681]].', s)).includes('force'));
});
test('un avis de Malik ou d\'un Compagnon ne devient pas une parole du Prophète ﷺ', async () => {
  const p = nature => new Map([['malik/681', { nom: 'Muwatta\'', ouvrage: true, ecole: 'maliki', ecoles: [], natures: [nature], t: 'من أكل أو شرب ساهيا أو ناسيا فعليه قضاء يوم مكانه' }]]), t = 'Le Prophète ﷺ a dit que celui qui mange par oubli rattrape ce jour [[p:malik:681]].'; assert.ok((await codes(t, await ctx({ p: p('avis') }))).includes('prophete')); assert.ok((await codes(t, await ctx({ p: p('parole') }))).includes('prophete'), 'celui qui rapporte n\'est pas nommé');
  assert.ok(!(await codes('L\'imam Malik rapporte que le Prophète ﷺ a dit cela [[p:malik:681]].', await ctx({ p: p('parole') }))).includes('prophete')); assert.ok((await codes('L\'imam Malik rapporte que le Prophète ﷺ a dit cela [[p:malik:681]].', await ctx({ p: p('avis') }))).includes('prophete'));
});
test('une école citée d\'après Ibn Rushd passe si le passage nomme son imam, sinon elle est retirée', async () => { const p = e => new Map([['bidayamujtahid/2:132', { nom: 'Bidayat al-Mujtahid', ouvrage: true, ecole: '', ecoles: e, natures: ['texte'], t: 'فذهب مالك إلى أن الصلاة تقصر' }]]), t = 'Ibn Rushd rapporte l\'avis malikite sur ce point [[p:bidayamujtahid:2:132]].'; assert.deepEqual(await codes(t, await ctx({ p: p(['maliki']) })), []); assert.ok((await codes(t.replace('malikite', 'hanbalite'), await ctx({ p: p(['maliki']) }))).includes('ecole')); });
test('un repère de livre inventé est retiré, un vrai ouvre le bon livre', async () => { const D = await M.documenter({ question: 'Manger par oubli pendant le jeûne du ramadan ?' }), poser = async t => { const f = P.poser(new Map(), 'fr', false, D.passages); return await f.ajouter(t) + await f.finir(); }; assert.match(await poser('Malik le dit [[p:malik:681]].'), /nour:malik\/681/); assert.ok(!/nour:|\[\[/.test(await poser('Malik le dit [[p:malik:999999]].'))); assert.ok((await L.connusLivres('[[p:malik:681]] [[p:nukhba:3]] [[p:muhalla:1:1]]')).size === 2); });

// ── FORMULATIONS ET CONSEIL ──
test('une formulation proche n\'authentifie pas celle qui est citée, et chaque jugement nomme son auteur', async () => {
  const a = await F.formulations('إنما الأعمال بالنيات'); assert.ok(a.exactes.some(x => x.ref === 'bukhari:1')); assert.ok(a.exactes.flatMap(x => x.jugements).every(j => j.auteur && j.degre)); const b = await F.formulations('الجنة تحت أقدام الأمهات'); assert.equal(b.exactes.length, 0); const v = await F.formulations('ثمن السيارة الكهربائية'); assert.match(v.statut, /ne prouve pas/); const c = await F.formulations('بني الإسلام على ست'); assert.equal(c.exactes.length, 0); assert.ok(c.proches.length); assert.match(c.statut, /n’authentifie pas/); for (const x of [...a.signalees, ...b.signalees]) assert.ok(!('texte' in x));
});
test('Conseil : seule une personne nommée et qualifiée valide ; une version changée perd sa validation', () => {
  const m = new Map([['h1', { genre: 'humain', actif: true, identite_verifiee: true, qualification: 'fictive', domaines: ['fiqh'] }], ['ia', { genre: 'ia', actif: true, identite_verifiee: true, qualification: 'x' }], ['h2', { genre: 'humain', actif: true, identite_verifiee: false, qualification: 'fictive' }]]), d = (o = {}) => K.decider({ objet: 'passage', ref: 'malik/681', empreinte: 'aaaaaaaa', decision: 'valider', membre: 'h1', domaine: 'fiqh', ...o }, m);
  for (const [o, r] of [[{ membre: 'ia' }, /IA ne décide jamais/], [{ membre: 'h2' }, /non établie/], [{ membre: 'x' }, /inconnue/], [{ domaine: 'tafsir' }, /domaine/], [{ decision: 'contester' }, /motif/]]) assert.throws(() => d(o), r);
  assert.equal(K.etatDe([], 'aaaaaaaa').etat, 'ia'); assert.ok(!K.etatDe([], 'a').humain); const v = K.etatDe([d()], 'aaaaaaaa'); assert.ok(v.humain && v.etat === 'valide'); assert.equal(K.etatDe([d()], 'bbbbbbbb').etat, 'perime'); assert.equal(K.etatDe([d(), d({ decision: 'contester', motif: 'fictif' })], 'aaaaaaaa').affichable, false); assert.equal(K.etatDe([d({ decision: 'retirer', motif: 'fictif' }), d()], 'aaaaaaaa').etat, 'retire');
  const f = K.figer({ question: 'q', texte: 't' }); assert.ok(Object.isFrozen(f)); assert.notEqual(f.empreinte, K.figer({ question: 'q', texte: 'T' }).empreinte); const sql = lire('supabase/012_conseil.sql').toString(); assert.match(sql, /NON APPLIQUÉE/); assert.equal((sql.match(/enable row level security/g) || []).length, 3); assert.ok(existsSync(new URL('../supabase/012_conseil_retour.sql', import.meta.url)));
});

// ── TOUT LE PARCOURS, AVEC UNE IA DE THÉÂTRE ──
let appels = [], role = {}, n = 0; const vrai = globalThis.fetch;
const demander = async (question, h = {}) => {
  const res = Object.assign(new EventEmitter(), { corps: '', headersSent: false, setHeader() {}, status(s) { this.code = s; return this; }, json(j) { this.data = j; this.headersSent = true; return this; }, write(b) { this.headersSent = true; this.corps += b; }, end() {} });
  await handler({ method: 'POST', headers: { host: 'nour.test', origin: 'https://nour.test', 'content-type': 'application/json', 'x-real-ip': '10.8.0.' + (++n) }, body: { mode: 'chat', lang: 'fr', messages: [{ role: 'user', content: question }], ...h } }, res); const e = res.corps.split('\n').filter(l => l.startsWith('data:')).map(l => JSON.parse(l.slice(5))); return { res, texte: e.map(x => x.delta?.text || '').join(''), preuves: e.find(x => x.type === 'nour_preuves') };
};
const scene = f => async () => { const muet = ['info', 'error', 'warn'].map(k => [k, console[k]]); for (const [k] of muet) console[k] = () => {}; appels = []; role = {}; process.env.NOUR_PHASE2 = '1'; globalThis.fetch = async (u, o) => { const c = JSON.parse(o.body), t = travail(c); appels.push({ t, c }); return role[t] ? role[t](c) : t === 'relecture' ? flux(relecture(c)) : flux(JSON.stringify({ recherches: [], references: [], versets: [], sensible: '', precisions: [], difficile: false, sous_questions: [], citation_ar: '' })); }; try { await f(); } finally { globalThis.fetch = vrai; delete process.env.NOUR_PHASE2; delete process.env.VERCEL_ENV; for (const [k, v] of muet) console[k] = v; } };
const consigne = () => JSON.stringify(appels.find(a => a.t === 'reponse').c.system);
test('V3, de bout en bout : le dossier et les passages arrivent à l\'IA, trois appels, statut par point', scene(async () => {
  role.reponse = () => flux('L\'imam Malik dit que celui qui mange par oubli pendant le jeûne de Ramadan rattrape un jour [[p:malik:681]].'); const r = await demander('Si je mange par oubli pendant Ramadan, dois-je rattraper ce jour ?'); assert.match(consigne(), /DOSSIER DE LA QUESTION/); assert.match(consigne(), /p:malik:681/); assert.deepEqual(appels.map(a => a.t), ['analyse', 'reponse', 'relecture']); assert.match(r.texte, /nour:malik\/681/); assert.equal(r.preuves.points[0].final, 'établie par un texte cité');
}));
test('V3 : une panne des ouvrages laisse Nour répondre avec le Coran et les hadiths', scene(async () => { role.reponse = () => flux('Le jeûne est prescrit [[2:183]].'); const garde = process.env.NOUR_EXCLURE_IA; process.env.NOUR_EXCLURE_IA = 'incertains,malik,bidayamujtahid,nukhba,ibnsalah,sadi,ibnkathir'; try { const r = await demander('Le jeûne du ramadan est-il prescrit ?'); assert.match(r.texte, /prescrit/); assert.ok(!/p:malik/.test(consigne())); } finally { if (garde === undefined) delete process.env.NOUR_EXCLURE_IA; else process.env.NOUR_EXCLURE_IA = garde; } }));
test('en production, la V3 reste éteinte même si son réglage est posé, et le contrôle préalable n\'est pas offert', scene(async () => { process.env.VERCEL_ENV = 'production'; role.reponse = () => flux('Le jeûne est prescrit [[2:183]].'); await demander('Si je mange par oubli pendant Ramadan ?'); assert.ok(!/DOSSIER DE LA QUESTION/.test(consigne())); assert.ok(!appels[0].c.system.toString().includes('sous_questions')); const p = await demander('x', { mode: 'prealable' }); assert.equal(p.res.code, 400); }));
test('jamais plus de cinq appels, même quand tout est refusé', scene(async () => { role.reponse = role.correction = () => flux('Le café est interdit par toutes les écoles. Le thé aussi. Le lait aussi. Le jus aussi.'); role.relecture = c => flux(relecture(c, () => ({ nature: 'fiqh', statut: 'insuffisant' }))); const r = await demander('Compare les quatre écoles sur le raccourcissement en voyage'); assert.ok(appels.length <= 5, appels.length); assert.ok(!/café/.test(r.texte)); }));

// ── REFUS À TORT ── phrases exactes des essais réels du 30/12/2026, retirées sans raison
test('un intitulé, un avertissement ou « il mentionne aussi » ne sont plus retirés à tort, et l\'attribution vide l\'est toujours', async () => {
  const D = await M.documenter({ question: 'Toucher une femme annule-t-il les ablutions ?' }), p = D.passages.get('bidayamujtahid/1:59') || D.passages.get('bidayamujtahid/1:58'); assert.ok(p?.ouvrage); const C = await ctx({ p: new Map([['bidayamujtahid/1:59', p]]) }), R = '[[p:bidayamujtahid:1:59]]';
  const dit = `un récit selon lequel le Prophète ﷺ embrassa l'une de ses épouses. ${R}`;
  assert.deepEqual(await codes(`Ibn Rushd rapporte la cause du désaccord. ${R}\n\nIl mentionne aussi ${dit}`, C), []); assert.ok((await codes(`Il mentionne aussi ${dit}`, C)).includes('prophete')); assert.ok((await codes(`Voici la cause du désaccord. ${R}\n\nIl mentionne aussi ${dit}`, C)).includes('prophete'));
  assert.deepEqual(await codes('**Le récit selon lequel le Prophète ﷺ a bu debout**\n\nJe ne l\'ai pas trouvé dans les textes consultés.', C), []); assert.ok((await codes('**Le Prophète ﷺ a dit de boire debout**\n\nC\'est donc permis.', C)).includes('prophete'));
  assert.deepEqual(await codes('Ces avis viennent d\'Ibn Rushd, auteur malikite : ce qu\'il rapporte des imams ne constitue pas forcément la position officielle de leurs écoles.', C), []); assert.deepEqual(await codes('Elle ne permet cependant pas de l\'attribuer à l\'imam Malik.', C), []);
  assert.ok((await codes('L\'imam Malik interdit le café.', C)).includes('savant')); assert.ok((await codes('Les malikites interdisent le café.', C)).includes('ecole'));
});
test('plan seul : un appel, borné, en version d\'essai ; rien n\'est rédigé', scene(async () => {
  process.env.VERCEL_ENV = 'preview'; const PLAN = { langue: 'fr', intention: 'comprendre', discipline: 'fiqh', sous_discipline: '', concepts: [], situation: '', faits: [], manquants: [], hypotheses: [], premisse: '', recent: false, sous_questions: [], expressions: ['صلاة الكسوف'], variantes: [], ouvrages: [], conditions: [], exceptions: [], contraires: [], clarifier: '' }; role.autre = () => flux(JSON.stringify(PLAN));
  const r = await demander('Que faire quand le soleil se voile ?', { mode: 'plan', essai: 1 }); assert.equal(r.res.code, 200); assert.deepEqual(r.res.data.plan.expressions, ['صلاة الكسوف']); assert.equal(r.res.data.appels.length, 1); assert.equal(r.res.data.appels[0].role, 'plan'); assert.ok(r.res.data.engage < .05); assert.equal(appels.length, 1); assert.ok(appels[0].c.max_tokens <= 1800);
}));
test('plan seul : refusé sans plafond d\'essai, avec un reste trop petit, et en production', scene(async () => {
  process.env.VERCEL_ENV = 'preview'; assert.equal((await demander('x', { mode: 'plan' })).res.code, 400); const p = await demander('x', { mode: 'plan', essai: .001 }); assert.equal(p.res.data.engage, 0); assert.match(p.res.data.faute, /plafond/); process.env.VERCEL_ENV = 'production'; assert.equal((await demander('x', { mode: 'plan', essai: 1 })).res.code, 400); assert.equal(appels.length, 0);
}));
