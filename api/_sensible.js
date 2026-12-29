// api/_sensible.js — Les questions qui touchent une vie : divorce, mariage, héritage, foi d'une personne, conflit de famille, gros engagement d'argent, cas personnel.
// L'app aide à comprendre et à préparer la question à poser ; elle ne tranche jamais. Reconnues par les mots (_lexique.js) ou par l'IA qui prépare la recherche.
import { sensibleDe, THEMES, SAVANTS, voit } from './_lexique.js';
import { textes, lire } from './_langues.js';
const NOMS = { divorce: 'divorce', mariage: 'mariage', heritage: 'héritage', apostasie: 'jugement sur la foi d\'une personne', famille: 'conflit familial', finance: 'engagement financier', personnel: 'cas personnel' };
const INFOS = {
  divorce: 'mots exacts prononcés ou écrits, état et intention au moment des faits, nombre de fois, mariage consommé ou non, période, loi du pays',
  mariage: 'consentement des deux, tuteur, témoins, dot, situation de chacun, loi du pays',
  heritage: 'liste exacte des proches vivants au décès, dettes, testament, donations faites avant, loi du pays',
  apostasie: 'aucune information ne permet à l\'app de juger la foi de quelqu\'un',
  famille: 'faits précis, danger éventuel, ce qui a déjà été tenté',
  finance: 'contrat exact, intérêt ou pénalité, garanties, ce qui est vendu, autres solutions possibles',
  personnel: 'faits précis qui changent la réponse'
};
// Les mots d'abord ; l'avis de l'IA ne peut qu'ajouter un sujet sensible, jamais en retirer un
export const sujetSensible = (question, plan = '') => sensibleDe(question) || (THEMES.includes(plan) ? plan : '');
export const blocSensible = (sujet, precisions = []) => (!sujet ? '' : `

SUJET SENSIBLE : ${NOMS[sujet]} (ces règles passent avant la structure habituelle)
- Tu ne rends ni fatwa ni jugement. Ne dis jamais à cette personne que son divorce, son mariage, sa part ou son contrat est valable ou nul, ni que quelqu'un est croyant ou non.
- Suis cet ordre : 1) ce que tu as compris de sa situation, en une ou deux phrases ; 2) ce qui manque pour qu'un savant puisse répondre (par exemple : ${INFOS[sujet]}) ; 3) une à trois questions précises à lui poser ; 4) les principes que les textes fournis établissent, avec leurs repères ; 5) les divergences, seulement si un passage fourni les rapporte ; 6) ce que tu ne peux pas établir ; 7) à qui s'adresser : un savant compétent qui l'écoutera, et selon le cas un juge, un notaire, un médecin ou un service d'aide.
- S'il y a violence, menace ou détresse, commence par la sécurité de la personne et l'aide à joindre tout de suite.
- Reste bref et doux. Ne suppose rien : ni sexe, ni faute, ni intention.${precisions.length ? `\n- Points probablement manquants, relevés avant toi : ${precisions.slice(0, 3).join(' ; ')}.` : ''}`);
// Le renvoi vers un savant est garanti par programme : s'il manque, il est ajouté
export async function orienter(texte, lang) {
  const p = (await textes(lang)).livre.savant, G = await lire('langues/glossaire.json'), mot = (G.savant[lang] || '').split(/[（(]/)[0].trim().toLowerCase();
  return !p || texte.includes(p) || voit(SAVANTS, texte) || (mot && texte.toLowerCase().includes(mot)) ? texte : texte + '\n\n' + p;
}
