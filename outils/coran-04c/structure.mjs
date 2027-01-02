// structure.mjs — CORAN 04C, format de réponse structurée v1. Prototype, branché à rien, sans IA.
// L'IA qui écrit ajoute à la fin de chaque ligne une étiquette courte : ⟦3 r 1c 2e⟧ = bloc 3, règle, dépend de 1 (condition) et de 2 (exception). ⟦4 x 0⟧ = ne dépend de rien. ⟦5 a 2d @ecole-b ?⟧ = avis attribué, à clarifier.
// Le Coran n'est jamais dans l'étiquette ni recopié : le texte porte le repère [[2:255]], comme aujourd'hui. Rien n'est cru sur parole : valider() relit tout.
import { sansVersets } from './fidelite.mjs';
export const NATURES = { t: 'titre', r: 'règle', a: 'avis attribué', e: 'limite ou exception', p: 'preuve', c: 'conclusion', s: 'résumé', q: 'question', k: 'cadre', x: 'explication', l: 'limite avouée', g: 'digression' };
export const TYPES = { c: 'condition', e: 'exception', r: 'restriction', n: 'négation', o: 'avis opposé', k: 'cadre', p: 'preuve', d: 'renvoi' };
const ETIQ = /\s*⟦(\d{1,3}) ([a-z])((?: (?:0|\d{1,3}[a-z]))*)((?: @[\p{L}\p{M}\p{N}_-]{1,40})?)( \?)?⟧\s*$/u, PORTEURS = new Set(['preuve', 'renvoi', 'cadre']);
/** Sépare le texte affiché et la déclaration. Une étiquette illisible est retirée de l'affichage et notée : elle n'apparaît jamais au lecteur. */
export function lire(brut) {
  const lignes = [], blocs = [], fautes = [];
  brut.split('\n').forEach((l, i) => { const m = ETIQ.exec(l), texte = m ? l.slice(0, m.index) : l.replace(/\s*⟦[^⟧\n]*(?:⟧|$)/gu, '').replace(/[⟦⟧]/gu, '').trimEnd(); lignes.push(texte); if (!texte.trim()) return;
    if (!m) { fautes.push({ ligne: i, faute: 'étiquette absente ou illisible' }); blocs.push({ ligne: i, id: null, nature: null, liens: null }); return; }
    blocs.push({ ligne: i, id: +m[1], nature: m[2], liens: m[3].trim().split(' ').filter(x => x && x !== '0').map(x => ({ id: parseInt(x, 10), type: x.replace(/\d/g, '') })), aucun: / 0(?= |$)/.test(m[3]) || !m[3].trim(), auteur: m[4].trim().slice(1).replace(/_/g, "-") || null, aClarifier: !!m[5], sources: [...texte.matchAll(/\[\[([^\]]+)\]\]/g)].map(x => x[1]) }); });
  return { lignes, blocs, fautes };
}
/** Contrôle sans IA. sources : Map repère → { auteur, reserve, appuie } réellement remis à l'IA (null : inconnu, non contrôlé). Rend les fautes, les liens sûrs, et si la structure est utilisable. */
export function valider({ lignes, blocs, fautes }, { sources = null } = {}) {
  const F = [...fautes], par = new Map(), L = [], noter = (ligne, faute, grave = false) => F.push({ ligne, faute, grave }); let douteux = new Set(fautes.map(f => f.ligne));
  for (const b of blocs) if (b.id !== null) { if (par.has(b.id)) { noter(b.ligne, 'numéro de bloc répété', true); douteux.add(b.ligne); } else par.set(b.id, b); if (!NATURES[b.nature]) { noter(b.ligne, 'nature inconnue'); douteux.add(b.ligne); } }
  for (const b of blocs) { if (!b.liens) continue;
    for (const x of b.liens) { const v = par.get(x.id); if (!v) { noter(b.ligne, 'dépend d’un bloc inexistant', true); douteux.add(b.ligne); continue; } if (v === b) { noter(b.ligne, 'dépend de lui-même'); douteux.add(b.ligne); continue; } if (!TYPES[x.type]) { noter(b.ligne, 'type de lien inconnu'); douteux.add(b.ligne); } if (v.nature === 'g') { noter(b.ligne, 'dépend d’une digression'); douteux.add(b.ligne); } L.push({ de: b.ligne, vers: v.ligne, type: TYPES[x.type] || 'inconnu' }); }
    if (['c', 's'].includes(b.nature) && !b.liens.length) { noter(b.ligne, 'conclusion sans appui déclaré'); douteux.add(b.ligne); }
    if (b.aucun && b.liens.length) { noter(b.ligne, 'dit ne dépendre de rien, et dépend de quelque chose'); douteux.add(b.ligne); }
    if (b.nature === 'a' && !b.auteur) noter(b.ligne, 'avis sans auteur déclaré');
    const op = b.liens.filter(x => x.type === 'p' || x.type === 'd').map(x => par.get(x.id)).filter(Boolean); if (['r', 'c', 's'].includes(b.nature)) for (const u of op) if (op.some(v => v !== u && u.liens?.some(y => par.get(y.id) === v && y.type === 'o')) && !op.every(v => v.auteur && lignes[b.ligne].toLowerCase().includes(v.auteur.toLowerCase().replace(/-/g, ' ')))) { noter(b.ligne, 'deux avis opposés fondus en une seule règle', true); douteux.add(b.ligne); break; }
    if (sources) for (const s of b.sources) { const z = sources.get(s); if (!z) { noter(b.ligne, 'source jamais remise à l’IA', true); douteux.add(b.ligne); continue; } if (b.auteur && z.auteur && b.auteur !== z.auteur) { noter(b.ligne, 'auteur différent de celui de la source', true); douteux.add(b.ligne); } if (z.reserve && !lignes[b.ligne].includes(z.reserve) && !blocs.some(c => c.liens?.some(y => par.get(y.id) === b) && lignes[c.ligne].includes(z.reserve))) { noter(b.ligne, 'réserve de la source absente', true); douteux.add(b.ligne); } if (b.nature === 'p' && z.appuie === false) { noter(b.ligne, 'source jugée insuffisante', true); douteux.add(b.ligne); } } }
  // Cercle : une règle et sa limite se renvoient l'une à l'autre, c'est normal. Des preuves ou des renvois qui tournent en rond ne prouvent rien.
  const S = L.filter(x => PORTEURS.has(x.type)), etat = new Map(); const visite = (i, pile) => { if (etat.get(i) === 2) return; if (etat.get(i) === 1) { for (const j of pile.slice(pile.indexOf(i))) { if (!douteux.has(j)) noter(j, 'justification circulaire', true); douteux.add(j); } return; } etat.set(i, 1); for (const x of S) if (x.de === i) visite(x.vers, [...pile, x.vers]); etat.set(i, 2); }; for (const b of blocs) visite(b.ligne, [b.ligne]);
  if (sansVersets) for (const b of blocs) if (sansVersets(lignes[b.ligne])) { noter(b.ligne, 'texte arabe voyellé hors repère : à contrôler par la protection publiée', true); douteux.add(b.ligne); }
  const utiles = blocs.length, muets = blocs.filter(b => b.id === null).length;
  return { fautes: F, liens: L, douteux, blocs, utilisable: utiles > 0 && muets / utiles <= 0.2 && !F.some(f => f.faute === 'numéro de bloc répété') };
}
/** Consigne à joindre à l'IA qui écrit. Elle ne demande aucun raisonnement privé, seulement des renvois vérifiables. */
export const CONSIGNE = `À la fin de CHAQUE ligne non vide, ajoute une étiquette ⟦n nature liens⟧, retirée avant l'affichage.
- n : numéro de la ligne, 1, 2, 3…
- nature, une lettre : t titre, r règle, a avis attribué, e limite ou exception, p preuve, c conclusion, s résumé, q question, k cadre (cas, personne ou époque dont on va parler), x explication, l aveu de limite, g digression ou politesse.
- liens : chaque ligne SANS LAQUELLE celle-ci serait mal comprise, avec une lettre collée : c condition, e exception, r restriction, n négation, o avis opposé, k cadre ou sujet, p preuve, d renvoi (pronom, « cette règle », ordre des étapes). Une règle doit aussi pointer vers la ligne PLUS BAS qui la limite. 0 si la ligne se comprend seule.
- @auteur si la ligne rapporte un avis ; ? si une information manque pour conclure.
Exemple : « Le voyageur raccourcit. ⟦2 r 3c⟧ » puis « Il faut avoir quitté sa ville. ⟦3 e 2d⟧ »`;
