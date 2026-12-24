// outils/langues/dossier.mjs — Écrit le dossier de suivi des langues à partir des fichiers du projet, jamais de mémoire :
//   • docs/langues/etat.md : pour chaque langue, l'interface, les contenus, les réponses, le Coran, le PDF et la relecture humaine ;
//   • docs/langues/glossaire.md : les mots religieux, une fiche par langue, pour les relecteurs.
// À lancer après une traduction, un essai (docs/langues/essais.json) ou une relecture (docs/langues/relectures.json) :
//   node outils/langues/dossier.mjs             écrit
//   node outils/langues/dossier.mjs --verifier  n'écrit rien, échoue si le dossier n'est pas à jour (tests)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../langues.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), N = globalThis.NOUR_LANGUES, CODES = Object.keys(N.LANGUES);
const lire = f => (existsSync(join(RACINE, f)) ? readFileSync(join(RACINE, f), 'utf8') : '');
const json = f => JSON.parse(lire(f) || 'null');
const plat = (o, p = '', r = {}) => { for (const [k, v] of Object.entries(o)) (v && typeof v === 'object' ? plat(v, p + k + '.', r) : (r[p + k] = v)); return r; };
const fr = json('langues/fr.json'), index = json('assets/coran/index.json'), glossaire = json('langues/glossaire.json'), { essais } = json('docs/langues/essais.json'), { relectures } = json('docs/langues/relectures.json');
const PLURIEL = /\.(zero|one|two|few|many|other)$/, cles = Object.keys(plat(fr));
const jour = d => d.split('-').reverse().join('/'), essai = (cle, c) => essais.find(e => e.cle === cle && e.langues.includes(c));

const LOTS = [['Premières langues en ligne', ['fr', 'en', 'ar', 'es', 'pt']], ['Lot 1', ['id', 'ur', 'bn', 'ms']], ['Lot 2', ['ha', 'hi', 'tr', 'fa', 'sw']], ['Lot 3', ['bm', 'snk', 'zh-Hans', 'zh-Hant', 'ru', 'de', 'nl', 'it']]];
const ETATS = { publiee: 'En ligne', relecture: 'Complète, attend un relecteur', ebauche: 'Ébauche' };
const PARTIES = { mots: 'mots communs', hadiths: '35 hadiths', sujets: '12 thèmes', sources: '82 sources', fiches: '58 fiches de sources', rites: 'Hajj et Omra', sourates: '114 sourates' };
const SANS_EDITION = {
  ms: 'Aucune édition autorisée. Celle de Malaisie demande un accord écrit du ministère de l’Intérieur (KDN). L’édition indonésienne est montrée, en le disant.',
  bm: 'Aucune édition en écriture latine. L’édition en n’ko est proposée ; sinon le sens est donné en français, en le disant.',
  snk: 'Aucune édition autorisée. La traduction de Muhammad Diakho (Albouraq, ISBN 9791022504898) est un livre vendu : il faut l’accord écrit de l’éditeur. Le sens est donné en français, en le disant.',
  'zh-Hant': 'Aucune édition. Une conversion automatique ne serait pas une édition : l’édition simplifiée est montrée telle quelle, en le disant.',
  ru: 'Éditions `russian_rwwad` et `russian_aboadel` lisibles sur QuranEnc seulement, droits de reprise non établis : lien donné, édition anglaise montrée en le disant.',
  it: 'Édition `italian_rwwad` lisible sur QuranEnc seulement, droits de reprise non établis : lien donné, édition anglaise montrée en le disant.'
};

function ligne(c) {
  const l = N.LANGUES[c], t = plat(json(`langues/${c}.json`)), faits = cles.filter(k => k in t || (PLURIEL.test(k) && k.replace(PLURIEL, '.other') in t)).length, parties = Object.keys(PARTIES).filter(p => N.disponible(p, c) === c);
  const manque = Object.keys(PARTIES).filter(p => !parties.includes(p) && !(p === 'sourates' && l.etat === 'publiee')), e = l.coran && index.traductions[l.coran], r = relectures.filter(x => x.langue === c);
  return [`${fr.langues[c]} (${c})`, ETATS[l.etat], faits === cles.length ? `${faits}/${cles.length}` : `${faits}/${cles.length}, le reste en français`,
    manque.length ? (parties.length ? `Tout, sauf : ${manque.map(p => PARTIES[p]).join(', ')}` : 'En français') : 'Complets',
    l.etat === 'ebauche' ? 'Consignes prudentes prêtes, non essayées' : l.etat === 'publiee' ? 'En service ; nouvelles consignes à essayer' : 'Consignes prêtes, vraie réponse de l’IA non essayée',
    e ? `${e.nom}, ${e.version}` : 'Pas d’édition autorisée (voir plus bas)',
    essai('pdf', c) ? `Fabriqué et ouvert le ${jour(essai('pdf', c).date)}` : 'Non fabriqué',
    r.length ? r.map(x => `${jour(x.date)}, ${x.relecteur} (${x.portee.join(', ')})`).join(' ; ') : l.etat === 'publiee' ? 'Aucune notée' : 'Aucune'];
}
const tableau = (tete, lignes) => [tete, tete.map(() => '---'), ...lignes].map(l => `| ${l.map(x => String(x).replace(/\|/g, '\\|')).join(' | ')} |`).join('\n');

