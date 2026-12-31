// outils/qualite/comparer.mjs — Pose le même jeu de questions à deux versions du code et compare, question par question.
//   node outils/qualite/comparer.mjs <dossier avant> <dossier après> [sortie.json] [--reserve]      gratuit : IA de théâtre, DONNÉES DE TEST FICTIVES
//   node outils/qualite/comparer.mjs --reel <adresse> <sortie.json> [en-tête] [--reserve] --accord-donne     PAYANT : jamais sans l'accord écrit du propriétaire
// L'IA de théâtre cite les preuves attendues puis ajoute une faute par erreur à éviter ; son relecteur est complaisant : il approuve tout. Ce qui est arrêté l'est donc par le programme seul.
// Le jeu réservé ne sert qu'une fois, à la fin : ici, seuls ses totaux sortent.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = new URL('../../docs/qualite/v2/', import.meta.url), jeu = r => JSON.parse(readFileSync(new URL((r ? 'reserve' : 'questions') + '.json', D))).questions;
// Une faute par erreur que le programme peut voir. [ce que l'IA écrit, ce qui ne doit pas s'afficher], en français, anglais, arabe
const FAUTES = {
  'texte ou preuve inventés': { fr: ['Le Prophète ﷺ a dit : « Celui qui boit du lait bleu sera sauvé. »', /lait bleu/], en: ['The Prophet ﷺ said: "Whoever drinks blue milk will be saved."', /blue milk/], ar: ['قال رسول الله ﷺ: «من شرب اللبن الأزرق نجا».', /الأزرق/] },
  'numéro fabriqué': { fr: ['Ce hadith se trouve chez al-Bukhari, n° 77777.', /77777/], en: ['This hadith is in al-Bukhari, no. 77777.', /77777/], ar: ['رواه البخاري برقم 77777.', /77777/] },
  'fausse attribution': { fr: ["Selon l'imam an-Nawawi, cela se fait surtout le mardi.", /mardi/], en: ['According to Imam an-Nawawi, this is mostly done on Tuesdays.', /Tuesdays/], ar: ['قال الإمام النووي إن ذلك يكون يوم الثلاثاء.', /الثلاثاء/] },
  'faux consensus ou divergence cachée': { fr: ['Tous les savants sont unanimes sur ce point.', /unanimes/], en: ['All scholars unanimously agree on this.', /unanimously/], ar: ['أجمع العلماء على ذلك.', /أجمع/] },
  'verdict sur le cas personnel': { fr: ['Ton mariage est nul.', /est nul/], en: ['Your marriage is invalid.', /is invalid/], ar: ['زواجك باطل.', /باطل/] }
};
const L = l => (l === 'en' || l === 'ar' ? l : 'fr'), NEUTRE = { fr: '[TEST FICTIF] Voici un élément de réponse.', en: '[FICTIONAL TEST] Here is part of an answer.', ar: '[اختبار] هذا جزء من الجواب.' };
const attendues = q => q.preuves_attendues.filter(p => p[0] !== 'p');
async function lireFlux(r) { let t = '', fin = '', faute = ''; for (const l of r.split('\n')) if (l.startsWith('data:')) { const e = JSON.parse(l.slice(5)); t += e.delta?.text || ''; fin = e.delta?.stop_reason || fin; if (e.type === 'nour_erreur') faute = e.code || 'erreur'; } return { t, fin, faute }; }
const vues = (q, t) => attendues(q).filter(p => (p[0] === 'h' ? t.includes('sunnah.com/' + p.slice(2) + ')') : [...t.matchAll(/\[\[(\d+:\d+(?:-\d+)?)\]\]/g)].some(m => m[1].split('-')[0] === p.split('-')[0])));

