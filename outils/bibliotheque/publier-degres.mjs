// publier-degres.mjs — Des degrés tels que le fournisseur les donne à ceux que le site distribue.
//   sources/          tout ce que le fournisseur a écrit, erreurs comprises : jamais servi, jamais corrigé
//   assets/livres, assets/imam   seulement les degrés affichables, chacun avec sa prudence (« probable », « reserve »)
// Usage : node outils/bibliotheque/publier-degres.mjs [--verifier | --remplir | --accepter] [--rapport <fichier.csv>] [recueil…]
//   --verifier   ne change rien ; sort en erreur si un fichier public ne correspond pas aux sources et à la table des attributions
//   --remplir    après un import, qui n'écrit plus de degrés lui-même : les pose sur les textes reconnus, et s'arrête sur tout le reste
//   sans option  compare d'abord : la moindre différence arrête tout et s'affiche ; --accepter l'écrit, après lecture humaine
// Contrôle par programme : il ne juge aucun hadith.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { nue, texte } from './texte-degres.mjs';
import { jugements, reserve, statut } from '../../attributions-hadith.js';
const R = fileURLToPath(new URL('../../', import.meta.url)), S = R + 'outils/bibliotheque/sources/', args = process.argv.slice(2), a = x => args.includes(x), RAP = a('--rapport') ? args[args.indexOf('--rapport') + 1] : '';
const TOUS = ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah'], choix = args.filter(x => TOUS.includes(x)), recueils = choix.length ? choix : TOUS;
const gz = f => JSON.parse(gunzipSync(readFileSync(f))), octets = o => Buffer.from(JSON.stringify(o)), sha = (b, n = 12) => createHash('sha256').update(b).digest('hex').slice(0, n), ecarts = [];
const dire = (ref, quoi, avant, apres) => ecarts.push([ref, quoi, avant, apres].map(x => typeof x === 'string' ? x : JSON.stringify(x ?? '')));