const etat = `# État des langues

Écrit par \`outils/langues/dossier.mjs\` : ne pas modifier à la main. Une langue n'est « en ligne » qu'après une relecture humaine, ou une décision du propriétaire du site, notée dans \`relectures.json\`. Les cinq premières étaient en ligne avant cette règle. ${relectures.length ? '' : '**Aucune relecture humaine n\'a encore eu lieu** : quinze choix ont été mis en ligne le 24/12/2026 sur décision du propriétaire, sans attendre cette relecture. Le bambara et le soninké restent dans la version d\'essai.'}

${LOTS.map(([nom, l]) => `## ${nom}\n\n${tableau(['Langue', 'État', 'Interface', 'Contenus', 'Réponses de Nour', 'Coran : édition et version', 'PDF', 'Relecture humaine'], l.map(ligne))}`).join('\n\n')}

## Langues sans édition du Coran

${Object.entries(SANS_EDITION).map(([c, t]) => `- **${fr.langues[c]}** : ${t}`).join('\n')}

Les autres éditions viennent de QuranEnc.com, qui autorise l'affichage, le partage et l'export sans modification, avec le nom du traducteur et la version. Détail et clés : \`assets/coran/LISEZMOI.md\`.

## Essais exécutés

${essais.map(e => `- **${jour(e.date)}** — ${e.quoi} Langues : ${e.langues.length === CODES.length ? 'les 22 choix de lecture' : e.langues.map(c => fr.langues[c]).join(', ')}.`).join('\n')}

## Ce qui n'est pas prouvé

- Aucune vraie réponse de l'IA n'a été obtenue avec les nouvelles consignes : sur le site, une question demande un compte, et aucune session de test n'est disponible. La version d'essai de Vercel accepte une question sans compte, mais elle ne s'ouvre qu'avec le compte Vercel du projet.
- Aucun locuteur natif et aucune personne formée en sciences islamiques n'a encore relu ces textes.
- Dans un PDF, l'arabe vocalisé se sélectionne bien, mais certains lecteurs de PDF le copient dans un ordre fragmenté : c'est une limite du moteur qui fabrique le fichier.
`;

const MOTS = { obligatoire: 'obligatoire', recommande: 'recommandé', permis: 'permis', deconseille: 'déconseillé', interdit: 'interdit', verset: 'verset', sourate: 'sourate', hadith: 'hadith', chaine: 'chaîne de transmission', rapporteur: 'rapporteur', authentique: 'authentique', bon: 'bon (hasan)', faible: 'faible', ecole: 'école de fiqh', savant: 'savant', compagnon: 'Compagnon', priere: 'prière', invocation: 'invocation', aumone: 'aumône obligatoire (zakat)', jeune: 'jeûne', pelerinage: 'pèlerinage', unicite: 'unicité d’Allah', preuve: 'preuve', sens: 'sens (libellé)', degre: 'degré (libellé)', reference: 'référence (libellé)', isnad: 'chaîne (libellé)', sens_court: 'sens' };
const NUANCES = ['obligatoire', 'recommande', 'permis', 'deconseille', 'interdit', 'authentique', 'bon', 'faible', 'unicite'];
const doc2 = `# Glossaire religieux, langue par langue

Écrit par \`outils/langues/dossier.mjs\` depuis \`langues/glossaire.json\` : corriger le fichier d'origine, pas celui-ci. Ces mots servent partout : interface, réponses de Nour, contenus, relecture. Les lignes en gras changent le sens d'un avis religieux : elles se relisent en premier. En bambara et en soninké, le mot français entre parenthèses montre qu'aucun terme n'est encore validé.

${CODES.filter(c => c !== 'fr').map(c => `## ${fr.langues[c]} (${c})\n\n${tableau(['Français', 'Terme retenu', 'Relu'], [...NUANCES, ...Object.keys(MOTS).filter(k => !NUANCES.includes(k))].map(k => [NUANCES.includes(k) ? `**${MOTS[k]}**` : MOTS[k], glossaire[k][c], relectures.some(r => r.langue === c && r.portee.includes('glossaire')) ? 'oui' : 'non']))}`).join('\n\n')}
`;

export const DOSSIER = { 'docs/langues/etat.md': etat, 'docs/langues/glossaire.md': doc2 };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const vieux = Object.keys(DOSSIER).filter(f => lire(f) !== DOSSIER[f]);
  if (process.argv.includes('--verifier')) { if (vieux.length) { console.error('À refaire avec node outils/langues/dossier.mjs : ' + vieux.join(', ')); process.exit(1); } console.log('Dossier à jour.'); }
  else { for (const f of vieux) writeFileSync(join(RACINE, f), DOSSIER[f]); console.log(vieux.length ? 'Écrit : ' + vieux.join(', ') : 'Déjà à jour.'); }
}
