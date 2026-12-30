// api/_pertinence.js — Un passage retrouvé n'est pas une preuve. Cinq niveaux, et neuf points relus par programme. Relié à la recherche expérimentale seulement.
// Le programme lit des mots : il peut écarter un bon passage dit autrement, et garder un passage qui nomme le sujet sans y répondre. Il ne conclut jamais.
import * as A from './_arabe.js';
import { racine } from './_hybride.js';

export const NIVEAUX = { 1: 'retrouvé : une recherche l’a rendu, rien de plus', 2: 'proche du sujet : il ressemble à la question', 3: 'pertinent : il nomme le sujet et répond à une recherche précise', 4: 'soutien possible d’une affirmation donnée : mêmes mots, même jugement, à relire', 5: 'permet une conclusion documentée : seule une personne qualifiée le dit' };
export const ABSENCE = 'Aucun passage des livres consultés ne répond à cette question. Cela ne veut pas dire qu’il n’en existe pas ailleurs.';
// Figés dans docs/qualite/v5/protocole.json avant toute mesure sur ce jeu
export const REGLAGES = { proche: .45, mots: 2 / 3 };
const plie = s => A.pliee(s).replace(/ة/g, 'ه'), radicaux = s => [...new Set(A.mots(s).map(racine))], part = (q, T) => { const l = radicaux(q); return l.length ? l.filter(x => T.has(x)).length / l.length : 0; };
export const sujetsDe = p => [...new Set([...(p.concepts || []).filter(c => c.role === 'principal').map(c => c.arabe), ...(p.variantes || [])].filter(Boolean))];
const EXCEPTION = /(?:^| )(?:الا (?:ان|اذا|في|من)|ما لم|ما عدا|استثني|يستثني|استثناء|دون غيره)(?= )/, CONDITION = /(?:^| )(?:اذا|ان كان|بشرط|شرطه|ما دام|من شرط)(?= )/, DIVERGENCE = /(?:اختلف|اختلفوا|خلاف|قولان)/;

// p : { cle, livre, titre, t, natures }. proximite : celle du sens, ou rien si le sens n'a pas servi.
export function controler(p, { plan, proximite = null, voisins = '' }) {
  const texte = p.titre + ' ' + p.t, T = new Set(radicaux(texte)), t = plie(p.t), S = sujetsDe(plan), principales = [...(plan.sous_questions || []).flatMap(s => s.recherches), ...(plan.expressions || [])], manque = [], signes = [];
  const sujet = S.length ? S.some(q => part(q, T) >= REGLAGES.mots) : principales.some(q => part(q, T) >= REGLAGES.mots), precis = Math.max(0, ...principales.map(q => part(q, T))), proche = proximite !== null && proximite >= REGLAGES.proche, provenance = !!p.cle;
  if (!provenance) manque.push('provenance'); if (!sujet) manque.push('sujet'); if (!proche && precis < REGLAGES.mots) manque.push('recherche précise');
  const V = new Set([...T, ...radicaux(voisins)]), conditions = (plan.conditions || []).map(q => ({ q, vue: part(q, V) >= REGLAGES.mots })), exceptions = (plan.exceptions || []).map(q => ({ q, vue: part(q, V) >= REGLAGES.mots })), contraire = (plan.contraires || []).some(q => part(q, T) >= REGLAGES.mots);
  if (EXCEPTION.test(t)) signes.push('exception'); if (CONDITION.test(t)) signes.push('condition'); if (DIVERGENCE.test(t)) signes.push('divergence'); if (contraire) signes.push('avis opposé'); if (/(?:\.\.\.|:)\s*$/.test(p.t)) signes.push('suite à lire');
  const garde = provenance && sujet && !manque.length; return { niveau: garde ? 3 : proche || precis >= REGLAGES.mots || sujet ? 2 : 1, garde, manque, signes, nature: (p.natures || [])[0] || 'inconnue', conditions, exceptions, formulation: plan.citation ? A.contient(p.t, plan.citation) : null, precis: +precis.toFixed(2) };
}
// ── SOUTENIR UNE AFFIRMATION ── a : ses mots en arabe et son jugement. Le même mot de jugement, non nié, près du sujet : niveau 4. Un jugement nié ou opposé : contredit.
const J = { oblige: 'واجب|واجبه|يجب|تجب|فرض|لازم|يلزم', interdit: 'حرام|محرم|يحرم|تحرم|ممنوع', permis: 'يجوز|تجوز|جايز|جايزه|مباح|رخص', conseille: 'سنه|مستحب|مستحبه|يستحب|تستحب|مندوب', deconseille: 'مكروه|يكره|تكره|كره', annule: 'باطل|باطله|تبطل|يبطل|ينقض|تنقض|يفسد|فاسد' }, OPPOSE = { oblige: ['interdit'], interdit: ['permis', 'oblige', 'conseille'], permis: ['interdit'], conseille: ['interdit', 'deconseille'], deconseille: ['conseille', 'oblige'], annule: [] };
const lire = (t, j) => [...t.matchAll(new RegExp('(?:^| )((?:لا|ليس|ليست|غير|لم|ولا|وليس|فلا) (?:[^ ]+ ){0,1}?)?[وفب]?(?:' + J[j] + ')(?= |$)', 'g'))].map(m => ({ nie: !!m[1] }));
export function soutien(p, a) {
  const t = plie(p.t), dit = lire(t, a.jugement), oui = dit.some(x => !x.nie), non = dit.some(x => x.nie) || OPPOSE[a.jugement].some(j => lire(t, j).some(x => !x.nie)), sujet = part(a.mots.replace(/[^ ]+$/, ''), new Set(radicaux(p.titre + ' ' + p.t))) >= REGLAGES.mots;
  return { niveau: sujet && oui && !non ? 4 : 3, contredit: sujet && non && !oui, partage: sujet && oui && non };
}
