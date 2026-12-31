// api/_risque.js — Phase 4E : quel contrôle pour quelle question ? Préparé, relié à rien : aucun fichier du moteur ne l'appelle. Le relier demandera un accord.
// Quatre niveaux. Aucun mot ne décide seul : le sujet, ce que le plan a compris de la situation, et ce que les passages trouvés montrent. Un signe ne peut que monter le niveau, jamais le baisser.
import { sujetSensible } from './_sensible.js';
import { ECOLES, CONSENSUS, voit } from './_lexique.js';
import { pliee } from './_arabe.js';

export const NIVEAUX = {
  1: { nom: 'référence directe', audit: false, humain: false, protections: ['texte et référence contrôlés par programme'] },
  2: { nom: 'explication documentée', audit: false, humain: false, protections: ['niveau 1', 'lecture par programme, passages douteux signalés'] },
  3: { nom: 'comparaison ou plusieurs conditions', audit: true, humain: false, protections: ['niveau 2', 'lecture des preuves par l’IA', 'contrôle des extraits', 'conditions, exceptions et divergences gardées', 'passages incertains dans une partie séparée'] },
  4: { nom: 'sujet sensible ou situation personnelle', audit: true, humain: true, protections: ['niveau 3', 'aucun verdict sur la personne', 'questions sur ce qui manque', 'orientation vers une personne qualifiée'] }
};
// Un sujet de santé n'est pas dans la liste des sujets sensibles de l'app. Reconnu dans les notions du plan, en arabe, donc dans toutes les langues.
const SANTE = /(?:^| )(?:ال|لل|و|ب)*(?:مرض|مريض|المرضي|دواء|ادويه|تداوي|علاج|جراحه|حامل|مرضع|سكري|طبيب|غسيل الكلي|ابر|حقن)(?= |$)/;
const DEGRE = /(?:^| )(?:ال)?(?:ضعيف|موضوع|تصحيح|تضعيف|صحه الحديث|درجه الحديث|عله|علل)(?= |$)/;
const texteDe = e => ` ${pliee([...(e.concepts || []).map(c => c.arabe || ''), ...(e.expressions || [])].join(' ')).replace(/ة/g, 'ه')} `;
// signes de la recherche, facultatifs : douteux (passages mis en doute par programme), contraires (passages opposés trouvés), total
export function niveau({ question, plan = {}, reference = false, passages = {} }) {
  const e = plan.etude || {}, r = [], n = l => (Array.isArray(l) ? l.length : 0), dit = (k, quoi) => r.push([k, quoi]), personnel = !!String(e.situation || '').trim() || n(e.faits) >= 2, inconnues = n(e.manquants) || n(plan.precisions), notions = texteDe(e);
  const sujet = sujetSensible(question, plan.sensible); if (sujet) dit(4, `sujet sensible : ${sujet}`);
  if (personnel && inconnues) dit(4, 'situation personnelle, avec des faits qui manquent'); if (SANTE.test(notions)) dit(personnel ? 4 : 3, 'santé'); if (e.discipline === 'hadith' && DEGRE.test(notions)) dit(personnel ? 4 : 3, 'degré d’un hadith en cause');
  const ecoles = Object.values(ECOLES).filter(x => voit(x, question)).length; if (ecoles || voit(CONSENSUS, question)) dit(3, 'avis d’une école ou accord des savants demandé'); if (plan.difficile) dit(3, 'jugée difficile par le plan'); if (n(e.contraires)) dit(3, 'le plan attend des avis contraires');
  const bornes = n(e.conditions) + n(e.exceptions); if (bornes >= 2) dit(3, `${bornes} conditions ou exceptions attendues`); if (personnel) dit(3, 'situation personnelle décrite'); if (inconnues >= 2) dit(3, 'plusieurs faits manquent'); if (e.recent) dit(3, 'sujet que les livres anciens ne nomment pas'); if (String(e.premisse || '').trim()) dit(3, 'la question suppose une affirmation à vérifier');
  if (passages.douteux >= 2) dit(3, `${passages.douteux} passages peut-être d’un autre cas`); if (passages.contraires) dit(3, 'textes opposés trouvés'); if (passages.total === 0) dit(3, 'aucun texte trouvé');
  const haut = Math.max(reference && !r.length ? 1 : 2, ...r.map(x => x[0])); return { niveau: haut, ...NIVEAUX[haut], raisons: r.sort((a, b) => b[0] - a[0]).map(x => x[1]) };
}
// Après l'audit : ce qui va à l'écriture, et ce qui reste à part. Rien n'est supprimé ; un doute n'est jamais présenté comme une preuve.
export const AVERTISSEMENT = 'Passages à examiner : leur rapport avec ce cas n’est pas établi. Aucun ne fonde une règle à lui seul.';
export function repartir(fiches, sort) { const o = { preuves: [], eclairage: [], examiner: [], autre: [] }; for (const f of fiches) o[{ garde: 'preuves', eclaire: 'eclairage', examiner: 'examiner', autre: 'autre' }[sort(f.classe)]].push(f.passage); return { ...o, avertissement: o.examiner.length || o.autre.length ? AVERTISSEMENT : '', humain: fiches.some(f => f.relecture) }; }
