// api/_livres.js — Les passages de la bibliothèque donnés à Nour. Les livres de Nour sont joints à la fonction (vercel.json) : elle lit seulement les blocs utiles,
// sur son disque, et vérifie leur empreinte. Un livre qui n'est pas joint se lit sur le site lui-même. Un livre ou un passage retiré n'est ni donné, ni cité.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { creerFonds, textesDe } from '../livres-donnees.js';
import { lire, N } from './_langues.js';
import { incertain, transmissible } from './_droits.js';
import { demande, pliee, radical } from './_arabe.js';

const TROIS = ['mukhtasar', 'sadi', 'ibnkathir'], MAX_VERSETS = 5, LONG = 1500;      // registre.json dit « transmis » pour ces trois tafsirs
// L'adresse vient de Vercel, jamais de la demande : personne ne peut faire lire un autre site au serveur
const adresse = () => { const h = process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL; return h && 'https://' + h + '/'; };
// NOUR_SANS=mukhtasar : ce livre n'est plus transmis à l'IA (droit à confirmer). Sans ce réglage, rien ne change ; les lecteurs, eux, le lisent toujours.
export const pourNour = (env = process.env) => TROIS.filter(id => !String(env.NOUR_SANS || '').split(/[\s,]+/).includes(id));
let fonds; export const lectures = { disque: 0, site: 0 }; const passe = { cookie: '' };
export const unFonds = () => (fonds ||= (async () => {
  const [registre, { retires }] = await Promise.all([lire('assets/livres/registre.json'), lire('assets/livres/retraits.json')]);
  const f = creerFonds({ registre, max: 40, lireOctets: async chemin => {
    const [fichier, v] = chemin.split('?v='), site = adresse(); let o = await readFile(join(process.cwd(), fichier)).catch(e => { if (!site) throw e; return null; });      // sans passer par le réseau : une version d'essai protégée renvoyait une page de connexion à la place des tafsirs (essais du 29/12/2026)
    lectures[o ? 'disque' : 'site']++;
    if (!o) { const r = await fetch(site + chemin, { headers: passe.cookie ? { cookie: passe.cookie } : {}, redirect: 'error', signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error('livre ' + r.status); o = Buffer.from(await r.arrayBuffer()); }
    if (!/\/index\.json\.gz$/.test(fichier) && createHash('sha256').update(gunzipSync(o)).digest('hex').slice(0, 12) !== v) throw new Error('empreinte ' + fichier);
    return o;
  } });
  f.retires = new Set(retires); return f;
})().catch(e => { fonds = null; throw e; }));
// Une version d'essai est protégée : le serveur y entre avec le laissez-passer du lecteur, et seulement là
export const laisserPasser = req => { if (process.env.VERCEL_ENV === 'preview') passe.cookie = /(?:^|;\s*)(_vercel_jwt=[\w.-]+)/.exec(req.headers.cookie || '')?.[1] || passe.cookie; };

// Un repère tel que l'IA ou la page l'écrit, ramené à celui du livre : chiffres arabes, espaces et signes invisibles
export const normaliser = ref => String(ref).replace(/[\s\u2066-\u2069\u200b-\u200f]/g, '').replace(/[\u0660-\u0669\u06f0-\u06f9]/g, c => c.charCodeAt(0) & 15).toLowerCase();
const REF = /^(\d{1,3}):(\d{1,3})$/;
export async function versetExiste(ref) { const m = REF.exec(ref); if (!m) return false; const s = (await lire('assets/coran/index.json')).sourates[m[1] - 1]; return !!s && m[2] >= 1 && +m[2] <= s.v; }
// Un tafsir long se coupe : le début par défaut, ou l'endroit qui parle de la question. La coupe est toujours montrée par […].
export function extrait(t, requetes, max) {
  if (t.length <= max) return t; const G = requetes.map(q => demande(q)).filter(g => g.length); if (!G.length || !/[\u0621-\u064a]/.test(t)) return t.slice(0, max) + ' […]';
  const P = []; for (const m of t.matchAll(/[^\n.؟!]+[.؟!]*[\s\n]*/g)) P.push([m.index, m[0]]); const valeur = P.map(([, x]) => { const s = new Set(pliee(x).split(' ').flatMap(m => [m, '~' + radical(m)])); return Math.max(0, ...G.map(g => g.reduce((n, k) => n + k.poids * (k.a.some(([c]) => s.has(c)) ? 1 : 0), 0) / g.reduce((n, k) => n + k.poids, 0))) ** 2; });
  // La fenêtre la plus riche ; à égalité, la première
  let mieux = [0, 0, -1]; for (let a = 0, b = 0, v = 0; a < P.length; v -= valeur[a++]) { while (b < P.length && P[b][0] + P[b][1].length - P[a][0] <= max) v += valeur[b++]; if (b <= a) { b = a + 1; v = valeur[a]; } if (v > mieux[2] + 1e-9) mieux = [a, b, v]; }
  const d = P[mieux[0]][0], f = mieux[1] < P.length ? P[mieux[1]][0] : t.length; return (d ? '[…] ' : '') + t.slice(d, Math.min(f, d + max)).trim() + (f < t.length ? ' […]' : '');
}
// strict : seulement les livres dont le droit d'usage par une IA est « oui » ; requetes : pour choisir l'endroit utile d'un long passage
export async function passages(versets, lang, { requetes = [], strict = false, long = LONG } = {}) {
  const POUR_NOUR = pourNour(), f = await unFonds(), P = new Map(), bons = []; for (const v of versets) { const r = v.replace(/\s/g, ''); if (bons.length < MAX_VERSETS && !bons.includes(r) && await versetExiste(r)) bons.push(r); }
  const permis = new Set(); for (const id of POUR_NOUR) if (await transmissible(id) && !(strict && await incertain(id))) permis.add(id);      // droits (_droits.js) : un livre écarté reste lisible dans l'app
  await Promise.all(bons.flatMap(v => POUR_NOUR.filter(id => permis.has(id) && f.registre.editions[id] && !f.retires.has(id) && !f.retires.has(`${id}/${v}`)).map(async id => {
    const e = f.registre.editions[id], l = e.l[lang] ? lang : 'ar', p = await f.trouver(id, v); if (!p) return;
    let [s] = await f.tranche(id, l, p.i, p.i + 1); if (l !== 'ar' && !textesDe(s).length) [s] = await f.tranche(id, 'ar', p.i, p.i + 1);      // expliqué avec un autre verset dans cette langue : l'original
    const t = textesDe(s).join('\n'); if (t) P.set(`${id}/${v}`, { nom: e.nom, t: extrait(t, requetes, long), entier: t.length <= long });
  })));
  return new Map(bons.flatMap(v => POUR_NOUR.map(id => `${id}/${v}`)).filter(k => P.has(k)).map(k => [k, P.get(k)]));
}
export const fichesLivres = P => [...P].map(([k, p]) => `[[p:${k.replace('/', ':')}]] ${p.etiquette ? p.etiquette : p.nom + (p.ouvrage ? ` (avis de l'auteur${p.ecole ? `, école ${p.ecole}` : ''}${p.partiel ? ', ouvrage incomplet' : ''})` : `, sur ${k.split('/')[1]}`)} : ${p.montre || p.t}`).join('\n\n');
// Une réponse à traduire revient de la page : ses passages doivent exister eux aussi
export async function connusLivres(s) {
  const r = await lire('assets/livres/registre.json'), { retires } = await lire('assets/livres/retraits.json'), P = new Map();
  const corpus = (await lire('assets/corpus/registre.json')).ouvrages;
  for (const [, id, v] of s.matchAll(/\[\[p:([a-z]+):([\w:~,-]{1,24})\]\]/g)) if (corpus[id]?.connecte && corpus[id].niveaux.generation) { if (!retires.includes(id) && !retires.includes(`${id}/${v}`) && !/^[cl]/.test(v) && (await (await unFonds()).trouver(id, v))?.exact) P.set(`${id}/${v}`, { nom: r.editions[id].t, ouvrage: true }); } else if (TROIS.includes(id) && !retires.includes(id) && !retires.includes(`${id}/${v}`) && await versetExiste(v)) P.set(`${id}/${v}`, { nom: r.editions[id].nom });
  return P;
}
const noms = new Map();
export async function reference(k, p, lang) {
  const [id, v] = k.split('/'), c = N.disponible('mots', lang); if (!noms.has(c)) noms.set(c, lire(`contenus/${c}.json`).then(x => x.noms || {}, () => ({})));
  const e = (await lire('assets/livres/registre.json')).editions[id], nom = lang === 'ar' ? e.ar : (await noms.get(c))[p.nom] || e.t; return `\u2068(${nom}, ${await place(e, v, lang)})\u2069 (nour:${id}/${v})`;
}
// « page » seulement si la transcription donne la page ; sinon « partie, passage », avec les mots déjà employés par le lecteur de livres
async function place(e, v, lang) {
  const m = /^(\d+):(n?)(\d+)/.exec(v); if (!e.k || !m) return N.chiffres(lang, v.split('~')[0]);
  const u = await lire(`assets/livres/textes/${N.disponible('livres', lang)}.json`), s = N.dire(lang, e.pg && !m[2] ? u.tomePage : u.partie, { t: N.chiffres(lang, m[1]), n: N.chiffres(lang, m[3]) }); return /^[A-ZÀ-Þ][a-zß-ÿ]/.test(s) && lang !== 'de' ? s[0].toLowerCase() + s.slice(1) : s;
}
