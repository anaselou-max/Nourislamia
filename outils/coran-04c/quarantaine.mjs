// quarantaine.mjs — CORAN 04C, PROTOTYPE, branché à rien. Avant de donner un tafsir à l'IA, remplace les 87 citations à copie fautive par leur référence. L'ouvrage affiché ne change jamais.
import { pourIA } from '../coran-citations/prototype/citations.mjs'; import { treize } from './signaux.mjs';
const T = treize();
/** fichier : « sadi/ar/014.json.gz » ; texte : contenu décompressé. Rend le texte à transmettre et les numéros retirés. */
export function pourIA87(fichier, texte) { const a = pourIA(fichier, texte), R = []; let t = a.texte; for (const x of T) if (fichier === `${x.livre}/ar/${x.fichier}` && t.includes(x.brut)) { t = t.split(x.brut).join(`citation non transmise, voir [[${x.v}]]`); R.push(x.id); } return { texte: t, retirees: [...a.retirees, ...R] }; }
