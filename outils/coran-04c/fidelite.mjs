// fidelite.mjs — compétence 06, v1. Une affirmation dit-elle d'où elle vient ? Prototype, sans IA. Ne juge jamais l'authenticité d'un récit ni la valeur d'un avis.
// Le Coran lui-même reste contrôlé par coran-garde.js, non modifié. Ici on signale seulement : arabe voyellé hors repère, source non remise, affirmation attribuée sans source.
const VOYELLES = /[\u064b-\u0652\u0670]/g;
/** Vrai si la ligne porte une longue suite d'arabe entièrement voyellé, sans repère : peut-être un verset recopié. C'est un doute, la protection publiée tranche. */
export const sansVersets = t => (t.match(/[\u0621-\u0652\u0670\u0671 ]{25,}/g) || []).some(s => (s.match(VOYELLES) || []).length / s.replace(/[\s\u064b-\u0652\u0670]/g, '').length > 0.75);
const DIT = /(?<!\p{L})(?:selon|d’après|a dit|rapporte|according to|said|reported|قال|روى|عن)(?!\p{L})/u, PROPHETE = /(?<!\p{L})(?:le prophète|the prophet|النبي|رسول الله)(?!\p{L})/iu;
/** sources : repères réellement remis à l'IA. Rend des signalements, jamais un verdict religieux. */
export function fidelite(lignes, sources = null) {
  const S = []; lignes.forEach((t, i) => { const R = [...t.matchAll(/\[\[([^\]]+)\]\]/g)].map(m => m[1]); if (sansVersets(t)) S.push({ ligne: i, signal: 'arabe voyellé hors repère' }); if (sources) for (const r of R) if (!sources.has(r)) S.push({ ligne: i, signal: 'source jamais remise', repere: r });
    const v = lignes.slice(i, i + 3).concat(lignes.slice(Math.max(0, i - 1), i)).join(' '); if (PROPHETE.test(t) && DIT.test(t.toLowerCase()) && !/\[\[|sunnah\.com/.test(v)) S.push({ ligne: i, signal: 'parole attribuée au Prophète sans repère voisin' }); });
  return S;
}
