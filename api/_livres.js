// api/_livres.js — Les passages de la bibliothèque donnés à Nour. Les livres ne sont pas dans la fonction : elle lit seulement les blocs utiles,
// sur le site lui-même, et vérifie leur empreinte. Un livre ou un passage retiré n'est ni donné, ni cité.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { creerFonds, textesDe } from '../livres-donnees.js';
import { lire, N } from './_langues.js';
import { gardien } from './_coran.js';

const TROIS = ['mukhtasar', 'sadi', 'ibnkathir'], MAX_VERSETS = 5, LONG = 1500;      // registre.json dit « transmis » pour ces trois tafsirs
// L'adresse vient de Vercel, jamais de la demande : personne ne peut faire lire un autre site au serveur
const adresse = () => { const h = process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL; return h && 'https://' + h + '/'; };
// NOUR_SANS=mukhtasar : ce livre n'est plus transmis à l'IA (droit à confirmer). Sans ce réglage, rien ne change ; les lecteurs, eux, le lisent toujours.
export const pourNour = (env = process.env) => TROIS.filter(id => !String(env.NOUR_SANS || '').split(/[\s,]+/).includes(id));
let fonds; const passe = { cookie: '' };
export const unFonds = () => (fonds ||= (async () => {
  const [registre, { retires }] = await Promise.all([lire('assets/livres/registre.json'), lire('assets/livres/retraits.json')]);
  const f = creerFonds({ registre, max: 40, lireOctets: async chemin => {
    const [fichier, v] = chemin.split('?v='), site = adresse(); let o;
    if (!site) o = await readFile(join(process.cwd(), fichier));
    else { const r = await fetch(site + chemin, { headers: passe.cookie ? { cookie: passe.cookie } : {}, redirect: 'error', signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error('livre ' + r.status); o = Buffer.from(await r.arrayBuffer()); }
    if (!/\/index\.json\.gz$/.test(fichier) && createHash('sha256').update(gunzipSync(o)).digest('hex').slice(0, 12) !== v) throw new Error('empreinte ' + fichier);
    return o;
  } });
  f.retires = new Set(retires); return f;
})().catch(e => { fonds = null; throw e; }));
// Une version d'essai est protégée : le serveur y entre avec le laissez-passer du lecteur, et seulement là
export const laisserPasser = req => { if (process.env.VERCEL_ENV === 'preview') passe.cookie = /(?:^|;\s*)(_vercel_jwt=[\w.-]+)/.exec(req.headers.cookie || '')?.[1] || passe.cookie; };

const REF = /^(\d{1,3}):(\d{1,3})$/;
export async function versetExiste(ref) { const m = REF.exec(ref); if (!m) return false; const s = (await lire('assets/coran/index.json')).sourates[m[1] - 1]; return !!s && m[2] >= 1 && +m[2] <= s.v; }
export async function passages(versets, lang) {
  const { elider } = await gardien({ lang }), POUR_NOUR = pourNour(), f = await unFonds(), P = new Map(), bons = []; for (const v of versets) { const r = v.replace(/\s/g, ''); if (bons.length < MAX_VERSETS && !bons.includes(r) && await versetExiste(r)) bons.push(r); }
  await Promise.all(bons.flatMap(v => POUR_NOUR.filter(id => f.registre.editions[id] && !f.retires.has(id) && !f.retires.has(`${id}/${v}`)).map(async id => {
    const e = f.registre.editions[id], l = e.l[lang] ? lang : 'ar', p = await f.trouver(id, v); if (!p) return;
    let [s] = await f.tranche(id, l, p.i, p.i + 1); if (l !== 'ar' && !textesDe(s).length) [s] = await f.tranche(id, 'ar', p.i, p.i + 1);      // expliqué avec un autre verset dans cette langue : l'original
    const t = elider(textesDe(s).join('\n')).texte; if (t) P.set(`${id}/${v}`, { nom: e.nom, t: t.length > LONG ? t.slice(0, LONG) + ' […]' : t });
  })));
  return new Map(bons.flatMap(v => POUR_NOUR.map(id => `${id}/${v}`)).filter(k => P.has(k)).map(k => [k, P.get(k)]));
}
export const fichesLivres = P => [...P].map(([k, p]) => `[[p:${k.replace('/', ':')}]] ${p.nom}, sur ${k.split('/')[1]} : ${p.t}`).join('\n\n');
// Une réponse à traduire revient de la page : ses passages doivent exister eux aussi
export async function connusLivres(s) {
  const r = await lire('assets/livres/registre.json'), { retires } = await lire('assets/livres/retraits.json'), P = new Map();
  for (const [, id, v] of s.matchAll(/\[\[p:([a-z]+):(\d+:\d+)\]\]/g)) if (TROIS.includes(id) && !retires.includes(id) && !retires.includes(`${id}/${v}`) && await versetExiste(v)) P.set(`${id}/${v}`, { nom: r.editions[id].nom });
  return P;
}
const noms = new Map();
export async function reference(k, p, lang) {
  const [id, v] = k.split('/'), c = N.disponible('mots', lang); if (!noms.has(c)) noms.set(c, lire(`contenus/${c}.json`).then(x => x.noms || {}, () => ({})));
  const e = (await lire('assets/livres/registre.json')).editions[id], nom = lang === 'ar' ? e.ar : (await noms.get(c))[p.nom] || e.t; return `\u2068(${nom}, ${N.chiffres(lang, v)})\u2069 (nour:${id}/${v})`;
}
