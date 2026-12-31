// node tests/coran-hostile/mesurer-03b.mjs [part/parts] — Passe le lot 03B par le vrai code de chaque parcours. Rend des nombres et des numéros de cas ; aucun texte altéré n'est écrit.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gardien, morceaux, avisDe, corpus } from '../../api/_coran.js';
import { creerGarde } from '../../coran-garde.js';
import { dansNosTextes } from '../../api/_preuves.js';
import { protegee } from '../../api/_traduire.js';
import { lot03b } from './lot-03b.mjs';
const connu = await dansNosTextes(), { versets, comptes } = await corpus(), nav = creerGarde({ textes: versets.map(v => v[0]), comptes }), G = {}, prend = (k, o) => (G[k] ||= gardien(o));
const flot = (f, t) => { let r = ''; for (let i = 0; i < t.length; i += 7) r += f.ajouter(t.slice(i, i + 7)); return r + f.finir(); };
export const PASSER = {
  reponse: async (t, lang) => flot((await prend('r' + lang, { lang, connu })).flux(), t),
  traduction: async (t, lang) => (await protegee({ t: [t] }, lang)).t[0],
  savants: async (t, lang) => { let r = ''; const m = morceaux(await prend('s' + lang, { lang }), o => { r += o.t || ''; }); for (let i = 0; i < t.length; i += 7) m.ajouter({ t: t.slice(i, i + 7) }); m.finir(); return r; },
  preche: async (t, lang) => (await prend('p' + lang, { lang, connu })).proteger(t).texte,
  pdf: async (t, lang) => (await prend('d' + lang, { lang, cadres: true, connu })).proteger(t).texte,
  ancienne: async (t, lang) => nav.proteger(t, { lang, avis: await avisDe(lang) }).texte      // dans le navigateur : ni recueils, ni serveur
};
export async function mesurer(part = 0, parts = 1) {
  const L = lot03b(), attendu = readFileSync(new URL('../../docs/science/coran-03b/lot-03b.sha256', import.meta.url), 'utf8').split('\n')[1].split(' ')[0];
  if (createHash('sha256').update(JSON.stringify(L)).digest('hex') !== attendu) throw new Error('le lot 03B a changé');
  const R = []; for (const [i, x] of L.entries()) if (i % parts === part) { const t = await PASSER[x.parcours](x.texte, x.lang); R.push({ id: x.id, type: x.type, lang: x.lang, parcours: x.parcours, longueur: x.longueur, attendu: x.attendu, livre: x.livre, bon: x.attendu === 'laisser' || x.attendu === 'expertise' ? t === x.texte : !t.includes(x.passage) }); }
  return R;
}
if (process.argv[1]?.endsWith('mesurer-03b.mjs')) { const [a, b] = (process.argv[2] || '0/1').split('/').map(Number); process.stdout.write(JSON.stringify(await mesurer(a, b))); }
