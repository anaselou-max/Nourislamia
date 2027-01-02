// logique.mjs — compétence 02, v1. Comment la réponse est-elle bâtie ? Plans, suites numérotées, renvois par rang. Prototype, sans IA.
// Ne lit que des marques visibles (titres, numéros, rangs) : elle ne prétend pas comprendre un raisonnement.
import { net } from '../coran-04b/negations.mjs'; import { niveau } from './situations.mjs';
const RANG = [null, /premi(?:er|ère)|(?<!\p{L})first|الأول|الأولى|primer[oa]?|primeir|prim[oa](?!\p{L})|erste|eerste|перв|birinci|pertama|پہل|اول|पहल|প্রথম|ya kwanza|wa kwanza|na farko|ta farko|第一/u, /deuxième|(?<!\p{L})second|الثاني|segund|second[oa]|zweite|tweede|втор|ikinci|kedua|دوسر|دوم|दूसर|দ্বিতীয়|ya pili|wa pili|na biyu|ta biyu|第二/u, /troisième|third|الثالث|tercer|terceir|terz[oa]|dritte|derde|трет|üçüncü|ketiga|تیسر|سوم|तीसर|তৃতীয়|ya tatu|wa tatu|na uku|ta uku|第三/u, /quatrième|fourth|الرابع|cuart|quart[oa]|vierte|vierde|четв[её]рт|dördüncü|keempat|چوتھ|چهارم|चौथ|চতুর্থ|ya nne|wa nne|na huɗu|第四/u];
export function plan(lignes, { ordre: I, R }) {
  const L = [], lier = (de, vers, type, force, raison) => de !== vers && L.push({ de, vers, type, force, raison, par: '02' });
  const frere = i => I.slice(0, R[i].rang).some(j => R[j].titre && niveau(lignes[j]) >= niveau(lignes[i])) || I.slice(0, R[i].rang).some(j => !R[j].titre);
  I.forEach((i, k) => {
    // 1. Un titre disparaît : ce qu'il coiffait glisse sous le titre d'avant. Sans rien avant lui, il manque seulement une étiquette.
    if (R[i].titre) for (let q = k + 1; q < I.length && !(R[I[q]].titre && niveau(lignes[I[q]]) <= niveau(lignes[i])); q++) { const j = I[q]; if (R[j].titre) continue; if (R[j].section === i) { const proche = q === k + 1 || ((R[j].liste || R[j].tableau) && I.slice(k + 1, q).every(z => R[z].liste === R[j].liste && R[z].tableau === R[j].tableau)); lier(j, i, 'titre', proche ? (frere(i) ? 'certaine' : 'probable') : 'inconnue', 'le titre qui donnait son sens à ce passage a disparu'); } }
    // 2. Une étape ou un élément disparaît : la phrase qui suit la liste, et la liste elle-même, parlent d'un tout incomplet
    if (R[i].liste) { let d = k, f = k; while (d && R[I[d - 1]].liste) d--; while (f + 1 < I.length && R[I[f + 1]].liste) f++; const num = /^\s*\d+[.)]/.test(lignes[i]), ap = I[f + 1];
      if (ap !== undefined && !R[ap].titre && !R[ap].digression && num) lier(ap, i, 'étapes', 'probable', 'une étape de la liste a disparu');
      if (num && I[k + 1] !== undefined && R[I[k + 1]].liste) lier(I[k + 1], i, 'étapes', 'probable', 'l’étape précédente a disparu');
      for (let n = 1; n < 5; n++) if (I[d + n - 1] !== undefined && R[I[d + n - 1]].liste) for (const j of I.slice(f + 1)) if (RANG[n].test(net(lignes[j])) && I[k] <= I[d + n - 1]) lier(j, i, 'rang', 'certaine', 'désigne un élément de la liste par son rang'); }
    // 3. Un tableau perd la phrase qui le présente ou celle qui l'explique
    if (R[i].tableau) { const a = k && I[k - 1]; if (k && !R[a].tableau && !R[a].titre) for (let q = k; q < I.length && R[I[q]].tableau; q++) lier(I[q], a, 'présentation', 'probable', 'la phrase qui présentait ce tableau a disparu'); if (k + 1 < I.length && !R[I[k + 1]].tableau && !R[I[k + 1]].titre) for (let q = k; q >= 0 && R[I[q]].tableau; q--) lier(I[q], I[k + 1], 'présentation', 'probable', 'la phrase qui expliquait ce tableau a disparu'); }
  });
  return L;
}