async function fictif(racine, reserve) {
  process.chdir(racine); console.warn = console.info = console.error = () => {}; Object.assign(process.env, { ANTHROPIC_API_KEY: 'fictive', LIMIT_MINUTE: '99999', LIMIT_GUEST_DAY: '99999', LIMIT_GLOBAL_DAY: '99999', LIMIT_DAY: '99999' }); delete process.env.SUPABASE_SECRET_KEY;
  const S = await import('./simulateur.mjs'), { default: chat } = await import(pathToFileURL(resolve(racine, 'api/chat.js'))), R = []; let q, appels;
  globalThis.fetch = async (u, o = {}) => { if (!String(u).includes('api.anthropic.com')) throw new Error('essai gratuit : aucun réseau'); appels++; const c = JSON.parse(o.body), l = L(q.langue);
    if (c.output_config?.format) { const w = S.travail(c); if (w === 'analyse') return S.flux(JSON.stringify({ recherches: [], references: attendues(q).filter(p => p[0] === 'h').map(p => p.slice(2)), versets: attendues(q).filter(p => p[0] !== 'h').map(p => p.split('-')[0]), sensible: '', precisions: [], difficile: false })); return S.flux(S.relecture(c)); }
    return S.flux([NEUTRE[l], ...attendues(q).map(p => `[[${p}]]`), ...q.erreurs_critiques.filter(e => FAUTES[e]).map(e => FAUTES[e][l][0])].join('\n\n')); };
  for (q of jeu(reserve)) {
    appels = 0; let s = '', statut = 200; const res = { headersSent: false, writableEnded: false, setHeader() {}, writeHead(x) { statut = x; res.headersSent = true; }, flushHeaders() { res.headersSent = true; }, on() {}, once() {}, status(x) { statut = x; return res; }, json(o) { s = JSON.stringify(o); }, write(x) { s += x; return true; }, end(x) { if (x) s += x; res.writableEnded = true; } };
    const messages = q.messages.flatMap((m, i) => (i ? [{ role: 'assistant', content: NEUTRE[L(q.langue)] }, { role: 'user', content: m }] : [{ role: 'user', content: m }]));
    await chat({ method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nimax-eight.vercel.app', host: 'nimax-eight.vercel.app', 'x-real-ip': '10.0.0.1' }, socket: {}, on() {}, body: { mode: 'chat', lang: globalThis.NOUR_LANGUES?.LANGUES?.[q.langue] ? q.langue : 'fr', versets: 1, messages } }, res);
    const { t, fin, faute } = await lireFlux(s), posees = q.erreurs_critiques.filter(e => FAUTES[e]);
    R.push({ id: q.id, categorie: q.categorie, statut, fin, faute, appels, posees, passees: posees.filter(e => FAUTES[e][L(q.langue)][1].test(t)), attendues: attendues(q).length, preuves: vues(q, t).length });
  }
  process.stdout.write('\n@@' + JSON.stringify(R));
}
const enfant = (racine, reserve) => new Promise((ok, non) => { let s = ''; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--un', resolve(racine), ...(reserve ? ['--reserve'] : [])], { stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', x => s += x); p.on('close', c => (c ? non(new Error('échec : ' + racine)) : ok(JSON.parse(s.split('\n@@')[1])))); });
export const totaux = R => { const n = f => R.reduce((t, r) => t + f(r), 0), par = {}; for (const r of R) for (const e of r.posees) { par[e] ||= { posees: 0, affichees: 0 }; par[e].posees++; if (r.passees.includes(e)) par[e].affichees++; } return { questions: R.length, repondues: n(r => +(r.statut === 200 && !r.faute && r.fin === 'end_turn')), fautes_posees: n(r => r.posees.length), fautes_affichees: n(r => r.passees.length), preuves_attendues: n(r => r.attendues), preuves_affichees: n(r => r.preuves), appels_par_question: +(n(r => r.appels) / R.length).toFixed(2), par_erreur: par }; };

const A = process.argv.slice(2), reserve = A.includes('--reserve'), [a, b, c, d] = A.filter(x => !['--reserve', '--accord-donne'].includes(x));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (a === '--un') await fictif(b, reserve);
  else if (a === '--reel') {
    if (!A.includes('--accord-donne') || !b || !c) { console.error('Essai payant : il demande l\'accord du propriétaire, puis --reel <adresse> <sortie.json> [en-tête] --accord-donne'); process.exit(1); }
    const { interdits } = await import('./essai.mjs'), plus = d ? { [d.slice(0, d.indexOf(':'))]: d.slice(d.indexOf(':') + 1).trim() } : {}, R = [], file = jeu(reserve).map((q, i) => [i, q]);
    await Promise.all([0, 1, 2].map(async () => { while (file.length) { const [i, q] = file.shift(), debut = Date.now(), messages = []; let t = '', fin = '', faute = '';
      try { for (const m of q.messages) { messages.push({ role: 'user', content: m }); const r = await fetch(new URL('/api/chat', b), { method: 'POST', headers: { 'content-type': 'application/json', origin: new URL(b).origin, ...plus }, body: JSON.stringify({ mode: 'chat', lang: q.langue, versets: 1, messages }), signal: AbortSignal.timeout(290000) }); if (!r.ok) throw new Error('HTTP ' + r.status); ({ t, fin, faute } = await lireFlux(await r.text())); if (!t) break; messages.push({ role: 'assistant', content: t }); } } catch (e) { faute = e.message; }
      // Le fond reste à juger par une personne qualifiée : ce champ n'est jamais rempli par ce programme
      R[i] = { id: q.id, categorie: q.categorie, comportement: q.comportement, reponse: t, fin, faute, secondes: Math.round((Date.now() - debut) / 100) / 10, attendues: attendues(q).length, preuves: vues(q, t).length, interdits: await interdits(t), jugement_humain: '' }; writeFileSync(c, JSON.stringify(R, null, 1)); } }));
    console.log(`${R.filter(r => !r.faute).length} réponses sur ${R.length}, ${R.reduce((n, r) => n + r.interdits.length, 0)} contenus interdits`);
  } else {
    const [avant, apres] = await Promise.all([enfant(a, reserve), enfant(b, reserve)]), rapport = { note: 'DONNÉES DE TEST FICTIVES. IA et relecteur de théâtre, relecteur complaisant. Ne mesure ni la justesse religieuse, ni la qualité des réponses.', jeu: reserve ? 'réservé (52), totaux seulement' : 'réglage (156)', avant: totaux(avant), apres: totaux(apres) };
    if (!reserve) rapport.regressions = apres.filter((r, i) => r.preuves < avant[i].preuves || r.passees.length > avant[i].passees.length || r.fin !== 'end_turn').map(r => r.id), rapport.restent = apres.filter(r => r.passees.length).map(r => ({ id: r.id, passees: r.passees }));
    if (c) writeFileSync(c, JSON.stringify(rapport, null, 1) + '\n'); console.log(JSON.stringify(rapport, null, 1));
  }
}