// Ce qui part sur le site : les avis affichables ; [n avis cachés, l'un va dans un autre sens] quand il y en a
export const public_ = (ref, brut) => { const j = jugements(ref, brut); return { g: j.avis.map(x => [x.nom, x.degre, ...(x.probable || x.reserve ? [[x.probable && 'probable', x.reserve && 'reserve'].filter(Boolean).join(' ')] : [])]), c: j.ecartes ? [j.ecartes, j.contraire ? 1 : 0] : null }; };
const ecrire = [];
for (const b of recueils) {
  const D = `${R}assets/livres/${b}/`, brut = gz(`${S}degres-${b}.json.gz`), T = gz(`${S}textes-${b}.json.gz`), ix = gz(D + 'index.json.gz'), hs = [], vus = new Set();
  for (const [i, f] of readdirSync(D + 'ar').sort().entries()) {
    const avant = gunzipSync(readFileSync(`${D}ar/${f}`)), l = JSON.parse(avant); if (sha(avant) !== ix.blocs.ar[i]) dire(`${b}:bloc ${i} `, 'le fichier ne correspond plus à son empreinte', '', '');
    for (const s of l) { if (s[1] !== 'h') continue; const ref = `${b}:${s[0]}`, o = brut[s[0]], v = o ? public_(ref, o) : { g: [], c: null }; vus.add(s[0]);
      if (T[s[0]] !== texte(s)) dire(ref, 'texte ou chaîne changés sous ce numéro : le degré ne le suit pas', T[s[0]] || 'inconnu', texte(s));
      if (!(a('--remplir') && s[5] === undefined) && (JSON.stringify(s[5] || []) !== JSON.stringify(v.g) || JSON.stringify(s[6] || null) !== JSON.stringify(v.c))) dire(ref, 'degré', [s[5] || [], s[6] || null], [v.g, v.c]);
      s.length = 5; if (o) { s.push(v.g); if (v.c) s.push(v.c); } }
    const o = octets(l); hs.push(sha(o, 64)); ecrire.push(() => { if (!o.equals(avant)) writeFileSync(`${D}ar/${f}`, gzipSync(o, { level: 9 })); });
  }
  for (const k of Object.keys(brut)) if (!vus.has(k)) dire(`${b}:${k}`, 'degré sans texte dans le livre', brut[k], '');
  for (const k of Object.keys(T)) if (!vus.has(k)) dire(`${b}:${k}`, 'texte disparu', '', '');
  ecrire.push(() => { ix.blocs.ar = hs.map(x => x.slice(0, 12)); const o = octets(ix); writeFileSync(D + 'index.json.gz', gzipSync(o, { level: 9 }));
    // L'empreinte du livre change partout où elle est écrite : le navigateur oublie alors les anciens fichiers
    const vieille = JSON.parse(readFileSync(R + 'assets/livres/imports.json'))[b].empreinte, neuve = sha(Buffer.concat([Buffer.from(hs.join('')), o]), 64);
    if (vieille !== neuve) for (const f of ['assets/livres/imports.json', 'assets/livres/registre.json', 'docs/bibliotheque/inventaire.json', 'docs/bibliotheque/inventaire.csv']) if (existsSync(R + f)) { const t = readFileSync(R + f, 'utf8'), n = t.replaceAll(vieille, neuve).replaceAll(vieille.slice(0, 12), neuve.slice(0, 12)); if (n !== t) writeFileSync(R + f, n); } });
}
// Le recueil que lit l'IA : mêmes degrés ; sans avis d'al-Albani établi, le hadith porte la marque m et ne lui est jamais donné
if (!choix.length) {
  const F = R + 'assets/imam/hadiths.json.gz', src = gz(S + 'degres-imam.json.gz'), avant = gunzipSync(readFileSync(F)), l = JSON.parse(avant), textes = {}; for (const b of [...TOUS, 'bukhari', 'muslim']) for (const f of existsSync(`${R}assets/livres/${b}/ar`) ? readdirSync(`${R}assets/livres/${b}/ar`) : []) for (const s of gz(`${R}assets/livres/${b}/ar/${f}`)) if (s[1] === 'h') for (const n of String(s[0]).split('~')[0].split(',')) (textes[`${b}:${n}`] ||= []).push(s);
  const suites = m => new Set(m.slice(2).map((x, i) => m[i] + ' ' + m[i + 1] + ' ' + x));
  for (const h of l) { if (/^(bukhari|muslim):/.test(h.i)) { if (h.g.length) dire('ia:' + h.i, 'degré ajouté à un recueil qui n’en porte pas', h.g, []); } else {
      const o = src[h.i], v = o ? public_(h.i, o) : { g: [] }, m = !v.g.some(x => x[0] === 'Al-Albani') || reserve(h.i) || statut(h.i, 'Al-Albani') !== 'A';
      if (!(a('--remplir') && !h.g.length) && JSON.stringify(h.g) !== JSON.stringify(v.g)) dire('ia:' + h.i, 'degré', h.g, v.g); if (m && !h.m && !(a('--remplir') && !h.g.length)) dire('ia:' + h.i, 'donné à l’IA sans jugement établi', '', 'retiré'); h.g = v.g; if (m) h.m = 1; }
    const q = suites(nue(h.t)), lus = textes[h.i]; if (lus && q.size) { const [p, pp] = lus.map(s => { const t = suites(nue(s.slice(2, 5).filter(x => typeof x === 'string').join(' '))); return [...q].filter(x => t.has(x)).length / q.size; }); if (p < .6 && !h.m) { dire('ia:' + h.i, 'donné à l’IA, mais le livre ouvre un autre récit sous ce numéro', p.toFixed(2), pp?.toFixed(2)); h.m = 1; } } }
  const o = octets(l); ecrire.push(() => { if (!o.equals(avant)) writeFileSync(F, gzipSync(o, { level: 9 })); });
}
if (RAP) writeFileSync(RAP, '\ufeff' + [['reference', 'difference', 'fichier_public', 'attendu'], ...ecarts].map(l => l.map(x => `"${x.replace(/"/g, '""')}"`).join(',')).join('\n') + '\n');
for (const e of ecarts.slice(0, a('--verifier') || !a('--accepter') ? 40 : 0)) console.log(e.join(' | ').slice(0, 300)); if (ecarts.length > 40) console.log(`… ${ecarts.length} différences`);
if (a('--verifier') || (ecarts.length && !a('--accepter'))) { console.log(ecarts.length ? `ARRÊT : ${ecarts.length} différences à lire. Rien n'a été écrit.` : 'Les fichiers publics correspondent aux sources et aux attributions établies.'); process.exit(ecarts.length ? 1 : 0); }
ecrire.forEach(f => f()); console.log(`${ecarts.length} différences acceptées et écrites.`);
