// Ce que l'app affiche vraiment, ligne par ligne : les fichiers servis passent par la fonction du lecteur (jugements), pas par un calcul à part.
// Usage : node outils/biblio01b2/affichage.mjs <sortie.json>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { jugements, statut } from '../../attributions-hadith.js';
const R = new URL('../../', import.meta.url), L = [];
const SRC = b => JSON.parse(gunzipSync(readFileSync(new URL(`outils/bibliotheque/sources/degres-${b}.json.gz`, R))));      // d : l'original du fournisseur ; avis : le fichier public
for (const b of ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah']) { const src = SRC(b); for (const f of readdirSync(new URL(`assets/livres/${b}/ar`, R)).sort()) for (const s of JSON.parse(gunzipSync(readFileSync(new URL(`assets/livres/${b}/ar/${f}`, R))))) {
  if (!src[s[0]]) { if (s.length > 3) L.push({ b, n: s[0], vide: 1 }); continue; }
  const j = jugements(`${b}:${s[0]}`, s[5], s[6]); L.push({ b, n: s[0], d: src[s[0]].map(x => [x[0], x[1], statut(`${b}:${s[0]}`, x[0])]), avis: j.avis.map(a => [a.nom, a.degre, a.probable ? 1 : 0, a.reserve ? 1 : 0]), contraire: j.contraire, divergence: j.divergence });
} }
writeFileSync(process.argv[2], JSON.stringify(L)); console.log(L.length, 'textes');
