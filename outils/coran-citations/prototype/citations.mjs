// citations.mjs — CORAN 04, PROTOTYPE, branché à rien. Montre une citation d'un livre ancien sans la confondre avec le verset du mushaf, et sans la corriger.
// Quatre choses restent séparées : A le texte de l'ouvrage (jamais modifié), B la citation repérée dans ce texte, C le verset de Hafs (lu dans le corpus protégé), D l'indication documentaire (registre CORAN 04).
import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const ICI = new URL('../../../', import.meta.url), lire = f => readFileSync(new URL(f, ICI)), sha = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
export const STATUTS = { conforme: 'Conforme au mushaf', graphie: 'Orthographe de l’ouvrage', partielle: 'Partie de verset', verifier: 'Formulation à vérifier', variante: 'Variante signalée par une source', ecart: 'Écart confirmé dans la source numérique' };
// 15 (fausse correspondance) : ce n'est pas une citation du Coran, donc rien. Toute catégorie inconnue : rien, jamais une supposition.
const DE = { 1: 'conforme', 2: 'partielle', 3: 'graphie', 5: 'graphie', 6: 'graphie', 4: 'verifier', 7: 'verifier', 9: 'verifier', 10: 'verifier', 11: 'verifier', 16: 'verifier', 8: 'variante', 12: 'ecart', 13: 'ecart', 14: 'ecart' };
export const VISIBLE = new Set(['verifier', 'variante', 'ecart']);      // les trois autres ne posent aucun signe : pas d'avertissement inutile
export const EXPLICATION = { verifier: 'L’ouvrage cite ce verset avec d’autres mots, ou y mêle les siens. Ce n’est pas forcément une erreur.', variante: 'Une source sérieuse rapporte cette forme comme une lecture. Seul un spécialiste des lectures peut en juger.', ecart: 'La copie numérique de ce livre porte ici un mot différent. L’ouvrage imprimé n’a pas été consulté. Le texte est laissé tel quel.' };
export const registre = JSON.parse(lire('docs/science/coran-04/registre-2422.json')), PAR = new Map(); for (const l of registre) (PAR.get(l.fichier) || PAR.set(l.fichier, []).get(l.fichier)).push(l);
/** fichier : « tabari/ar/003.json.gz ». Rend les citations du registre qui s'y trouvent encore, à l'empreinte près ; un texte qui a bougé ne reçoit aucun statut. */
export function citations(fichier, texte = gunzipSync(lire('assets/livres/' + fichier)).toString()) {
  const U = [...texte]; return (PAR.get(fichier) || []).flatMap(l => { const a = +l.position + 1, z = a + +l.longueur - 2, t = U.slice(a, z).join(''), s = DE[l.categorie]; return s && sha(t) === l.empreinte_du_passage ? [{ id: l.identifiant, debut: a, fin: z, citation: t, statut: s, visible: VISIBLE.has(s), titre: STATUTS[s], explication: EXPLICATION[s] || '', verset: l.reference_supposee }] : []; });
}
let V; const corpus = () => { if (V) return V; V = new Map(); let s = 0, m = []; for (let i = 1; i < 32; i++) for (const p of JSON.parse(lire(`assets/coran/texte/${String(i).padStart(2, '0')}.json`))) for (const l of p) { if (l[0] === '#') s++; else if (l !== '*') for (const w of l.split(' ')) if (/^[٠-٩]+$/.test(w)) { V.set(`${s}:${[...w].map(c => c.charCodeAt(0) - 1632).join('')}`, m.join(' ')); m = []; } else if (w !== '۞') m.push(w); } return V; };
/** C : le verset du mushaf protégé, pour une référence « 7:204 » ou « 2:3–2:5 ». Rien s'il n'existe pas. */
export const hafs = ref => { const [a, b = a] = ref.split('–'), K = [...corpus().keys()], i = K.indexOf(a), j = K.indexOf(b); return i < 0 || j < 0 ? null : (j < i ? [b, a] : K.slice(i, j + 1)).map(k => [k, corpus().get(k)]); };
// ── Quarantaine pour l'IA ── seules les citations à erreur démontrée partent ; le reste de l'ouvrage est transmis entier.
export const QUARANTAINE = registre.filter(l => ['12', '13', '14'].includes(String(l.categorie)));
export function pourIA(fichier, texte) { const U = [...texte], L = citations(fichier, texte).filter(c => c.statut === 'ecart').sort((a, b) => b.debut - a.debut); for (const c of L) U.splice(c.debut, c.fin - c.debut, `citation non transmise, voir [[${c.verset.split('–')[0]}]]`); return { texte: U.join(''), retirees: L.map(c => c.id) }; }
// ── Renvoi au livre ── une phrase bloquée qui se trouve mot pour mot dans un ouvrage n'est pas réaffichée : le lecteur reçoit le chemin pour la lire à sa place.
export const renvoi = (nom, repere) => `[Phrase non affichée ici. Elle se lit dans l’ouvrage : ${nom}, ${repere}.]`;
