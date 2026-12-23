// node --test   (aucun appel réel : les tafsirs, l'IA et la base sont simulés)
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFile } from 'node:fs/promises';
process.env.ANTHROPIC_API_KEY = 'cle-secrete';
const { default: handler, demande, citation } = await import('../api/savants.js');
const { decouper, choisir, reunir, sourate, SOURCES } = await import('../api/_tafsirs.js');
const { N, LANGUES } = await import('../api/_langues.js');
console.error = () => {};

let appels, enc, com, ia, table, n = 0;
const J = (o, status = 200) => new Response(JSON.stringify(o), { status });
const flux = (evenements, coupe) => new Response(evenements.map(e => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('').slice(0, coupe), { status: 200 });
const bloc = (i, texte, ...c) => [{ type: 'content_block_start', index: i, content_block: { type: 'text', text: '' } }, ...texte.match(/.{1,9}/gs).map(t => ({ type: 'content_block_delta', index: i, delta: { type: 'text_delta', text: t } })),
  ...c.map(([d, a, b]) => ({ type: 'content_block_delta', index: i, delta: { type: 'citations_delta', citation: { type: 'content_block_location', document_index: d, start_block_index: a, end_block_index: b, cited_text: 'ignoré' } } })), { type: 'content_block_stop', index: i }];
const fin = (stop_reason = 'end_turn') => [{ type: 'message_delta', delta: { stop_reason } }, { type: 'message_stop' }];
const REPONSE = [{ type: 'message_start', message: {} }, { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'SECRET' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'signature_delta', signature: 'x' } }, { type: 'content_block_stop', index: 0 }, ...bloc(1, 'La sourate affirme l’unicité d’Allah.', [0, 0, 2], [1, 0, 1]), ...bloc(2, '\n\n## Suite\nفقرة ثانية.')];
globalThis.fetch = async (url, o = {}) => {
  url = String(url); appels.push({ url, o }); const s = +url.match(/\/(\d+)(?:\?|$)/)?.[1];
  if (url.startsWith('https://quranenc.com/api/v1/translations/updates')) return J({ version: '1.0.0' });
  if (url.startsWith('https://quranenc.com/')) return enc(s, url);
  if (url.startsWith('https://api.quran.com/')) return com(s, url);
  if (url.startsWith('https://api.anthropic.com/')) return ia(o);
  if (url.includes('/rest/v1/nour_savants')) return table(url, o);
  if (url.includes('/rest/v1/rpc/')) return J(null);
  throw new Error('appel imprévu ' + url);
};
const vers = nom => appels.filter(a => a.url.includes(nom));
test.beforeEach(() => {
  appels = []; for (const k of ['SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'LIMIT_SAVANTS_TOTAL_DAY', 'ALLOWED_ORIGINS']) delete process.env[k];
  enc = s => J({ result: Array.from({ length: sourate(s).versets }, (_, i) => ({ sura: String(s), aya: String(i + 1), translation: `Sens du verset ${i + 1}.`, footnotes: '' })) });
  com = s => J({ tafsirs: Array.from({ length: sourate(s).versets }, (_, i) => ({ verse_key: `${s}:${i + 1}`, text: `<h2>عنوان ${i + 1}</h2><p>قال المفسر &amp; شرح.</p>` })), pagination: { next_page: null } });
  ia = () => flux([...REPONSE, ...fin()]); table = () => J([]);
});
const avecBase = () => { process.env.SUPABASE_URL = 'https://base.test'; process.env.SUPABASE_SECRET_KEY = 'sb_secret_x'; };
async function appeler(chemin, h = {}, method = 'GET', surEcrit) {
  const res = Object.assign(new EventEmitter(), { h: {}, corps: '', headersSent: false,
    setHeader(k, v) { this.h[k] = v; }, status(s) { this.code = s; return this; }, json(j) { this.data = j; this.headersSent = true; return this; },
    write(b) { this.headersSent = true; this.corps += b; surEcrit?.(this); }, end(b) { if (b) this.corps += b; this.fini = true; } });
  const headers = { host: 'nour.test', 'sec-fetch-site': 'same-origin', 'x-real-ip': '10.1.0.' + (++n), ...h }; for (const k in headers) if (headers[k] === null) delete headers[k];
  await handler({ method, headers, url: '/api/savants' + chemin }, res);
  res.lignes = res.corps.split('\n').filter(Boolean).map(l => JSON.parse(l)); return res;
}

test('l\'explication arrive au fil de l\'écriture, avec les passages exacts des savants', async () => {
  const r = await appeler('?sourate=112&langue=fr'), l = r.lignes;
  assert.deepEqual(l[0].sources.map(s => s.nom), ['Al-Mukhtasar fi at-Tafsir', 'Tafsir Ibn Kathir', 'Tafsir As-Sa’di', 'Tafsir At-Tabari', 'Tafsir Al-Baghawi']);
  assert.deepEqual(l[0].sources.map(s => s.version), ['1.0.0', undefined, undefined, undefined, undefined]);
  assert.equal(l.filter(x => x.t).map(x => x.t).join(''), 'La sourate affirme l’unicité d’Allah.\n\n## Suite\nفقرة ثانية.');
  assert.deepEqual(l.filter(x => x.c).map(x => x.c), [{ s: 0, a: 1, b: 2, x: 'Sens du verset 1.\nSens du verset 2.' }, { s: 1, a: 1, b: 1, x: 'عنوان 1' }]);
  assert.deepEqual(l.at(-1), { fin: 1 }); assert.ok(r.fini); assert.equal(l.filter(x => x.clos).length, 2);
  assert.ok(!r.corps.includes('SECRET') && !r.corps.includes('ignoré'));
});
test('l\'IA reçoit les tafsirs comme documents à citer, et des consignes fermées', async () => {
  await appeler('?sourate=113&langue=ar&system=PIRATE'); const [{ o }] = vers('anthropic'), b = JSON.parse(o.body), docs = b.messages[0].content.slice(0, -1);
  assert.equal(b.model, 'claude-sonnet-5-6'); assert.deepEqual(b.output_config, { effort: 'medium' }); assert.ok(b.stream); assert.equal(b.fallbacks, 'default'); assert.equal(o.headers['anthropic-beta'], 'server-side-fallback-2026-07-01'); assert.equal(b.temperature, undefined); assert.equal(b.thinking, undefined);
  assert.equal(docs.length, SOURCES.ar.length); assert.ok(docs.every(d => d.citations.enabled === true && d.source.type === 'content'));
  assert.equal(docs[0].title, 'المختصر في التفسير'); assert.equal(docs[0].source.content[2].text, '[3] Sens du verset 3.');
  assert.match(b.system, /rien d'autre/); assert.match(b.system, /أجب باللغة العربية/); assert.ok(!o.body.includes('PIRATE'));
  assert.equal(b.messages[0].content.at(-1).text, 'Explique la sourate 113, Al-Falaq, 5 versets.');
  assert.equal((await demande(2, 'fr', [])).system.includes('cinq ou six parties'), true);
});
test('un autre modèle prend la suite au milieu de la réponse : le texte se poursuit, rien ne se perd', async () => {
  const relais = [{ type: 'content_block_start', index: 3, content_block: { type: 'fallback', from: { model: 'a' }, to: { model: 'b' } } }, { type: 'content_block_stop', index: 3 }];
  for (const debut of [REPONSE, REPONSE.slice(0, -1)]) {       // le bloc en cours est fermé avant le relais, ou non
    ia = () => flux([...debut, ...relais, ...bloc(4, ' Fin.', [1, 0, 1]), ...fin()]); const { lignes: l } = await appeler('?sourate=112&langue=pt');
    assert.equal(l.filter(x => x.t).map(x => x.t).join(''), 'La sourate affirme l’unicité d’Allah.\n\n## Suite\nفقرة ثانية. Fin.');
    assert.equal(l.filter(x => x.clos).length, 3); assert.equal(l.filter(x => x.c).length, 3); assert.deepEqual(l.at(-1), { fin: 1 });
  }
});
test('une explication déjà écrite est rendue telle quelle, sans payer l\'IA', async () => {
  avecBase(); table = () => J([{ corps: '{"sources":[]}\n{"fin":1}\n' }]);
  const r = await appeler('?sourate=1&langue=en', { 'sec-fetch-site': null });
  assert.equal(r.corps, '{"sources":[]}\n{"fin":1}\n'); assert.match(r.h['Cache-Control'], /s-maxage/);
  assert.equal(appels.length, 1); assert.match(appels[0].url, /sourate=eq\.1&langue=eq\.en&version=eq\.1$/); assert.equal(appels[0].o.method, 'GET');
});
test('une explication terminée est gardée, puis servie de mémoire', async () => {
  avecBase(); const r = await appeler('?sourate=114&langue=fr'), [, ecrit] = vers('nour_savants');
  const { corps, ...cle } = JSON.parse(ecrit.o.body); assert.deepEqual(cle, { sourate: 114, langue: 'fr', version: 1 }); assert.equal(ecrit.o.headers.Prefer, 'resolution=ignore-duplicates');
  const joindre = l => l.filter(x => x.t).map(x => x.t).join('');
  assert.equal(joindre(corps.trim().split('\n').map(x => JSON.parse(x))), joindre(r.lignes)); assert.ok(corps.endsWith('{"fin":1}\n'));
  appels = []; assert.equal((await appeler('?sourate=114&langue=fr')).corps, corps); assert.equal(appels.length, 0);
});
test('sans la table, tout marche ; un site muet n\'empêche rien mais l\'explication n\'est pas gardée', async () => {
  avecBase(); table = () => J({}, 404); let r = await appeler('?sourate=108&langue=es'); assert.deepEqual(r.lignes.at(-1), { fin: 1 }); assert.equal(vers('nour_savants').length, 1);
  table = () => J([]); com = (s, u) => (u.includes('tabari') ? J({}, 500) : J({ tafsirs: [{ verse_key: s + ':1', text: 'نص' }] })); appels = [];
  r = await appeler('?sourate=109&langue=es'); assert.equal(r.lignes[0].sources.length, 4); assert.deepEqual(r.lignes.at(-1), { fin: 1 }); assert.equal(vers('nour_savants').length, 1);
  enc = com = () => J({}, 500); appels = []; r = await appeler('?sourate=110&langue=pt');
  assert.equal(r.code, 502); assert.equal(r.data.error.type, 'sources'); assert.equal(vers('anthropic').length, 0); assert.equal(vers('quota_give').length, 1);
});
test('réponse refusée, coupée, sans citation ou interrompue : message clair, rien n\'est gardé, la demande est rendue', async () => {
  avecBase(); const rendues = () => vers('quota_give').map(a => JSON.parse(a.o.body).p_rules.map(r => r.nom));
  for (const f of [() => flux([...REPONSE, ...fin('refusal')]), () => flux([...REPONSE, ...fin('max_tokens')]), () => flux([...bloc(0, 'Sans source.'), ...fin()]), () => flux([...REPONSE, { type: 'error', error: { type: 'overloaded_error' } }]), () => flux(REPONSE), () => flux([...REPONSE, ...fin()], 900)]) {
    ia = f; appels = []; const r = await appeler('?sourate=111&langue=pt');
    assert.match(r.lignes.at(-1).erreur, /não pôde ser concluída/); assert.ok(r.fini); assert.ok(!r.lignes.some(x => x.fin)); assert.equal(vers('nour_savants').length, 1); assert.deepEqual(rendues(), [['jour']]);      // l'IA a travaillé : la limite du service garde le compte
  }
  appels = [];
  ia = () => J({ error: { type: 'overloaded_error', message: 'détail interne' } }, 529); const r = await appeler('?sourate=111&langue=pt');
  assert.equal(r.code, 503); assert.ok(!JSON.stringify(r.data).includes('interne')); assert.deepEqual(rendues(), [['minute', 'jour', 'total']]);
  ia = () => { throw new Error('réseau'); }; assert.equal((await appeler('?sourate=111&langue=pt')).code, 502);
});
test('demandes étrangères au site ou mal formées : refusées sans rien dépenser', async () => {
  for (const h of [{ 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'same-site' }, { 'sec-fetch-site': 'none' }, { 'sec-fetch-site': null }, { 'sec-fetch-site': null, referer: 'https://pirate.test/' }, { origin: 'https://pirate.test' }]) assert.equal((await appeler('?sourate=100&langue=fr', h)).code, 403, JSON.stringify(h));
  for (const q of ['', '?sourate=0&langue=fr', '?sourate=115&langue=fr', '?sourate=1.5&langue=fr', '?sourate=-1&langue=fr', '?sourate=1&langue=xx', '?sourate=1', '?sourate=1%20or%201&langue=fr']) assert.equal((await appeler(q)).code, 400, q);
  assert.equal((await appeler('?sourate=1&langue=fr', {}, 'POST')).code, 405); assert.equal(appels.length, 0);
  assert.ok((await appeler('?sourate=100&langue=fr', { 'sec-fetch-site': null, referer: 'https://nour.test/' })).fini);
});
test('limites : par minute, et pour tout le service', async () => {
  ia = () => J({}, 500); const h = { 'x-real-ip': '8.8.4.4' }; for (let i = 0; i < 5; i++) assert.equal((await appeler('?sourate=99&langue=en', h)).code, 503);
  const r = await appeler('?sourate=99&langue=en', h); assert.equal(r.code, 429); assert.equal(r.h['Retry-After'], '60'); assert.match(r.data.error.message, /in a minute/);
  process.env.LIMIT_SAVANTS_TOTAL_DAY = '0'; assert.equal((await appeler('?sourate=99&langue=en')).code, 503);
});
test('page fermée : arrêt si rien ne peut être gardé, sinon l\'explication est terminée pour le prochain lecteur', async () => {
  let signal; const lent = o => { signal = o.signal; return flux([...REPONSE, ...fin()]); }; ia = lent;
  let r = await appeler('?sourate=101&langue=fr', {}, 'GET', x => { if (!x.parti) { x.parti = true; x.emit('close'); } }); assert.ok(signal.aborted);
  avecBase(); r = await appeler('?sourate=102&langue=fr', {}, 'GET', x => { if (!x.parti) { x.parti = true; x.emit('close'); } });
  assert.ok(!signal.aborted); assert.equal(r.lignes.length, 1); assert.equal(vers('nour_savants').filter(a => a.o.method === 'POST').length, 1);
});
test('le texte du savant est seulement coupé, jamais réécrit', () => {
  assert.deepEqual(decouper('<h2>Titre</h2><p>Un &quot;mot&quot;&nbsp;<b>fort</b> &#8217; &#x2019;.</p><p></p>\r\nFin<br>3 &lt; 4'), ['Titre', 'Un "mot" fort ’ ’.', 'Fin', '3 < 4']);
  const long = Array.from({ length: 60 }, (_, i) => `قال الإمام في الجزء ${i} كلاما طويلا نافعا، ثم بيّن المعنى${i % 2 ? '.' : '؟'}`).join(' '), l = decouper(`<p>${long}</p>`);
  assert.ok(l.length > 3 && l.every(x => x.length <= 600)); assert.equal(l.join(' '), long);
});
test('un tafsir trop long donne des extraits répartis dans la sourate, dans l\'ordre', () => {
  const p = Array.from({ length: 286 }, (_, i) => ({ a: i + 1, b: i + 1, texte: `<p>${'Début du verset. '.repeat(20)}</p><p>${'Suite. '.repeat(400)}</p>` })), c = choisir(p, false, 9000), v = [...new Set(c.blocs.map(b => b.a))];
  assert.ok(c.extraits && c.poids <= 9000); assert.equal(v[0], 1); assert.ok(v.length > 8 && v.at(-1) > 200); assert.deepEqual(v, [...v].sort((a, b) => a - b));
  const court = choisir(p.slice(0, 2), false, 9000); assert.equal(court.extraits, false); assert.equal(new Set(court.blocs.map(b => b.a)).size, 2);
  assert.equal(citation({ type: 'content_block_location', document_index: 5, start_block_index: 0, end_block_index: 1 }, []), null);
});
test('les plus longues sourates restent dans la limite de lecture, dans toutes les langues', async () => {
  enc = s => J({ result: Array.from({ length: sourate(s).versets }, (_, i) => ({ aya: String(i + 1), translation: 'Le sens du verset est expliqué ici. '.repeat(12) })) });
  com = s => J({ tafsirs: Array.from({ length: sourate(s).versets }, (_, i) => ({ verse_key: `${s}:${i + 1}`, text: `<p>${'قال المفسر كلاما طويلا. '.repeat(90)}</p>` })) });
  for (const g of LANGUES) { const { documents, complet } = await reunir(2, g), t = documents.reduce((s, d) => s + d.blocs.reduce((x, b) => x + b.x.length / (d.rtl ? 2 : 3.5), 0), 0); assert.ok(complet && t <= 72000, g + ' ' + t); assert.ok(documents.every(d => d.blocs.length > 5)); }
});
test('un commentaire commun à plusieurs versets garde leurs numéros ; toutes les pages sont lues', async () => {
  com = (s, u) => (u.includes('&page=2') ? J({ tafsirs: [{ verse_key: s + ':4', text: '<p>ب</p>' }], pagination: { next_page: null } }) : J({ tafsirs: [{ verse_key: s + ':1', text: '<p>ا</p>' }, { verse_key: s + ':2', text: '' }, { verse_key: s + ':3', text: null }], pagination: { next_page: 2 } }));
  const { documents } = await reunir(112, 'fr'); assert.deepEqual(documents[1].blocs, [{ a: 1, b: 3, x: 'ا' }, { a: 4, b: 4, x: 'ب' }]);
});
test('un savant qui n\'a rien écrit sur la sourate n\'empêche pas de garder l\'explication ; une réponse vide, si', async () => {
  com = (s, u) => J({ tafsirs: Array.from({ length: sourate(s).versets }, (_, i) => ({ verse_key: `${s}:${i + 1}`, text: u.includes('en-') || i ? '' : '<p>نص</p>' })) });
  let r = await reunir(105, 'en'); assert.ok(r.complet); assert.equal(r.documents.length, SOURCES.en.length - 1); assert.ok(!r.documents.some(d => d.nom === 'Tafsir Ibn Kathir'));
  const plein = com; com = (s, u) => (u.includes('baghawi') ? J({ tafsirs: [] }) : plein(s, u)); r = await reunir(105, 'en'); assert.ok(!r.complet && r.documents.length);
  com = plein; enc = () => J({ result: [] }); assert.ok(!(await reunir(105, 'fr')).complet);
});
test('chaque langue a cinq savants ou plus, et des noms écrits dans son alphabet', () => {
  for (const g of LANGUES) { const noms = SOURCES[g].map(s => (g === 'ar' ? s.arabe : s.nom)); assert.ok(noms.length >= 5 && new Set(noms).size === noms.length, g); assert.ok(noms.every(n => /[\u0600-\u06ff]/.test(n) === (g === 'ar')), g); }
  assert.ok(SOURCES.ur.every(s => s.arabe) && LANGUES.filter(N.rtl).join() === 'ar,ur,fa');
});
test('les noms et les nombres de versets sont ceux du lecteur', async () => {
  const { sourates } = JSON.parse(await readFile(new URL('../assets/coran/index.json', import.meta.url)));
  sourates.forEach((s, i) => { const x = sourate(i + 1); assert.equal(x.nom, s.n[1]); assert.equal(x.versets, s.v); });
});

test('chaque numéro ouvre le passage qui appuie sa phrase', async () => {
  const { numeroter } = await import('../coran.js');
  const c = (x, a = 2, s = 3) => ({ s, a, b: a, x }), blocs = [
    { t: 'Ibn Abbas dit', c: [c('passage d’Ibn Abbas')] }, { t: 'sans source', c: [] }, { t: 'Mujahid dit', c: [c('passage de Mujahid')] },
    { t: 'encore Ibn Abbas', c: [c('passage d’Ibn Abbas')] }, { t: 'deux passages du même endroit', c: [c('un'), c('deux'), c('un')] }, { t: 'deux savants', c: [c('un', 4), c('un', 4, 1)] }];
  const { citations, numeros } = numeroter(blocs), lus = numeros.map(l => l.map(k => citations[k].x));
  assert.deepEqual(numeros, [[0], [], [1], [0], [2], [3, 4]]);                    // même tafsir et même verset, mais un autre passage : un autre numéro
  assert.deepEqual(lus, [['passage d’Ibn Abbas'], [], ['passage de Mujahid'], ['passage d’Ibn Abbas'], ['un\ndeux'], ['un', 'un']]);
  assert.deepEqual(citations.map(x => [x.s, x.a, x.b]), [[3, 2, 2], [3, 2, 2], [3, 2, 2], [3, 4, 4], [1, 4, 4]]);
  const nom = numeroter([{ t: 'سألوا رسول الله', c: [c('نص')] }, { t: ' ﷺ عن نسب ربه', c: [] }, { t: '\n\nثم', c: [] }]);      // la formule reste avec le nom du Prophète, le numéro vient après
  assert.deepEqual(nom.textes, ['سألوا رسول الله ﷺ', ' عن نسب ربه', '\n\nثم']); assert.deepEqual(nom.numeros, [[0], [], []]);
  const suite = numeroter([{ t: 'de juifs', c: [c('a')] }, { t: '.\n\n## Titre', c: [] }, { t: 'les pieux', c: [c('b')] }, { t: ' (3 à 5). Puis', c: [] }, { t: 'Son égal', c: [c('d')] }, { t: ' : ni semblable', c: [] }, { t: 'سؤدده', c: [c('e')] }, { t: '، أي في سيادته', c: [] }, { t: 'puis', c: [c('f')] }, { t: ' « Allah »', c: [] }]);
  assert.deepEqual(suite.textes, ['de juifs.', '\n\n## Titre', 'les pieux (3 à 5).', ' Puis', 'Son égal :', ' ni semblable', 'سؤدده،', ' أي في سيادته', 'puis', ' « Allah »']);      // la ponctuation aussi : ouvert, le passage ne la laisse pas seule en dessous
  assert.equal(blocs[4].c[0].x, 'un');                                           // la réponse reçue n'est pas modifiée : elle est relue à chaque morceau
});
