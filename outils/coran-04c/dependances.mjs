// dependances.mjs — compétence 04, v1. Le graphe : qui dépend de quoi, d'où vient le lien, et ce qui arrive quand un bloc part. Prototype, sans IA.
// Liens lus dans le texte (04B, compétences 02 et 03), liens de voisinage, et, s'ils existent, liens déclarés par l'IA qui écrit.
import { graphe as graphe04b } from '../coran-04b/graphe.mjs'; import { situer } from './situations.mjs'; import { plan } from './logique.mjs'; import { portee } from './portee.mjs';
const MOUS = new Set(['renvoi', 'opposition', 'limite', 'reprise', 'suite']);      // un mot comme « cependant » peut répondre à une phrase encore affichée
export function liens(lignes, lang = 'fr', { sans = [], large = false } = {}) {
  const S = situer(lignes), non = k => sans.includes(k), { ordre: I, R } = S, G = graphe04b(lignes, lang).liens.map(x => ({ ...x, par: '04B' })), L = [];
  if (non('01')) for (const i of I) R[i].digression = false;
  for (const x of G) { if (R[x.vers].digression && !R[x.vers].titre) continue; const y = { ...x };
    if (x.raison === 'digression') { if (!non('01')) continue; y.force = 'probable'; }
    if (!non('04') && y.force === 'certaine' && MOUS.has(x.type)) { const a = R[x.de].avant, appui = R[x.vers].avant; if (x.type === 'limite' && x.de < x.vers || a !== x.vers || (appui !== null && !R[appui].titre)) y.force = 'probable'; }
    // Une limite perdue plus bas est l'affaire de la compétence 03 ; les soupçons larges de 04B touchaient surtout des phrases justes
    if (!non('03') && x.de < x.vers && ['nuance', 'limite'].includes(x.type)) continue;
    L.push(y); }
  if (!non('02')) L.push(...plan(lignes, S)); if (!non('03')) L.push(...portee(lignes, S, lang));
  // Voisinage : une phrase se lit dans le cadre posé par la précédente, même sans mot de liaison. On avertit, on ne supprime jamais pour cela.
  if (!non('04')) for (const i of I) { const a = R[i].avant; if (a !== null && !R[i].titre && !R[a].digression && !R[i].digression && !(R[i].liste && R[a].liste) && !(R[i].tableau && R[a].tableau)) L.push({ de: i, vers: a, type: 'voisinage', force: 'probable', raison: 'se lisait à la suite du passage retiré', par: '04' }); }
  // « large » : la ligne retirée pouvait aussi limiter, sans le dire, la phrase d'avant. Beaucoup de fausses alertes : utile surtout quand une déclaration peut lever le doute.
  if (large) for (const i of I) { const a = R[i].avant; if (a !== null && !R[i].titre && !R[a].titre && !R[a].digression && !R[i].digression && !(R[i].liste && R[a].liste) && !(R[i].tableau && R[a].tableau)) L.push({ de: a, vers: i, type: 'voisinage avant', force: 'probable', raison: 'la phrase suivante, retirée, la limitait peut-être', par: '04' }); }
  return { S, L };
}
/** Retire des lignes, puis suit les liens. Une certitude suspend ; une probabilité avertit ; un avertissement ne se propage pas. */
export function appliquer(lignes, retirees, { S, L }) {
  const { R, ordre: I } = S, E = lignes.map((t, i) => ({ etat: retirees.has(i) ? 'retiree' : 'garder' })), hors = i => ['retiree', 'suspendre'].includes(E[i].etat); let bouge = true;
  while (bouge) { bouge = false; for (const x of L) if (hors(x.vers) && !hors(x.de)) { const direct = E[x.vers].etat === 'retiree'; if (x.force === 'certaine' && (direct || !MOUS.has(x.type) && !['rangée', 'liste', 'mise en garde'].includes(x.type))) { E[x.de] = { etat: 'suspendre', raison: x.raison, de: x.vers, type: x.type, par: x.par }; bouge = true; } else if (x.force !== 'inconnue' && E[x.de].etat === 'garder' && (direct || x.force === 'certaine' || x.type === 'voisinage')) { E[x.de] = { etat: 'signaler', raison: x.raison, de: x.vers, type: x.type, par: x.par }; bouge = true; } }
    for (const i of I) if (R[i].titre && !hors(i)) { const C = I.filter(j => R[j].section === i && j !== i), ap = I[R[i].rang + 1]; if (C.length && C.every(hors) && !(ap !== undefined && R[ap].titre)) { E[i] = { etat: 'suspendre', raison: 'titre sans contenu', de: C[0], type: 'titre', par: '02' }; bouge = true; } } }
  return E;
}
export const regles = (lignes, retirees, lang, o) => appliquer(lignes, retirees, liens(lignes, lang, o));
