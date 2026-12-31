// api/_version.js — Les composants de la phase 4B, chacun avec son interrupteur. En production, ces réglages sont ignorés et tout reste éteint :
// fusionner ou publier cette branche ne met donc pas ces nouveautés en service. Les allumer demandera un accord et un changement de code ici.
const hors = () => process.env.VERCEL_ENV !== 'production';
// Le contrôle corrigé en 4B (faux refus levés, titres de chapitre montrés, conditions, réponse essentielle). NOUR_CONTROLE=4a rend, phrase pour phrase, le contrôle d'avant (commit b82e329).
export const controle4b = () => hors() && process.env.NOUR_CONTROLE !== '4a';
// L'ouverture des livres que le plan nomme : deux fois plus de texte. NOUR_NOMMES=0 la coupe.
// Les corrections faites après les huit essais de la 4C. NOUR_CONTROLE=4b rend, phrase pour phrase, le contrôle qui a été essayé (commit 6b091dd).
export const controle4c = () => controle4b() && process.env.NOUR_CONTROLE !== '4b';
// Le contexte trié après ces essais : plus de commentaire de verset hors sujet, et l'expression exacte d'abord. NOUR_CONTEXTE=4b rend la sélection essayée.
export const contexteCible = () => hors() && process.env.NOUR_CONTEXTE !== '4b';
export const livresNommes = () => hors() && process.env.NOUR_NOMMES !== '0';
// La sélection de la phase 4D : un passage ne part à l'IA que s'il répond à une recherche précise du plan, avec sa fonction. NOUR_SELECTION=4c rend la sélection d'avant, à l'identique (docs/qualite/v9/reference.json).
export const selection4d = () => hors() && process.env.NOUR_SELECTION !== '4c';
// Le contrôle à quatre niveaux de la phase 4D.2 (_quatre.js). NOUR_CONTROLE=4c rend, phrase pour phrase, le contrôle des essais payants de la 4D.2.
export const quatreNiveaux = () => controle4c() && process.env.NOUR_CONTROLE !== '4c';
// Les corrections faites après les six essais de la 4D.3. NOUR_CONTROLE=4d2 rend le contrôle qui a été essayé (commit 2ab54db).
export const controle4d3 = () => quatreNiveaux() && process.env.NOUR_CONTROLE !== '4d2';
// L'étiquette « proche, mais à vérifier » de la phase 4D.3 (_applicabilite.js). Éteinte partout ; NOUR_APPLICABLE=1 l'allume en version d'essai. Elle n'enlève aucun passage.
export const applicable = () => hors() && process.env.NOUR_APPLICABLE === '1';
// Les corrections du vérificateur faites en 4D.4 : présentation d'un livre ou d'un auteur contrôlée au registre, rappel de condition mal placé, nom d'imam précédé de « و ». NOUR_CONTROLE=4d3 rend le contrôle d'avant (commit 380301f).
export const controle4d4 = () => controle4d3() && process.env.NOUR_CONTROLE !== '4d3';
// Phase 4D.4, éteint partout. NOUR_PREUVES=1 : page sautée entre deux pages transmises, page de début d'un propos coupé, expression du plan presque à égalité dans un livre ouvert en privé (_suites.js).
export const preuves4d4 = () => hors() && process.env.NOUR_PREUVES === '1';
// L'auditeur des preuves (_auditeur.js), avant l'écriture. NOUR_AUDIT=local : programme seul, gratuit. NOUR_AUDIT=ia : un appel de plus, seulement pour une question à risque. Éteint partout sans ce réglage.
export const audit4d4 = () => (hors() && ['local', 'ia'].includes(process.env.NOUR_AUDIT) ? process.env.NOUR_AUDIT : '');
// Phase IA 4F.1, éteint partout. NOUR_CORAN=1 : le mushaf est cherché directement, les citations du lecteur sont comparées au texte, et un dossier coranique à part est remis à l'IA (_coran.js). Sans ce réglage, rien ne change.
export const coran4f1 = () => hors() && process.env.NOUR_CORAN === '1';
// Phase IA 4F.2, éteint partout, chaque pièce à part. NOUR_URGENCE=1 : un danger est vu avant le compte, la limite et l'IA (_urgence.js). NOUR_COMPRENDRE=1 : la fiche de compréhension et le plan par discipline (_comprehension.js, _plan4f2.js).
export const urgence4f2 = () => hors() && process.env.NOUR_URGENCE === '1';
export const comprendre4f2 = () => hors() && process.env.NOUR_COMPRENDRE === '1';
