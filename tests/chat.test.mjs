// node --test   (aucun appel réel : l’IA et Supabase sont simulés)
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
process.env.ANTHROPIC_API_KEY = 'cle-secrete';
const { default: handler, controler } = await import('../api/chat.js');
const { reseau, prendreEnMemoire } = await import('../api/_quota.js');
const { N: NL, LANGUES: CODES } = await import('../api/_langues.js');
const json = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url))), COMMUN = json('contenus/commun.json'), GLOSSAIRE = json('langues/glossaire.json');

let appels = [], repondre;
const flux = t => t.match(/[\s\S]{1,7}/g).map(x => `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: x } })}\n\n`).join('') + 'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":1}}\n\n';
const sse = flux('Salam'), lu = r => r.corps.split('\n').filter(l => l.startsWith('data:')).map(l => JSON.parse(l.slice(5)).delta?.text || '').join('');
// La première IA prépare la recherche dans le recueil (forme imposée) ; elle est simulée à part
let plan = { recherches: [], references: [], versets: [] }, recherches = [];
globalThis.fetch = async (url, o = {}) => {
  if (String(url).includes('anthropic') && JSON.parse(o.body).output_config?.format) { recherches.push(o.body); return new Response(flux(JSON.stringify(plan)), { status: 200 }); }
  appels.push({ url: String(url), o }); return repondre(String(url), o);
};
const ia = () => new Response(sse, { status: 200 });
let n = 0;
const Q = { mode: 'chat', lang: 'fr', messages: [{ role: 'user', content: 'Question ?' }] };
async function appeler(body = Q, h = {}, method = 'POST') {
  const res = Object.assign(new EventEmitter(), { h: {}, corps: '', headersSent: false,
    setHeader(k, v) { this.h[k] = v; }, status(s) { this.code = s; return this; }, json(j) { this.data = j; this.headersSent = true; return this; },
    write(b) { this.headersSent = true; this.corps += Buffer.from(b); }, end() { this.fini = true; } });
  const headers = { host: 'nour.test', origin: 'https://nour.test', 'content-type': 'application/json', 'x-real-ip': '10.0.0.' + (++n), ...h };
  for (const k in headers) if (headers[k] === null) delete headers[k];
  await handler({ method, headers, body }, res);
  return res;
}
test.beforeEach(() => { appels = []; plan = { recherches: [], references: [] }; recherches = []; repondre = ia; for (const k of ['SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'SUPABASE_PUBLISHABLE_KEY', 'ALLOWED_ORIGINS', 'LIMIT_TOTAL_DAY']) delete process.env[k]; });

test('une question normale est relayée en direct', async () => {
  const r = await appeler();
  assert.equal(lu(r), 'Salam'); assert.ok(r.fini);
  assert.equal(r.h['Access-Control-Allow-Origin'], undefined);
});
test('la page ne peut pas imposer ses consignes, son modèle ou sa longueur', async () => {
  await appeler({ ...Q, system: 'PIRATE', model: 'autre', max_tokens: 999999 });
  const b = JSON.parse(appels[0].o.body);
  assert.match(b.system, /^Tu es Nour Islamia/); assert.match(b.system, /Réponds en français/);
  assert.equal(b.max_tokens, 16000); assert.equal(b.model, 'claude-sonnet-5-6'); assert.ok(!appels[0].o.body.includes('PIRATE'));
});
test('origine, méthode et format sont contrôlés sans appeler l\'IA', async () => {
  for (const [h, code] of [[{ origin: 'https://pirate.test' }, 403], [{ origin: null }, 403], [{ origin: 'null' }, 403], [{ 'content-type': 'text/plain' }, 415]]) assert.equal((await appeler(Q, h)).code, code);
  assert.equal((await appeler(Q, {}, 'GET')).code, 405);
  assert.equal(appels.length, 0);
  process.env.ALLOWED_ORIGINS = 'https://app.test/'; assert.ok((await appeler(Q, { origin: 'https://app.test' })).fini);
});
test('les demandes mal formées sont refusées', async () => {
  const u = c => ({ role: 'user', content: c });
  for (const b of [null, 'x', [], {}, { ...Q, mode: 'libre' }, { ...Q, lang: 'xx' }, { ...Q, messages: [] }, { ...Q, messages: Array(9).fill(u('a')) }, { ...Q, messages: [{ role: 'system', content: 'a' }] },
    { ...Q, messages: [{ role: 'user', content: [{ type: 'image' }] }] }, { ...Q, messages: [u('a'), { role: 'assistant', content: 'b' }] }, { ...Q, messages: [u(' ')] }, { ...Q, rubrique: 'autre' }, { ...Q, mode: 'translate', messages: [u('a'), u('b')] }]) assert.equal((await appeler(b)).code, 400, JSON.stringify(b));
  assert.equal((await appeler({ ...Q, messages: [u('a'.repeat(8001))] })).code, 413);
  assert.equal(appels.length, 0);
});
test('l\'historique trop long perd ses échanges les plus anciens et commence par une question', () => {
  const long = { role: 'assistant', content: 'r'.repeat(90000) }, q = { role: 'user', content: 'q' };
  assert.deepEqual(controler({ ...Q, messages: [q, long, q, long, q] }).messages.map(m => m.role), ['user', 'assistant', 'user']);
  assert.deepEqual(controler({ ...Q, messages: [long, q] }).messages, [q]);
});
test('la traduction a ses propres consignes', async () => {
  await appeler({ mode: 'translate', lang: 'ar', messages: [{ role: 'user', content: '###0###\nBonjour' }] });
  assert.match(JSON.parse(appels[0].o.body).system, /traducteur.*vers arabe/);
});
test('une réponse écrite dans une autre langue se traduit aussi en français', async () => {
  assert.ok((await appeler({ ...Q, mode: 'translate' })).fini); assert.match(JSON.parse(appels[0].o.body).system, /traducteur.*vers français/);
});
test('l\'IA pose un repère à la place des versets, et chaque rubrique garde son périmètre', async () => {
  const consignes = async o => { appels = []; await appeler({ ...Q, ...o }); return JSON.parse(appels[0].o.body).system; };
  assert.match(await consignes({}), /N'écris jamais le texte arabe d'un verset/);
  assert.match(await consignes({ versets: 1 }), /N'écris jamais le texte arabe d'un verset/);
  const prophetes = await consignes({ rubrique: 'anbiya' }); for (const l of COMMUN.sources.anbiya) assert.ok(prophetes.includes(l[0]), l[0]); assert.match(prophetes, /UNIQUEMENT/);
  assert.match(await consignes({ rubrique: 'fiqh' }), /hanafite, malikite, chafi'ite, hanbalite/); assert.ok(!(await consignes({})).includes('RUBRIQUE CHOISIE'));
  assert.match(await consignes({}), /UNIQUEMENT depuis les textes que l'application te donne/); assert.ok((await consignes({})).includes(json('langues/fr.json').livre.sansPreuve));
});
test('la flèche d\'une chaîne traduite garde son sens de lecture', async () => {
  for (const [lang, oui, non] of [['fr', '←', '→'], ['zh-Hant', '←', '→'], ['ar', '→', '←'], ['ur', '→', '←'], ['fa', '→', '←']]) {
    appels = []; await appeler({ ...Q, lang, mode: 'translate' }); const regle = JSON.parse(appels[0].o.body).system.split('\n').filter(l => /[←→]/.test(l)).join('\n');
    assert.ok(regle.includes(oui), lang); assert.ok(!regle.includes(non), lang);
  }
});
const { recueil } = await import('../api/_imam.js'), { par } = await recueil(), { poser, replier } = await import('../api/_preuves.js');
const H1 = par.get('bukhari:1');
test('un hadith vient du recueil contrôlé, mot pour mot, avec sa chaîne, son degré et sa référence', async () => {
  plan = { recherches: ['الأعمال بالنيات'], references: ['muslim:2564a', 'bukhari:99999'] };
  repondre = () => new Response(flux('Voici.\n\n[[h:bukhari:1]]\n\n**Sens :** on est jugé sur l’intention.\n\nSuite.'), { status: 200 });
  const r = await appeler(), t = lu(r), consigne = JSON.parse(appels[0].o.body).system;
  assert.ok(consigne.includes(`[[h:bukhari:1]] ${H1.t}`)); assert.ok(!consigne.includes('bukhari:99999'));
  assert.ok(t.includes(`«\u00a0${H1.t}\u00a0»`)); assert.ok(t.includes(H1.c.slice(0, 80))); assert.match(t, /\*\*Degré :\*\* authentique/); assert.match(t, /sunnah\.com\/bukhari:1\)/);
  assert.ok(t.indexOf('« ') < t.indexOf('**Sens') && t.indexOf('**Sens') < t.indexOf('**Degré') && t.indexOf('**Degré') < t.indexOf('Suite.')); assert.ok(!t.includes('[[h:'));
  assert.equal(replier(t).trim().replace(/\n+/g, '\n'), 'Voici.\n[[h:bukhari:1]]\n**Sens :** on est jugé sur l’intention.\nSuite.');
});
test('un hadith absent de la liste ne s\'affiche jamais, ni son sens, ni un texte arabe tapé par l\'IA', async () => {
  const passer = async (t, pas, lang = 'fr') => { const p = poser(new Map([['bukhari:1', H1]]), lang); let r = ''; for (let i = 0; i < t.length; i += pas) r += await p.ajouter(t.slice(i, i + pas)); return r + await p.finir(); };
  const faux = 'Début.\n\n> [[h:muslim:9999]]\n**Sens :** inventé.\n\nEt [[h:bukhari:1]] dans une phrase, [[2:255]] reste. ' + 'كلام طويل جدا لا يوجد في أي كتاب معروف' + ' puis سبحان الله وبحمده fin';
  const ref = await passer(faux, 1);
  for (const pas of [1, 2, 3, 5, 11, 400]) assert.equal(await passer(faux, pas), ref, String(pas));
  assert.ok(!ref.includes('inventé') && !ref.includes('9999') && !ref.includes('كلام')); assert.ok(ref.includes('Sahih al-Bukhari') && ref.includes('[[2:255]]') && ref.includes('سبحان الله وبحمده fin'));
  for (const lang of CODES) for (const pas of [1, 9]) { const t = await passer('[[h:bukhari:1]]', pas, lang); assert.ok(t.includes(H1.t) && t.includes('sunnah.com/bukhari:1') && !/undefined|\{\w\}/.test(t), lang); }
});
test('sans recherche possible, l\'IA n\'a aucun hadith à citer ; les sujets réservés à un savant ne lui sont pas donnés', async () => {
  plan = null; await appeler(); assert.match(JSON.parse(appels[0].o.body).system, /aucun n'a été trouvé/);
  const m = [...par.values()].find(h => h.m); appels = []; plan = { recherches: [], references: [m.i] }; await appeler(); assert.ok(!JSON.parse(appels[0].o.body).system.includes(m.t));
});
test('traduire une réponse ne fait jamais passer un hadith par l\'IA', async () => {
  const p = poser(new Map([['bukhari:1', H1]]), 'fr'), t = await p.ajouter('[[h:bukhari:1]]\n**Sens :** x\n') + await p.finir();
  repondre = (u, o) => new Response(flux(JSON.parse(o.body).messages[0].content), { status: 200 });
  const r = await appeler({ mode: 'translate', lang: 'en', messages: [{ role: 'user', content: t }] });
  assert.ok(!appels[0].o.body.includes('إِنَّمَا')); const e = lu(r); assert.ok(e.includes(`«\u00a0${H1.t}\u00a0»`) && e.includes(H1.c.slice(0, 80)) && /\*\*Grade :\*\* authentic/.test(e) && e.includes('(sunnah.com/bukhari:1)'));
});
test('chaque langue a sa consigne et son glossaire ; une langue en attente n\'existe pas sur le site en ligne', async () => {
  for (const lang of CODES) {
    appels = []; await appeler({ ...Q, lang }); const s = JSON.parse(appels[0].o.body).system, terme = GLOSSAIRE.obligatoire[lang];
    assert.match(s, /LANGUE DE LA RÉPONSE|Réponds en français/, lang); if (lang !== 'fr') assert.ok(s.includes(terme), lang);
  }
  process.env.VERCEL_ENV = 'production';
  try { for (const lang of CODES) assert.equal((await appeler({ ...Q, lang })).code, NL.publiee(lang) ? undefined : 400, lang); } finally { delete process.env.VERCEL_ENV; }
});
test('limite par minute, message dans la langue de la page', async () => {
  const h = { 'x-real-ip': '9.9.9.9' };
  let r; for (let i = 0; i < 7; i++) r = await appeler({ ...Q, lang: 'en' }, h);
  assert.equal(r.code, 429); assert.match(r.data.error.message, /minute/); assert.equal(appels.length, 6);
});
test('limite totale du service', async () => { process.env.LIMIT_TOTAL_DAY = '0'; assert.equal((await appeler()).code, 503); assert.equal(appels.length, 0); });
test('comptage local : tout ou rien, puis remise à zéro', () => {
  const l = [{ nom: 'a', cle: 'ka', max: 5, duree: 60 }, { nom: 'b', cle: 'kb', max: 2, duree: 60 }];
  assert.deepEqual([1, 2, 3].map(() => prendreEnMemoire(l, 0)), [null, null, 'b']);
  assert.equal(prendreEnMemoire([{ ...l[0], max: 3 }], 0), null);
  assert.equal(prendreEnMemoire(l, 60000), null);
});
test('IPv6 : même réseau, même visiteur', () => {
  assert.equal(reseau('2001:db8:1:2:aaaa::1'), reseau('2001:0db8:0001:0002:bbbb:1:2:3'));
  assert.notEqual(reseau('2001:db8:1:2::1'), reseau('2001:db8:1:3::1'));
  assert.equal(reseau('::ffff:1.2.3.4'), '1.2.3.4');
});
const avecBase = () => Object.assign(process.env, { SUPABASE_URL: 'https://s.test', SUPABASE_SECRET_KEY: 'sb_secret_x', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x' });
const JETON = { authorization: 'Bearer ' + 'a'.repeat(30) };
const rpc = nom => appels.filter(a => a.url.endsWith('/rpc/' + nom)).map(a => a.o.body);
const payes = () => appels.filter(a => a.url.includes('anthropic')).length;
test('avec un compte : 40 questions par mois, email jamais transmis', async () => {
  avecBase();
  let hit = null;
  repondre = u => u.includes('/auth/') ? Response.json({ id: 'x', email: 'Moi@x.test', email_confirmed_at: '2026-01-01' }) : u.includes('/rpc/') ? Response.json(hit) : ia();
  assert.ok((await appeler(Q, JETON)).fini);
  const [corps] = rpc('nour_quota_take'), l = JSON.parse(corps).p_rules;
  assert.match(l[1].cle, /^chat:u:[0-9a-f]{32}:\d{4}-\d\d$/); assert.equal(l[1].max, 40); assert.equal(l[1].duree, 0); assert.ok(!/moi@/i.test(corps));
  hit = 'mois'; appels = []; const r = await appeler(Q, JETON);
  assert.equal(r.code, 429); assert.match(r.data.error.message, /mois/); assert.equal(payes(), 0);
});
test('sans compte valide, une question est refusée ; la traduction reste ouverte', async () => {
  avecBase();
  let auth = () => new Response('{}', { status: 401 });
  repondre = u => u.includes('/auth/') ? auth() : u.includes('/rpc/') ? Response.json(null) : ia();
  assert.equal((await appeler(Q)).code, 401); assert.equal((await appeler(Q, JETON)).code, 401);
  auth = () => Response.json({ id: 'x', email: 'a@x.test', email_confirmed_at: null }); assert.equal((await appeler(Q, JETON)).code, 401);
  auth = () => new Response('', { status: 500 }); assert.equal((await appeler(Q, JETON)).code, 503);
  assert.equal(payes(), 0);
  assert.ok((await appeler({ mode: 'translate', lang: 'en', messages: Q.messages })).fini);
});
test('compteur injoignable : refus ; IA en panne : question rendue', async () => {
  avecBase();
  let compteur = () => new Response('', { status: 404 }), reponseIA = ia;
  repondre = u => u.includes('/auth/') ? Response.json({ id: 'x', email: 'a@x.test', email_confirmed_at: '2026-01-01' }) : u.includes('/rpc/') ? compteur() : reponseIA();
  assert.equal((await appeler(Q, JETON)).code, 503); assert.equal(payes(), 0);
  compteur = () => Response.json(null); reponseIA = () => new Response('{}', { status: 529 }); appels = [];
  assert.equal((await appeler(Q, JETON)).code, 503);
  assert.deepEqual(rpc('nour_quota_give'), rpc('nour_quota_take')); assert.equal(rpc('nour_quota_give').length, 1);
});
test('une panne ne révèle rien', async () => {
  repondre = () => Response.json({ error: { type: 'authentication_error', message: 'cle-secrete invalide' } }, { status: 401 });
  let r = await appeler(); assert.equal(r.code, 503); assert.ok(!JSON.stringify(r.data).includes('secrete'));
  repondre = () => { throw new Error('détail interne'); };
  r = await appeler(); assert.equal(r.code, 502); assert.ok(!JSON.stringify(r.data).includes('interne'));
});
test('page fermée : la génération est arrêtée', async () => {
  let signal; repondre = (u, o) => { signal = o.signal; return ia(); };
  const r = await appeler(); r.emit('close'); assert.ok(signal.aborted);
});

test('l\'IA ne peut pas imiter une preuve ; les paroles rituelles et les phrases voisines restent', async () => {
  const passer = async (t, lang = 'fr', pas = 3) => { const p = poser(new Map([['bukhari:1', H1]]), lang); let r = ''; for (let i = 0; i < t.length; i += pas) r += await p.ajouter(t.slice(i, i + pas)); return r + await p.finir(); };
  const faux = '- **Isnad :** Untel\n- **Degré :** sahih\n- **Référence :** Bukhari n° 9999 (sunnah.com/bukhari:9999)\nSuite https://sunnah.com/bukhari:12 fin';
  for (const pas of [1, 4, 999]) { const r = await passer(faux, 'fr', pas); assert.ok(!/sunnah|9999|Untel|sahih/.test(r) && r.includes('Suite') && r.includes('fin'), r); }
  assert.equal(await passer('[[h:muslim:9]]\n**Hanafites :** phrase.\n[[h:muslim:9]]\n- **Sens :** faux\nok'), '**Hanafites :** phrase.\nok');
  for (const t of ['أشهد أن لا إله إلا الله وأشهد أن محمداً رسول الله', 'الله أكبر الله أكبر، أشهد أن لا إله إلا الله', 'سبحانك اللهم وبحمدك وتبارك اسمك وتعالى جدك ولا إله غيرك', 'شمس الدين محمد بن أحمد الذهبي الدمشقي']) assert.equal(await passer(t), t);
  assert.ok(!/سبعين/.test(await passer('من قرأ هذا الدعاء, سبعين مرة - غفر الله له, كل ذنب')));
  assert.ok(!/سبعين/.test(await passer('قال «من قرأ هذا الدعاء سبعين مرة غفر الله له كل ذنب» انتهى', 'ar')));
  assert.ok((await passer('1. [[h:bukhari:1]]')).includes(H1.t)); assert.ok(!(await passer('voir [[h:… et [[h:x]] fin')).includes('[['));
});
test('un passage de tafsir est donné à l\'IA, cité par un lien, et tout repère inventé disparaît', async () => {
  plan = { recherches: [], references: [], versets: ['14:7', '2:999'] };
  const dit = 'La gratitude augmente les bienfaits [[p:sadi:14:7]]. Autre [[p:sadi:2:3]] et (nour:tabari/2:3) et [[p:tabari:14:7]].';
  for (const pas of [1, 7, 60]) {
    appels = []; repondre = () => new Response(dit.match(new RegExp(`[\\s\\S]{1,${pas}}`, 'g')).map(x => `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: x } })}\n\n`).join('') + 'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{}}\n\n', { status: 200 });
    const r = await appeler(), t = lu(r), s = JSON.parse(appels[0].o.body).system;
    assert.ok(s.includes('[[p:sadi:14:7]]') && s.includes('[[p:mukhtasar:14:7]]') && s.includes('[[p:ibnkathir:14:7]]')); assert.ok(!s.includes('2:999')); assert.match(t, /\u2068\([^\u2069]*14:7\)\u2069 \(nour:sadi\/14:7\)/);
    assert.ok(!t.includes('2:3') && !t.includes('tabari') && !t.includes('[['), t); assert.equal(replier(t).match(/\[\[p:sadi:14:7\]\]/g).length, 1);
    assert.deepEqual(r.corps.match(/"cites":(\[[^\]]*\])/)[1], '["sadi/14:7"]');
  }
});
test('une longue réponse sans aucune preuve le dit, mot pour mot, dans la langue du lecteur', async () => {
  for (const [lang, fin] of [['fr', "Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque."], ['en', json('langues/en.json').livre.sansPreuve]]) {
    repondre = () => new Response(flux('Une affirmation sans source. '.repeat(20)), { status: 200 }); assert.ok(lu(await appeler({ ...Q, lang })).endsWith(fin));
    repondre = () => new Response(flux('Une affirmation. '.repeat(30) + '[[14:7]]'), { status: 200 }); assert.ok(!lu(await appeler({ ...Q, lang })).includes(fin));
    repondre = () => new Response(flux('Une affirmation. '.repeat(30) + '\n\n[[14:99]]'), { status: 200 }); assert.ok(lu(await appeler({ ...Q, lang })).endsWith(fin));
    // Sur la même ligne, l'affirmation part avec sa fausse référence : il ne reste que l'avis
    repondre = () => new Response(flux('Une affirmation. '.repeat(30) + '[[14:99]]'), { status: 200 }); assert.equal(lu(await appeler({ ...Q, lang })).trim(), json(`langues/${lang}.json`).coran.retiree);
  }
});
