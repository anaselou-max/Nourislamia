// Phase 4D.3 : ce que le contrôle gratuit d'avant essai dit des livres ouverts en privé, et les fichiers que le serveur emporte.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const avec = async (env, f) => { const avant = { ...process.env }; Object.assign(process.env, env); try { return await f(); } finally { for (const k of Object.keys(env)) avant[k] === undefined ? delete process.env[k] : process.env[k] = avant[k]; } };
const { prealable } = await import('../api/_prealable.js');
test("4D.3 : le contrôle d'avant essai nomme les livres ouverts en privé et le contrôle allumé", async () => {
  const b = await avec({ NOUR_LIVRES: 'zadmaad,ilam' }, prealable); assert.deepEqual(b.version.livres_en_prive, ['zadmaad', 'ilam']); assert.equal(b.version.quatre_niveaux, true);
  const l = b.composants.filter(c => c.nom.startsWith('livre ouvert en privé')); assert.equal(l.length, 2); assert.ok(l.every(c => c.etat === 'présent' && c.controles > 1000));
  const p = await avec({ NOUR_LIVRES: 'zadmaad,ilam', VERCEL_ENV: 'production' }, prealable); assert.deepEqual(p.version.livres_en_prive, []); assert.equal(p.version.quatre_niveaux, false);
});
test('4D.3 : le serveur emporte les livres de l’essai', () => { const f = JSON.parse(readFileSync('vercel.json')).functions['api/chat.js'].includeFiles; for (const id of ['zadmaad', 'ilam']) assert.match(f, new RegExp(`[{,]${id}[,}]`)); });
const P = await import('../api/_applicabilite.js'), M = await import('../api/_moteur.js'), lire = f => JSON.parse(readFileSync(f));
test("4D.3 : un passage d'un autre acte est signalé, un passage du même acte ne l'est pas", () => {
  const S = P.sujetDe({ discipline: 'fiqh', concepts: [{ arabe: 'الشك في الوضوء', role: 'principal' }] });
  const j = P.qualifier(S, { texte: 'فيمن شك في صلاته فلم يدر كم صلى يبني على اليقين ويسجد سجدتي السهو في الصلاة' }); assert.deepEqual(j.doutes.map(d => d.quoi), ['acte']); assert.match(P.avertir(j), /la prière/);
  assert.deepEqual(P.qualifier(S, { texte: 'من تيقن الوضوء وشك في الحدث صلى وصلاته صحيحة والصلاة لا تبطل' }).doutes, []);
  assert.deepEqual(P.sujetDe({ discipline: 'fiqh', concepts: [{ arabe: 'الجمع والترجيح', role: 'principal' }] }).actes.size, 0);      // question de méthode : aucun acte imposé
});
test("4D.3 : la lecture d'applicabilité ne compte que si elle recopie le passage, et n'écarte jamais sans dire la différence", () => {
  const T = new Map([['mabsut/1:1', { t: 'وإذا نَوَى المسافرُ الإقامةَ خمسة عشر يوما أتم الصلاة' }]]), f = x => P.controlerLecture('```json\n' + JSON.stringify([{ passage: 'mabsut/1:1', ...x }]) + '\n```', T);
  assert.equal(f({ role: 'passage trompeur', differences: ['situation'], mots: 'نوى المسافر الإقامة' }).lus.get('mabsut/1:1').role, 'passage trompeur');
  assert.equal(f({ role: 'passage trompeur', differences: [], mots: 'نوى المسافر الإقامة' }).lus.get('mabsut/1:1').role, 'rapprochement incertain');
  assert.equal(f({ role: 'passage trompeur', differences: ['situation'], mots: 'رجع إلى بلده' }).rejetes[0].cause, 'mots absents du passage');
  assert.equal(f({ role: 'inventé', mots: 'نوى المسافر الإقامة' }).rejetes[0].cause, 'rôle inconnu'); assert.equal(P.controlerLecture('désolé', T).lus.size, 0);
});
test("4D.3 : l'étiquette d'applicabilité est éteinte par défaut et en production, et n'enlève aucun passage", async () => {
  const x = lire('docs/qualite/v11/questions-paires.json').questions.find(q => q.id === 'Q01'), faire = () => M.documenter({ question: x.q, plan: structuredClone(x.plan), planifie: true });
  const a = await faire(), b = await avec({ NOUR_APPLICABLE: '1' }, faire); assert.deepEqual([...b.passages.keys()], [...a.passages.keys()]); assert.ok([...a.passages.values()].every(p => !p.doutes)); assert.ok(b.passages.get('bidayamujtahid/2:189').doutes.includes('acte')); assert.match(b.passages.get('bidayamujtahid/2:189').etiquette, /à vérifier/);
  const V = await import('../api/_version.js'); await avec({ NOUR_APPLICABLE: '1', VERCEL_ENV: 'production' }, async () => assert.equal(V.applicable(), false));
});
const Vf = await import('../api/_verifier.js'), Do = await import('../api/_doutes.js');
// Q15 B, essai du 30/12/2026 : la seconde lecture avait dit que sept questions au lecteur « dépendaient » d'une phrase refusée ailleurs. Toutes étaient parties avec elle.
const Q15B = `Vous voulez vendre un article. Ce montage est interdit chez tous.\n\n**Ce qu'un savant doit savoir**\n\n- Votre rôle : vendeur en votre propre nom, ou mandataire du fournisseur.\n- La livraison : le délai prévu.\n- Ce contrat est nul.\n`;
const retirerQ15 = async () => { const A = await Vf.analyser(Q15B, { lang: 'fr', passages: new Map(), hadiths: new Map() }); A.lang = 'fr'; const id = m => A.U.find(u => u.t.includes(m)).id; for (const u of A.U) { u.statut = 'sans_objet'; u.portee ||= []; u.fautes = []; } A.U.find(u => u.t.includes('nul')).statut = 'direct'; A.U.find(u => u.t.includes('nul')).portee = ['p:umm:1:1'];
  const r0 = Vf.retirer(A, []), { relier } = await import('../api/_integrite.js'); relier(A, ['Votre rôle', 'La livraison', 'nul'].map(m => ({ n: id(m), depend: [id('interdit')] }))); return Vf.retirer(A, [id('interdit')]).texte; };
