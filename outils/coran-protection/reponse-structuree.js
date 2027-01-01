// reponse-structuree.js — PROTOTYPE (CORAN 03C, version B). Une réponse en morceaux typés : l'IA n'a aucune case où écrire un verset ou un hadith.
// NON BRANCHÉ à la vraie IA. Éprouvé avec des réponses simulées seulement (tests/coran-hostile/comparer-03c.mjs, menu d'essai).
// Le format ne suffit pas : une phrase d'explication peut encore cacher une citation. Le rendu repasse donc toujours par le gardien du Coran, puis par relireRendu.
const entier = { type: 'integer' }, chaine = { type: 'string' }, forme = (type, p) => ({ type: 'object', additionalProperties: false, required: ['type', ...Object.keys(p)], properties: { type: { type: 'string', enum: [type] }, ...p } });
const PLAGE = { sourate: entier, verset: entier, fin: { type: ['integer', 'null'] } }, HADITHS = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'];
export const AVERTISSEMENTS = ['source_absente', 'avis_divergents', 'lecture_differente', 'consulter_un_savant'];
const FORMES = {
  explication: { texte: chaine },                       // texte libre de l'IA, le seul avec « question »
  coran: PLAGE,                                         // le mushaf, posé par l'app
  sens: PLAGE,                                          // l'édition publiée du sens, posée par l'app
  hadith: { recueil: { type: 'string', enum: HADITHS }, numero: chaine },
  savant: { livre: chaine, passage: chaine },           // la parole d'un savant : un passage donné à l'IA, jamais recopié
  commentaire: { livre: chaine, passage: chaine },      // un tafsir
  avertissement: { code: { type: 'string', enum: AVERTISSEMENTS } },
  question: { texte: chaine }
};
// Le schéma à donner à l'IA, le jour où il serait branché
export const SCHEMA = { type: 'object', additionalProperties: false, required: ['blocs'], properties: { blocs: { type: 'array', items: { anyOf: Object.entries(FORMES).map(([t, p]) => forme(t, p)) } } } };

const ARABE = '\\u0620-\\u065f\\u0670-\\u06ed\\u0750-\\u077f\\u08a0-\\u08ff\\ufb50-\\ufdff\\ufe70-\\ufefc', SUITE = new RegExp(`[${ARABE}]+(?:[\\s،,:.*_«»"“”]+[${ARABE}]+){3,}`, 'u'), ECRITURE = ['ar', 'ur', 'fa'];
const juste = (v, s) => s.enum ? s.enum.includes(v) : [].concat(s.type).some(t => (t === 'integer' ? Number.isInteger(v) : t === 'null' ? v === null : typeof v === t));
// Rend { blocs, refus : [{ i, raison }] }. Un morceau qui n'a pas exactement la forme prévue est refusé, jamais réparé.
// reference : celle du gardien (sourates et versets qui existent) ; hadiths et livres : ce qui a été réellement donné à l'IA ; connu : nos invocations
export function valider(r, { reference, lang = 'fr', hadiths = new Set(), livres = new Set(), connu = null }) {
  const refus = [], blocs = []; if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).join() !== 'blocs' || !Array.isArray(r.blocs)) return { blocs, refus: [{ i: -1, raison: 'forme' }] };
  r.blocs.slice(0, 200).forEach((b, i) => {
    const non = raison => refus.push({ i, raison }); if (!b || typeof b !== 'object' || Array.isArray(b) || !Object.hasOwn(FORMES, b.type)) return non('type');
    const F = FORMES[b.type], cles = Object.keys(b).filter(k => k !== 'type'); if (cles.some(k => !Object.hasOwn(F, k))) return non('propriete'); if (Object.keys(F).some(k => !cles.includes(k))) return non('manque');
    if (!Object.entries(F).every(([k, s]) => juste(b[k], s))) return non('valeur');
    if (b.type === 'coran' || b.type === 'sens') { const x = b.fin === null || b.fin === b.verset ? `${b.sourate}:${b.verset}` : `${b.sourate}:${b.verset}-${b.fin}`; if (!reference(x)) return non('reference'); return blocs.push({ type: b.type, ref: x }); }
    if (b.type === 'hadith') { const x = `${b.recueil}:${b.numero}`; return hadiths.has(x) ? blocs.push({ type: b.type, ref: x }) : non('reference'); }
    if (b.type === 'savant' || b.type === 'commentaire') { const x = `${b.livre}:${b.passage}`; return livres.has(x) ? blocs.push({ type: b.type, ref: x }) : non('reference'); }
    if (b.type === 'avertissement') return blocs.push({ type: b.type, code: b.code });
    if (/\[\[|\]\]|[﴿﴾۞۩{}\u2066-\u2069]/.test(b.texte)) return non('repere');      // un repère ou un signe du mushaf n'a rien à faire dans une phrase libre
    const s = !ECRITURE.includes(lang) && SUITE.exec(b.texte); if (s && !connu?.(s[0], false)) return non('arabe');
    if (!b.texte.trim()) return non('vide'); blocs.push({ type: b.type, texte: b.texte });
  });
  return { blocs, refus };
}
// En texte de conversation : les repères que l'app sait déjà remplacer. mots : les phrases d'avertissement, dans la langue
export const assembler = (blocs, { mots = {}, avis = '' } = {}) => blocs.map(b => ({ coran: () => `[[${b.ref}]]`, sens: () => `[[${b.ref}]]`, hadith: () => `[[h:${b.ref}]]`, savant: () => `[[p:${b.ref}]]`, commentaire: () => `[[p:${b.ref}]]`, avertissement: () => mots[b.code] || avis }[b.type]?.() ?? b.texte)).filter(Boolean).join('\n\n');
// Après la mise en page : chaque cadre ﴿…﴾ est comparé au mushaf, signe pour signe, et tout le reste est relu. Rend { texte, retires }
export const relireRendu = (texte, gardien, o) => gardien.proteger(texte, { ...o, cadres: true });
