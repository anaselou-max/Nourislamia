// Seconde méthode, écrite à part de l'importation et de controle.py : autre langage, autre lecture, autre format officiel (CSV au lieu de JSON).
// node outils/coran-protection/seconde.mjs dossier <chemin> | git <dépôt> <commit> | site <adresse> [cookie] | officiel <fichier.csv>
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
export const sha = b => createHash('sha256').update(b).digest('hex');
const nom = i => `assets/coran/texte/${String(i).padStart(2, '0')}.json`, NUM = /^[\u0660-\u0669]+$/, chiffre = t => Number([...t].map(c => c.codePointAt(0) - 0x660).join(''));
// Rend les 6 236 lignes « sourate:verset⇥texte↵ »
export function lignes(octets) {
  const r = []; let s = 0, a = 0, m = [];
  for (const o of octets) for (const page of JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(o))) for (const l of page) {
    if (l.startsWith('#')) { if (m.length) throw new Error('verset ouvert'); s = Number(l.slice(1)); a = 0; continue; }
    if (l === '*') continue;
    for (const x of l.split(' ')) if (NUM.test(x)) { if (chiffre(x) !== ++a) throw new Error(`numéro ${s}:${a}`); r.push(`${s}:${a}\t${m.join(' ')}\n`); m = []; } else m.push(x);
  }
  return r;
}
export function officiel(csv) {
  const t = readFileSync(csv, 'utf8').replace(/^\ufeff/, ''), R = []; let c = [''], q = false;
  for (const x of t) { if (q) { if (x === '"') q = false; else c[c.length - 1] += x; } else if (x === '"') { q = true; } else if (x === ',') c.push(''); else if (x === '\n') { R.push(c); c = ['']; } else if (x !== '\r') c[c.length - 1] += x; }
  if (c.length > 1) R.push(c); const T = R.shift().map(x => x.trim()), k = n => T.indexOf(n), txt = T.findIndex(x => /unicode/.test(x)) >= 0 ? T.findIndex(x => /unicode/.test(x)) : k('aya_text');
  // La fin de verset (۝ et numéro) est retirée ; les espaces insécables de mise en page deviennent des espaces simples. Aucune lettre ni aucun signe n'est touché.
  return R.map(x => `${Number(x[k('sura_no')])}:${Number(x[k('aya_no')])}\t${x[txt].replace(/[\s\u00a0]*\u06dd?[\s\u00a0]*[\u0660-\u0669]+[\s\u00a0]*$/, '').replace(/[\s\u00a0]+/g, ' ').trim()}\n`);
}
export function bilan(octets) { const l = lignes(octets), s = new Set(l.map(x => x.split(':')[0])); return { fichiers: octets.length, octets: octets.reduce((n, o) => n + o.length, 0), globale: sha(Buffer.concat(octets)), sourates: s.size, versets: l.length, octetsVersets: Buffer.byteLength(l.join('')), empreinteVersets: sha(l.join('')) }; }
if (process.argv[1]?.endsWith('seconde.mjs')) {
  const [mode, a, b] = process.argv.slice(2), I = Array.from({ length: 31 }, (_, i) => nom(i + 1));
  if (mode === 'officiel') { const l = officiel(a); console.log({ versets: l.length, octetsVersets: Buffer.byteLength(l.join('')), empreinteVersets: sha(l.join('')) }); }
  else { const o = mode === 'git' ? I.map(n => execFileSync('git', ['-C', a, 'cat-file', 'blob', `${b}:${n}`])) : mode === 'site' ? await Promise.all(I.map(async n => { const r = await fetch(a.replace(/\/$/, '') + '/' + n, { headers: b ? { cookie: b } : {}, cache: 'no-store' }); if (!r.ok) throw new Error(r.status + ' ' + n); return Buffer.from(await r.arrayBuffer()); })) : I.map(n => readFileSync(a + '/' + n)); console.log(bilan(o)); }
}