test("4D.3 : une question au lecteur ne part pas avec une phrase refusée d'une autre partie ; une règle qui en dépend part toujours", async () => {
  const t = await retirerQ15(); assert.match(t, /Votre rôle/); assert.match(t, /La livraison/); assert.doesNotMatch(t, /interdit/); assert.doesNotMatch(t, /nul/);
  await avec({ NOUR_CONTROLE: '4d2' }, async () => assert.doesNotMatch(await retirerQ15(), /Votre rôle/));
});
test('4D.3 : refuser de généraliser n’est pas donner une règle', () => {
  const oui = ["D'après les textes consultés, on ne peut pas conclure que ce montage est forcément interdit : tout dépend de la manière dont le contrat est construit.", 'Les textes consultés ne permettent pas de dire que toute vente de ce type est toujours interdite, ni que la vôtre est permise.', 'From the texts consulted, one cannot conclude that this sale is always forbidden: it depends on the contract.'];
  const non = ['On ne peut pas conclure que le riba est interdit.', 'Ce montage n’est pas forcément interdit.', 'On ne peut pas dire que ce soit toujours interdit, donc c’est permis : tout dépend de toi.', 'Une partie de verset peut néanmoins porter une règle, lorsque son sens est clair.', 'Selon Malik, on ne peut pas conclure que ce soit toujours interdit : tout dépend du contrat.'];
  for (const t of oui) assert.equal(Do.sansGeneraliser(t), true, t); for (const t of non) assert.equal(Do.sansGeneraliser(t), false, t);
});
test('4D.3 : la consigne demande une phrase entière, en version d’essai seulement', async () => {
  const { consignes } = await import('../api/_consignes.js'), dit = env => avec(env, () => consignes('chat', 'fr')); assert.match(await dit({}), /s'écrit seule, comme une phrase entière/);
  for (const env of [{ VERCEL_ENV: 'production' }, { NOUR_CONTROLE: '4d2' }]) assert.doesNotMatch(await dit(env), /s'écrit seule/);
});
