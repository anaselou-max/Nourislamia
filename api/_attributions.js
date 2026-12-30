// api/_attributions.js — Qui dit quoi. Neuf rôles que l'on confond facilement, lus dans un passage, puis comparés à une affirmation. Relié à rien.
// Le programme ne juge pas l'avis. Il demande seulement : le passage cité le donne-t-il bien à cette personne, à ce titre ? Au moindre doute, il signale ; il n'attribue jamais de lui-même.
import * as A from './_arabe.js';
import { positions } from './_positions.js';

export const ROLES = { auteur_avis: 'celui dont c’est l’avis', rapporteur: 'celui qui le rapporte', auteur_livre: 'celui qui a écrit le livre', auteur_commentaire: 'celui qui commente le livre d’un autre', classe_par: 'celui qui a donné son degré à un hadith', imam: 'le fondateur, une personne', ecole: 'son école, qui a pu retenir un autre avis', langue: 'texte d’origine ou traduction', genre: 'parole, acte, approbation, avis' };
const AUTEURS = { bidayamujtahid: 'Ibn Rushd', mughni: 'Ibn Qudama', mabsut: 'as-Sarakhsi', umm: 'ash-Shafi’i', ibnsalah: 'Ibn as-Salah', nukhba: 'Ibn Hajar', malik: 'Malik', muyassar: 'groupe de savants, Complexe du roi Fahd' }, COMMENTE = { mughni: 'le Mukhtasar d’al-Khiraqi', mabsut: 'al-Kafi d’al-Hakim' };
const ECOLE = { maliki: /(?:^| )[وفبل]?(?:ال)?مالكيه(?= |$)|(?:اصحاب|مذهب) مالك(?= |$)/, shafii: /(?:^| )[وفبل]?(?:ال)?شافعيه(?= |$)|(?:اصحاب|مذهب) الشافعي(?= |$)/, hanbali: /(?:^| )[وفبل]?(?:ال)?حنابله(?= |$)|(?:اصحاب|مذهب) احمد(?= |$)/, hanafi: /(?:^| )[وفبل]?(?:ال)?(?:حنفيه|احناف)(?= |$)|(?:اصحاب|مذهب) ابي حنيفه(?= |$)/, zahiri: /(?:^| )[وفبل]?(?:ال)?ظاهريه(?= |$)|اهل الظاهر(?= |$)/ };
// Un maillon de transmission ou un homonyme : retiré avant de lire les avis. « رواه مالك » transmet, « أنس بن مالك » est un Compagnon.
const PAS_UN_AVIS = /(?:أنس|كعب|سراقة|عوف) بن مالك|(?:رواه|رواها|روى|خرجه|أخرجه|ذكره) (?:مالك|أحمد|الشافعي)(?: في الموطأ)?|(?:حدثني|حدثنا|أخبرنا|يحيى) عن مالك(?=،? ?(?:أنه|عن|عمن|أن|بن))/g, nu = s => s.replace(/[\u064b-\u065f\u0670\u0640]/g, ''), PROPHETE = ['parole', 'acte', 'approbation', 'description'];
const plie = s => A.pliee(s).replace(/ة/g, 'ه');
const reste = (p, x) => { const l = positions({ passages: new Map([[p.cle, { ...p, t: nu(x.mots).replace(PAS_UN_AVIS, ' … ') }]]) }).positions.flatMap(y => y.qui); return x.qui.filter(q => l.includes(q)); };
// Les avis d'un passage, avec les mots exacts où chacun se lit
export function roles(p) {
  const r = positions({ passages: new Map([[p.cle, p]]) }), auteur_livre = AUTEURS[p.livre] || null;
  return { auteur_livre, auteur_commentaire: COMMENTE[p.livre] ? { par: auteur_livre, commente: COMMENTE[p.livre] } : null, langue: 'original', genre: (p.natures || [])[0] || null, avis: r.positions.flatMap(x => reste(p, x).map(q => ({ auteur_avis: q, niveau: ECOLE[q]?.test(plie(x.mots)) ? 'école' : 'imam', rapporteur: x.rapporte_par, mots: x.mots, statut: 'lu par programme, à relire' }))) };
}
// a : { avis_de, dit: 'imam' | 'école', genre, preuve, approuve_par, degre, classe_par, langue_cite, donne_comme }
export function controler(a, p) {
  const f = [], dire = (code, pourquoi) => f.push({ code, pourquoi }); if (!p) { dire('aucun passage', 'une attribution demande le texte où elle se lit'); return f; } const r = roles(p);
  if (a.avis_de === 'prophete') { const n = p.natures || []; if (!n.some(x => PROPHETE.includes(x))) dire('parole d’un autre', 'le passage ne rapporte rien du Prophète ﷺ lui-même'); else if (a.genre === 'parole' && !n.includes('parole')) dire('acte devenu parole', 'le passage rapporte ce qu’il a fait, pas ce qu’il a dit'); }
  else if (a.avis_de === r.auteur_livre && r.avis.length) dire('rapporteur devenu auteur', `${r.auteur_livre} rapporte ici l’avis d’un autre`);
  else if (a.avis_de !== r.auteur_livre) { const l = r.avis.filter(x => x.auteur_avis === a.avis_de); if (!l.length) dire('auteur absent du passage', 'le passage cité ne nomme pas cette personne'); else if (a.dit === 'école' && !l.some(x => x.niveau === 'école')) dire('imam devenu école', 'le passage donne l’avis du fondateur ; son école a pu en retenir un autre'); }
  if (a.approuve_par && a.approuve_par === r.auteur_livre) dire('citation devenue approbation', 'rapporter un avis n’est pas l’adopter'); if (a.degre && !a.classe_par) dire('degré sans auteur', 'un degré est le jugement d’un savant nommé'); if (a.langue_cite && a.langue_cite !== 'ar' && a.donne_comme === 'original') dire('traduction donnée comme original', 'le texte d’origine est en arabe'); return f;
}
// Deux passages que le modèle trouve proches. Une piste de lecture, jamais une relation du graphe : elle n'entre pas dans ses preuves.
export function relier({ de, vers, proximite, valide }) { if (valide !== undefined) throw new Error('une proximité ne valide rien : seule une personne le fait'); return Object.freeze({ de, vers, proximite, type: 'proche_de', statut: 'rapprochement de machine, à lire', valide: false }); }
