// api/_quatre.js — Chaque affirmation reçoit un niveau de preuve, et ce niveau dit quoi en faire. Programme seul, sans IA ; éteint en production (api/_version.js).
//   1 preuve suffisante : gardée avec sa référence.
//   2 information incomplète : pas publiée ; le programme prépare ce qu'il faut encore lire. Rien de tout cela n'est une preuve.
//   3 incertitude : une partie seulement est prouvée, ou une limite du livre n'est pas dite. Le programme ne sait pas couper une phrase en deux : elle ne passe pas telle quelle, ou elle passe avec sa limite écrite.
//   4 erreur démontrée : bloquée. Les affirmations indépendantes restent.
// Ce module ne lève aucune faute et ne remet aucune phrase : il classe ce que le contrôle a déjà décidé, et ajoute une protection.
import * as A from './_arabe.js';
const SOLIDES = ['direct', 'interpretation', 'divergence'];
export const NIVEAUX = { 1: 'preuve suffisante', 2: 'information incomplète', 3: 'incertitude', 4: 'erreur démontrée' };
const A_FAIRE = { 1: 'garder avec sa référence', 2: 'chercher ou lire davantage avant de l’affirmer ; sinon dire que ce point manque', 3: 'garde seulement ce que la source dit, avec sa limite, et retire le reste', 4: 'supprimer cette affirmation, garder celles qui n’en dépendent pas' };

// Une limite trouvée ailleurs que dans le passage cité parle souvent d'un autre cas : seules une limite de temps et une condition de validité se disent alors au lecteur. Les autres restent dans la liste « à relire ».
export const aDireAuLecteur = r => r.verification_status === 'limite du passage non dite' || r.missing_information.some(m => ['limite de temps', 'condition de validité'].includes(m.type));

const radicaux = t => new Set(A.mots(t || '').map(A.radical));
// Les passages reçus, non cités, qui partagent au moins trois racines avec les mots que la source montre
function aLire(u, T, passages) {
  const s = T.sources.get(u.source) || T.sources.get(u.portee?.find(k => k.startsWith('p:'))), m = radicaux(u.reference || s?.t); if (!s || m.size < 2) return [];
  return [...passages].map(([k, p]) => ['p:' + k.replace('/', ':'), [...radicaux(p.t)].filter(r => m.has(r)).length]).filter(([k, n]) => !T.sources.has(k) && n >= Math.min(3, m.size)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
}
export function classer(T, { passages = new Map(), regles = [] } = {}) {
  const bornees = new Map(regles.filter(r => r.missing_information.length).map(r => [r.unite, r]));
  return T.U.filter(u => u.fautes?.length || u.statut && u.statut !== 'sans_objet').map(u => {
    const faute = u.fautes?.length > 0, solide = SOLIDES.includes(u.statut) && !!u.reference, limite = bornees.get(u.id);
    const niveau = faute || u.statut === 'contradictoire' ? 4 : solide ? (limite && aDireAuLecteur(limite) ? 3 : 1) : u.statut === 'partiel' ? 3 : 2;
    return { id: u.id, texte: u.t.trim(), niveau, nom: NIVEAUX[niveau], publiee: solide && !faute, definitive: niveau === 1, a_faire: A_FAIRE[niveau], cause: faute ? u.fautes.map(f => f.code).join(', ') : limite && solide ? 'limite du livre non dite' : u.raison || u.contradiction || '', ...(niveau === 2 && { a_lire: aLire(u, T, passages), mots_a_chercher: u.reference || '' }) };
  });
}
// Dernière protection : une règle gardée dont la phrase qui la limitait est partie, sans que la réponse le dise. Rend ces règles ; l'appelant ajoute l'avertissement.
export function devenuesSansCondition(T, fin, note) {
  const la = u => fin.includes(u.t.trim()), lignes = fin.split('\n');
  return T.U.filter(u => !u.seul && !u.titre && la(u) && T.U.some(v => v.precise === u.id && !la(v)) && !T.U.some(v => v.precise === u.id && la(v))).filter(u => { const i = lignes.findIndex(l => l.includes(u.t.trim())); return !note || !lignes.slice(i, i + 4).join('\n').includes(note); });
}
// Pour la correction : chaque phrase refusée avec son niveau
export const pourCorriger = l => { const x = l.filter(y => !y.publiee); return x.length ? `\n\nQUE FAIRE DE CHACUNE\n${x.map(y => `- « ${y.texte.slice(0, 160)} » (${y.nom}) : ${y.a_faire}${y.a_lire?.length ? `. À lire avant : ${y.a_lire.map(k => `[[${k}]]`).join(' ')}` : ''}`).join('\n')}` : ''; };
