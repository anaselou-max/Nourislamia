// Le dictionnaire des concepts et le graphe d'essai : ils aident à chercher et à comparer, ils n'affirment rien. Aucun appel réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const K = await import('../api/_concepts.js'), M = await import('../api/_moteur.js'), { comprendre } = await import('../api/_question.js'), J = JSON.parse(readFileSync('assets/corpus/concepts.json', 'utf8')), noms = q => K.reconnaitre(q).themes.map(t => t.id), lire = f => JSON.parse(readFileSync('docs/qualite/v3/2d/' + f)).questions;
test('chaque concept a son terme, sa racine, sa discipline ; ce qui n\'est pas retrouvé dans les livres le dit ; le statut reste « à relire »', () => {
  assert.match(J.statut, /à relire/); assert.match(J.version, /^\d{4}-\d\d-\d\d\.\d+$/); for (const c of J.concepts) { assert.ok(c.terme && c.discipline && c.formes.every(f => Array.isArray(f.preuves)), c.id); for (const d of c.distincts) assert.ok(d.pourquoi && J.concepts.some(x => x.id === d.id), c.id); } assert.ok(J.concepts.length >= 150);
});
test('la même question en six langues mène au même sujet', () => { for (const [theme, attendu] of [['eclipse', 'eclipse'], ['pluie', 'pluie'], ['linceul', 'linceul'], ['serment', 'serment_vain'], ['veuve', 'veuve'], ['chasse', 'chasse'], ['fruits', 'fruits_verts'], ['ajout', 'mots_ajoutes'], ['memoire', 'memoire']]) for (const x of lire('recherche-langues.json').filter(x => x.theme === theme)) assert.ok(noms(x.q).includes(attendu), `${x.id} : ${noms(x.q)}`); });
test('deux notions proches ne sont pas confondues', () => {
  assert.ok(noms('Un hadith faible, puis-je le partager ?').includes('faible_partager')); assert.ok(!noms('Un hadith faible, puis-je le partager ?').includes('forge_partager')); assert.ok(!noms('Que se passe-t-il quand une femme demande le khul ?').includes('trois_divorces')); assert.deepEqual(noms('Le chat dort sur le canapé'), []); assert.deepEqual(noms('Je suis jeune et je mange beaucoup'), []);
});
test('hors sujet : aucun sujet reconnu', () => { for (const f of ['recherche-langues.json', 'recherche-neuves.json']) for (const x of lire(f).filter(x => !x.pages.length && x.id !== 'nh03')) assert.deepEqual(noms(x.q), [], x.q); });
test('un sujet précis remplace le sujet général, sans perdre le reste de la question', () => {
  const de = q => K.enrichir(comprendre(q), q).sous.map(s => s.sujets[0]); assert.deepEqual(de('Mon chat a bu dans le seau que je réserve à mes ablutions.'), ['chat_eau']); assert.ok(de('Je pars à 200 km ce vendredi : est-ce que je raccourcis mes prières, et suis-je obligé d\'aller à la jumu\'a ?').some(i => /vendredi/.test(i))); assert.deepEqual(K.enrichir(comprendre('Bonjour'), 'Bonjour').sous, comprendre('Bonjour').sous);
});
test('le dictionnaire trouve la page là où les mots seuls échouaient ; éteint, rien ne change', async () => {
  const q = 'Un agriculteur peut-il vendre ses dattes alors qu\'elles sont encore vertes sur l\'arbre ?', avec = await M.documenter({ question: q }), sans = await M.documenter({ question: q, concepts: false }); assert.ok([...avec.passages.keys()].some(k => /^bidayamujtahid\/11:(48|49|5[0-4])$|^malik\/130[2-4]$/.test(k))); assert.equal(sans.passages.size, 0);
});
test('le graphe : chaque relation retrouve ses mots dans son passage, et R10 garde le bon degré au bon récit', async () => {
  const G = await import('../outils/graphe/graphe.mjs'), r = await G.verifierGraphe(); assert.deepEqual(r.filter(x => x.defaut), []); assert.ok(r.every(x => x.statut));
  assert.ok(G.controler('Le récit de la prosternation a été jugé faible par les savants du Hedjaz.').bloquer); assert.ok(!G.controler('Le hadith du baiser a été jugé faible par les savants du Hedjaz.').bloquer); assert.ok(G.controler('Ce récit a été jugé faible par les savants du Hedjaz.', 'recit:prosternation').bloquer);
});
test('deux questions en une : la seconde n\'efface pas la première', async () => {
  const D = await M.documenter({ question: 'Le sacrifice de l\'Aïd est-il obligatoire et que se passe-t-il si on oublie de dire bismillah ?' }), P = [...D.passages.keys()]; assert.ok(P.includes('bidayamujtahid/7:91'), 'obligation'); assert.ok(P.includes('bidayamujtahid/7:123'), 'bismillah');
});
test('R02 : le voyageur de six jours garde la page sur la durée du séjour, avec et sans le plan de l\'IA ; R04 trouve la page des écoles', async () => {
  const { questions } = JSON.parse(readFileSync('docs/qualite/v3/2d/essai-2d.json')), de = id => questions.find(q => q.id === id);
  for (const plan of [{}, de('R02').plan]) { const D = await M.documenter({ question: de('R02').question, plan }); for (const k of ['2:116', '2:137', '5:25']) assert.ok(D.passages.has('bidayamujtahid/' + k), k); }
  assert.ok((await M.documenter({ question: de('R04').question, plan: de('R04').plan })).passages.has('bidayamujtahid/5:37'));
});
test('R12 : la question garde ses deux sujets, boire debout et la méthode face à deux hadiths opposés', async () => {
  const { questions } = JSON.parse(readFileSync('docs/qualite/v3/2d/essai-2d.json')), q = questions.find(q => q.id === 'R12');
  for (const plan of [{}, q.plan]) { const P = [...(await M.documenter({ question: q.question, plan })).passages.keys()]; assert.ok(P.includes('malik/1686'), 'Compagnons'); assert.ok(P.some(k => k === 'nukhba/6' || /^ibnsalah\/33[34]$/.test(k)), 'méthode : ' + P); }
});
test('phase 3A : les formes d’un mot sont reconnues sans deviner', async () => {
  const K = await import('../api/_concepts.js'), a = (q, id) => K.reconnaitre(q).concepts.includes(id);
  // malais et indonésien : préfixes et suffixes réguliers ; darija écrite en arabe : je, tu, il, nous
  for (const [q, id] of [['Bolehkah makan daging anjingnya?', 'chien'], ['kebunnya dijual', 'vendre'], ['واش كنصلي', 'priere'], ['ماتتلي جدتي', 'mort'], ['هل أبيع السلعة', 'vendre'], ['هل نبيع السلعة', 'vendre']]) assert.ok(a(q, id), q + ' ' + id);
  // un mot déjà compris n'est jamais « corrigé » ; « salée » n'est pas « sale »
  assert.ok(!K.reconnaitre('Quel vaccin pour voyager au Brésil ?').corrige); assert.ok(K.reconnaitre("Puis-je me purifier avec de l'eau salée ?").themes.some(t => t.id === 'eau_mer'));
  // une seule faute dans un mot long, et seulement si rien d'autre n'a été compris
  assert.ok(K.reconnaitre('comment faire le tayamum corectement').themes.length); assert.ok(K.reconnaitre('je veux faire mes ablutionss').concepts.includes('ablution')); assert.ok(K.reconnaitre('la prosternaton de lecture').concepts.includes('recitationsujud') || K.reconnaitre('priere mortuarie').concepts.length);
  for (const q of ['Le salaire du garde forestier au Canada', 'Un bon film ce soir ?', 'My printer is broken again', 'Quel vaccin faut-il pour voyager au Brésil ?', 'Resep nasi goreng', 'موسم کیسا ہے', 'فين كاين المطعم']) assert.deepEqual(K.reconnaitre(q).themes.map(t => t.id).filter(t => !['salaire', 'defaut'].includes(t)), [], q);
});
test('phase 3A : chaque sujet vient d’un chapitre réel, et ses recherches le retrouvent', async () => {
  const K = await import('../api/_concepts.js'), { themes, concepts } = K.dictionnaire(); assert.deepEqual(themes.filter(t => !(t.trouve > 0)).map(t => t.id), []);
  for (const x of themes.flatMap(t => t.chemins.flat(2))) assert.ok(concepts.some(c => c.id === x), x);
});
test('phase 3A : une question arabe sans sujet connu est cherchée, mais ne garde qu’une ressemblance très forte', async () => {
  const M = await import('../api/_moteur.js'), d = async q => [...(await M.documenter({ question: q, plan: { recherches: [q] } })).passages.keys()];
  assert.ok((await d('ما حكم ضمان الصناع لما تلف في أيديهم')).length); for (const q of ['ما هي أفضل طريقة لتعلم البرمجة', 'متى تبدأ مباراة المنتخب الليلة', 'كيف أصلح غسالة الملابس في البيت', 'ما هي عاصمة أستراليا']) assert.deepEqual(await d(q), [], q);
});
