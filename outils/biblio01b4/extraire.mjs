// Une seule fois : met de côté, entiers, les degrés du fournisseur avant que les fichiers publics soient triés, avec l'empreinte du texte de chaque récit.
// Usage : node outils/biblio01b4/extraire.mjs <dépôt à l'état 14d2738>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const A = process.argv[2].replace(/\/?$/, '/'), S = new URL('../bibliotheque/sources/', import.meta.url), J = f => JSON.parse(gunzipSync(readFileSync(f))), W = (n, o) => writeFileSync(new URL(n, S), gzipSync(JSON.stringify(o), { level: 9 }));
const { texte } = await import('../bibliotheque/texte-degres.mjs'); let t = 0;
for (const b of ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah']) { const d = {}, x = {}; for (const f of readdirSync(`${A}assets/livres/${b}/ar`).sort()) for (const s of J(`${A}assets/livres/${b}/ar/${f}`)) if (s[1] === 'h') { x[s[0]] = texte(s); if (s[5]?.length) { d[s[0]] = s[5]; t += s[5].length; } } W(`degres-${b}.json.gz`, d); W(`textes-${b}.json.gz`, x); }
W('degres-imam.json.gz', Object.fromEntries(J(A + 'assets/imam/hadiths.json.gz').filter(h => h.g.length).map(h => [h.i, h.g]))); console.log(t, 'degrés gardés');
