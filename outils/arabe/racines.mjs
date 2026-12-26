// outils/arabe/racines.mjs — Range les mots du dictionnaire par racine, d'après le champ « r » de chaque fiche. N'invente rien.
// À relancer après outils/arabe/dictionnaire.py : node outils/arabe/racines.mjs
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const D = new URL('../../assets/arabe/dico/', import.meta.url), par = new Map();
for (const f of readdirSync(new URL('fiches/', D)).sort()) for (const [id, e] of Object.entries(JSON.parse(readFileSync(new URL('fiches/' + f, D))))) if (/^[ء-ي]( [ء-ي]){2,4}$/.test(e.r || '')) par.set(e.r, [...(par.get(e.r) || []), id]);
rmSync(new URL('racines/', D), { recursive: true, force: true }); mkdirSync(new URL('racines/', D)); const lettres = {}, tri = new Intl.Collator('ar').compare;
for (const [r, l] of [...par].sort((a, b) => tri(a[0], b[0]))) if (l.length > 1) (lettres[r[0]] ||= {})[r] = l.sort((a, b) => a.length - b.length || tri(a, b));      // une famille a au moins deux mots
for (const [c, o] of Object.entries(lettres)) writeFileSync(new URL(`racines/${c.codePointAt(0).toString(16)}.json`, D), JSON.stringify(o));
writeFileSync(new URL('racines/index.json', D), JSON.stringify(Object.fromEntries(Object.entries(lettres).sort((a, b) => tri(a[0], b[0])).map(([c, o]) => [c, Object.keys(o).length]))));
console.log(Object.values(lettres).reduce((n, o) => n + Object.keys(o).length, 0), 'racines');
