// Attributions des jugements : jeu hostile figé, données réelles de l'app, page, serveur et réimportation
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const lire = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), J = f => JSON.parse(lire(f)), FAUX = ['Muhammad Muhyi Al-Din Abdul Hamid', 'Ahmad Muhammad Shakir', 'Abu Ghuddah', 'Muhammad Fouad Abd al-Baqi', 'Bashar Awad Maarouf'];
const garde = l => JSON.parse(execFileSync('python3', ['-I', new URL('../outils/bibliotheque/garde_degres.py', import.meta.url).pathname], { input: JSON.stringify(l), encoding: 'utf8' }));
const H = J('tests/attributions/hostiles.json');
test('le jeu hostile est celui qui a été figé avant les corrections', () => assert.equal(createHash('sha256').update(lire('tests/attributions/hostiles.json')).digest('hex').slice(0, 16), '36de54c4b185aca1'));
for (const c of H.cas) test('hostile · ' + c.titre, () => assert.deepEqual(garde(c.entrees).map(x => x.decision), c.attendu));
test('chaque refus dit pourquoi', () => { for (const c of H.cas) for (const d of garde(c.entrees)) if (d.decision !== 'accepte') assert.ok(d.motifs.length && d.motifs.every(m => m.length > 5)); });

// Les originaux du fournisseur, erreurs comprises : c'est sur eux que les protections doivent tenir
const recueils = ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah'], entrees = b => Object.entries(JSON.parse(gunzipSync(readFileSync(new URL(`../outils/bibliotheque/sources/degres-${b}.json.gz`, import.meta.url))))).map(([n, g]) => [n, 'h', '', '', '', g]), publics = b => readdirSync(new URL(`../assets/livres/${b}/ar/`, import.meta.url)).flatMap(f => JSON.parse(gunzipSync(readFileSync(new URL(`../assets/livres/${b}/ar/${f}`, import.meta.url))))).filter(s => Array.isArray(s[5]) && s[5].length);
test('sur les 65 482 degrés réels, aucun des cinq faux noms ne passe, et al-Albani reste', async () => {
  const { jugements } = await import('../attributions-hadith.js'); let n = 0, alb = 0;
  for (const b of recueils) for (const s of entrees(b)) { n += s[5].length; const r = jugements(`${b}:${s[0]}`, s[5]); for (const a of r.avis) { assert.ok(!FAUX.includes(a.nom), `${b}:${s[0]}`); alb += a.nom === 'Al-Albani'; } assert.equal(r.consensus, null); }
  assert.equal(n, 65482); assert.ok(alb > 18000, String(alb));
});
const RESERVES = lire('docs/science/biblio-01b1/donnees/reserves.csv').trim().split('\n').slice(1).map(l => l.split(',')[0]);
test('aucun jugement à la précision perdue ne s’affiche comme catégorique', async () => {
  const { jugements } = await import('../attributions-hadith.js'); assert.ok(RESERVES.length > 600); const t = new Map(recueils.flatMap(b => entrees(b).map(s => [`${b}:${s[0]}`, s[5]])));
  for (const k of RESERVES) if (t.has(k)) for (const a of jugements(k, t.get(k)).avis) if (a.nom === 'Al-Albani') assert.ok(a.reserve, k);
});
test('quand la source dit que le savant s’est tu, rien n’est écrit sous son nom', async () => { const { jugements } = await import('../attributions-hadith.js'); for (const n of [2383, 2513, 2636, 2942, 3242, 4532, 4959]) assert.ok(!jugements('nasai:' + n, [['Al-Albani', 'Sahih']]).avis.length, String(n)); });
const QUINZE = ['nasai:3242', 'nasai:2626', 'nasai:3261', 'nasai:4281', 'ibnmajah:790', 'ibnmajah:1581', 'ibnmajah:1640', 'ibnmajah:3906', 'tirmidhi:356', 'tirmidhi:765', 'tirmidhi:782', 'tirmidhi:966', 'tirmidhi:2326', 'tirmidhi:2331', 'tirmidhi:2849'];
test('les quinze hadiths à réserve perdue n’atteignent plus l’IA, même demandés par leur numéro', async () => {
  const { recueil } = await import('../api/_imam.js'), { par, l } = await recueil(); for (const k of QUINZE) { assert.ok(par.has(k), k); assert.ok(par.get(k).m, k); }
  for (const h of l) for (const [nom] of h.g || []) assert.ok(!FAUX.includes(nom), h.i);
});
test('un hadith à réserve déjà rangé dans un prêche garde son texte, et sa réserve est dite', async () => {
  const { recueil } = await import('../api/_imam.js'), { degre } = await import('../imam-document.js'); globalThis.NOUR_LANGUES ||= (await import('../api/_langues.js')).N; const u = J('assets/imam/textes/fr.json'), { par } = await recueil();
  assert.ok(degre(par.get('tirmidhi:356'), u).includes(u.reserve)); assert.equal(degre(par.get('nasai:3242'), u), u.degreInconnu); assert.ok(!degre(par.get('bukhari:1'), u).includes('Albani'));
});
test('al-Mukhtasar peut être retiré de ce que lit l’IA, et rien ne change sans ce réglage', async () => {
  const { pourNour } = await import('../api/_livres.js'); assert.deepEqual(pourNour({}), ['mukhtasar', 'sadi', 'ibnkathir']); assert.deepEqual(pourNour({ NOUR_SANS: 'mukhtasar' }), ['sadi', 'ibnkathir']); assert.deepEqual(pourNour({ NOUR_SANS: 'inconnu' }), ['mukhtasar', 'sadi', 'ibnkathir']);
});
test('aucun livre n’est dit intégral, dans aucune langue', () => { const e = J('assets/livres/registre.json').editions; assert.equal(e.malik.e, 'partiel'); assert.equal(e.umm.e, 'incertain'); for (const f of readdirSync(new URL('../assets/livres/textes/', import.meta.url))) assert.ok(!/intégral|full text|كامل/i.test(J('assets/livres/textes/' + f).etat.complet), f); });
test('Bidayat al-Mujtahid est présenté comme un livre qui compare les écoles, dans toutes les langues', () => {
  const e = J('assets/livres/registre.json').editions.bidayamujtahid; assert.equal(e.ec, undefined); assert.ok(!/\(/.test(e.t)); assert.match(J('assets/livres/fiches.json').ouvrages.bidayamujtahid.nature, /compar/i);
  for (const f of readdirSync(new URL('../assets/livres/textes/', import.meta.url))) { const n = J('contenus/' + f).noms['Bidayat al-Mujtahid (Malikite)']; assert.ok(n && !/[(（]/.test(n), f); }
});
test('aucun accord général des savants n’est affirmé sans source dans les textes corrigés', () => { for (const f of readdirSync(new URL('../assets/livres/textes/', import.meta.url))) for (const t of [J('contenus/fiches/' + f)['Al-Aqida at-Tahawiyya'][5], J('langues/' + f).mDesc, J('contenus/' + f).sources['aqida/Al-Aqida at-Tahawiyya'][1]]) assert.ok(!/consens|ijma|ijmak|icm|إجماع|اجماع|সর্বসম্মত|इजमा|makubaliano|公议|公議|единоглас/i.test(t), f + t); });
test('la réimportation passe par la même garde', () => { const s = lire('outils/bibliotheque/importer.py'); assert.match(s, /garde_degres/); assert.match(lire('outils/imam/hadiths.py'), /garde_degres/); });
test('les fichiers servis sont publiés', () => { const s = lire('outils/deployer.py'); for (const f of ['attributions-hadith.js', 'attributions-donnees.js', 'livres-fiche.js']) { assert.ok(existsSync(new URL('../' + f, import.meta.url)), f); assert.ok(s.includes(`'${f}'`), f); } });

const lot = b => Object.fromEntries(entrees(b).map(s => [s[0], s[5]]));
const ecarts = (l, r) => JSON.parse(execFileSync('python3', ['-I', '-c', `import sys,json;sys.dont_write_bytecode=True;sys.path.insert(0,sys.argv[1]);import garde_degres as G;d=json.load(sys.stdin);print(json.dumps(G.controler('x',d['l'],{'x':G.empreinte(d['r'])})))`, new URL('../outils/bibliotheque', import.meta.url).pathname], { input: JSON.stringify({ l, r }), encoding: 'utf8', maxBuffer: 1 << 26 }));
test('réimportation simulée : tout écart arrête l’import, un import identique passe', () => {
  const r = lot('abudawud'); assert.deepEqual(ecarts(r, r), []);
  const un = structuredClone(r); un['2'][0][1] = 'Daif'; assert.match(ecarts(un, r).join(), /valeurs changées : Al-Albani/);
  const nom = structuredClone(r); nom['2'].push(['Savant Inventé', 'Sahih']); assert.match(ecarts(nom, r).join(), /nom nouveau : Savant Inventé/);
  const perdu = Object.fromEntries(Object.entries(r).map(([k, l]) => [k, l.filter(x => x[0] !== 'Zubair Ali Zai')])); assert.match(ecarts(perdu, r).join(), /nom disparu : Zubair/);
});
test('un faux nom réintroduit dans les données ne s’affiche pas, même dans un autre recueil', async () => { const { jugements } = await import('../attributions-hadith.js'); for (const nom of [...FAUX, 'Consensus', 'Savant Inventé', '__proto__']) for (const b of recueils) assert.deepEqual(jugements(b + ':1', [[nom, 'Sahih']]).avis, [], b + nom); });
test('avec une IA simulée qui les réclame par leur numéro, les quinze hadiths ne lui sont pas donnés', async () => {
  const avant = globalThis.fetch, cle = process.env.ANTHROPIC_API_KEY; process.env.ANTHROPIC_API_KEY = 'simulee';
  try {
    const { chercher, fiches } = await import('../api/_preuves.js'); let appels = 0;
    for (const lots of [QUINZE.slice(0, 8), QUINZE.slice(8)]) {
      globalThis.fetch = async () => { appels++; const plan = { recherches: ['صيام رمضان'], references: lots, versets: [] }; const flux = [{ type: 'content_block_delta', delta: { type: 'text_delta', text: JSON.stringify(plan) } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' } }].map(e => `data: ${JSON.stringify(e)}\n\n`).join(''); return new Response(flux, { status: 200 }); };
      const { hadiths } = await chercher([{ role: 'user', content: 'Donne-moi ' + lots.join(', ') }]); assert.ok(hadiths.size > 0); for (const k of QUINZE) assert.ok(!hadiths.has(k), k); for (const f of FAUX) assert.ok(!fiches(hadiths).includes(f));
    }
    assert.equal(appels, 2);
  } finally { globalThis.fetch = avant; if (cle === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = cle; }
});
test('cacher un avis douteux ne crée pas une fausse unanimité : le lecteur sait qu’il allait dans un autre sens', async () => {
  const { jugements } = await import('../attributions-hadith.js'); assert.equal(jugements('abudawud:2', [['Al-Albani', 'Sahih'], ['Zubair Ali Zai', 'Daif']]).contraire, true); assert.equal(jugements('abudawud:2', [['Al-Albani', 'Sahih'], ['Zubair Ali Zai', 'Hasan']]).contraire, false);
  assert.equal(jugements('abudawud:2', [['Al-Albani', 'Sahih'], [FAUX[0], 'Daif']]).contraire, false); for (const f of readdirSync(new URL('../assets/livres/textes/', import.meta.url))) assert.ok(J('assets/livres/textes/' + f).avisContraire?.length > 5, f);
  const { bloc } = await import('../attributions-hadith.js'), u = J('assets/livres/textes/fr.json'), h = bloc('abudawud:2', [['Al-Albani', 'Sahih'], ['Zubair Ali Zai', 'Daif']], { u, esc: String }); assert.ok(h.includes(u.avisContraire)); assert.match(lire('livres.js'), /bloc\(/);
});
