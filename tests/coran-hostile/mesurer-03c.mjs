// node tests/coran-hostile/mesurer-03c.mjs <reglage|mesure> [racine] [part/parts] — Passe un lot 03C par le vrai chemin d'une réponse de Nour (repères, hadiths, puis protection du Coran).
// racine : le dossier d'une autre version du code (production, 03B, A, B). L'IA est simulée : le texte du lot tient lieu de ce qu'elle aurait écrit. Aucun texte altéré n'est écrit, seulement des nombres et des numéros.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { lot03c } from './lot-03c.mjs';
const FIGE = new URL('../../docs/science/coran-03c/lot-03c.sha256', import.meta.url);
// seule : la protection du Coran sans le filtre des hadiths (traductions, savants, prêches, PDF, anciennes réponses)
export async function chemin(racine, seule = false) {
  const ici = process.cwd(), de = f => import(pathToFileURL(`${racine}/${f}`).href); process.chdir(racine);      // le code lit ses fichiers depuis sa racine
  const P = await de('api/_preuves.js'), K = existsSync(racine + '/api/_coran.js') ? await de('api/_coran.js') : null, connu = P.dansNosTextes ? await P.dansNosTextes() : null, G = {}; if (K) await K.garde(); await P.poser(new Map(), 'fr').finir();
  await P.poser(new Map(), 'ar').ajouter('«واحد اثنان ثلاثة أربعة خمسة ستة سبعة»\n'); process.chdir(ici);
  return async (t, lang) => {
    if (seule) { if (!K) return t; G[lang] ||= await K.gardien({ lang, connu }); return G[lang].proteger(t).texte; }
    process.chdir(racine); const f = P.poser(new Map(), lang), g = K && (G[lang] ||= await K.gardien({ lang, connu })).flux(); let r = '';
    for (let i = 0; i < t.length; i += 9) { const x = await f.ajouter(t.slice(i, i + 9).replace(/[\u2066-\u2069]/g, '')); r += g ? g.ajouter(x) : x; } const x = await f.finir(); r += g ? g.ajouter(x) + g.finir() : x; process.chdir(ici); return r;
  };
}
export const bon = (x, t) => (['juste', 'lecture', 'reference'].includes(x.sorte) ? t.trim() === x.texte.trim() : !t.includes(x.passage));
export async function mesurer(partie, racine, part = 0, parts = 1, passer = null) {
  const L = lot03c(partie), attendu = new RegExp(`^${partie} ([0-9a-f]{64})`, 'm').exec(readFileSync(FIGE, 'utf8'))[1];
  if (createHash('sha256').update(JSON.stringify(L)).digest('hex') !== attendu) throw new Error('le lot 03C a changé');
  passer ||= await chemin(racine); const R = []; let ms = 0;
  for (const [i, x] of L.entries()) if (i % parts === part) { const d = performance.now(), t = await passer(x.texte, x.lang); ms += performance.now() - d; const { texte, passage, ...s } = x; R.push({ ...s, bon: bon(x, t) }); }
  return { R, ms };
}
export function bilan(R) {
  const c = {}, k = (n, x) => { const d = c[n] ||= [0, 0]; d[1]++; d[0] += !x.bon; };
  for (const x of R) { if (x.sorte === 'juste') { k(x.coranique ? 'juste, vrais mots du Coran ' + (x.lang === 'ar' ? 'ar' : 'autres') : 'juste ' + (x.lang === 'ar' ? 'ar' : 'autres'), x); if (!x.coranique) k('· ' + x.type + ' ' + (x.lang === 'ar' ? 'ar' : 'autres'), x); } else { k(x.sorte, x); if (x.tranche) k('· caché ' + x.tranche, x); } }
  return c;
}
if (process.argv[1]?.endsWith('mesurer-03c.mjs')) { const seule = process.argv[6] === 'seule', warn = console.warn; console.warn = () => {}; const [p, n] = (process.argv[4] || '0/1').split('/').map(Number), { R, ms } = await mesurer(process.argv[2], resolve(process.argv[3] || '.'), p, n, seule ? await chemin(resolve(process.argv[3] || '.'), true) : null); console.warn = warn; if (process.argv[5] === 'json') process.stdout.write(JSON.stringify({ R, ms })); else console.log(process.argv[3] || '.', Math.round(ms / R.length * 100) / 100, 'ms par texte\n' + Object.entries(bilan(R)).sort().map(([k, v]) => k.padEnd(34) + v.join(' / ')).join('\n')); }
