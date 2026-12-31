# Moteur V3 : état, preuves, limites

29/12/2026. Branche `claude/amazing-albattani-0we3cs`. **Rien n'est en ligne**, aucune migration appliquée, aucune relecture humaine.
**Essai réel du 30/12/2026 :** 14 questions, 2,67 $, deux fautes critiques trouvées puis corrigées, pas encore réessayées. Bilan : [`docs/science/phase-2c/`](../../science/phase-2c/README.md). La suite de cette page décrit l'état d'avant cet essai.
La V3 s'allume avec `NOUR_PHASE2=1`, en version d'essai seulement : en production, ce réglage est ignoré (un test le vérifie).

## Parcours d'une question
Le programme (`api/_moteur.js`) mène dix-huit étapes, toujours dans le même ordre. L'IA n'intervient que pour analyser, rédiger, relire et corriger : trois appels d'ordinaire, cinq au plus.

| Fichier | Travail |
|---|---|
| `api/_question.js` | langue (darija comprise), sujets, sous-questions, faits déjà donnés, pièges (accord supposé, phrase citée, garantie demandée) |
| `api/_arabe.js` | écriture arabe pliée, racines légères ; jamais appliqué à un texte affiché ni au Coran |
| `api/_corpus.js` | recherche commune à tous les livres, seuil de pertinence, contexte, natures |
| `api/_moteur.js` | preuves par sous-question, preuves contraires, quatre écoles, livre nommé, récits signalés, dossier remis à l'IA |
| `api/_formulations.js` | compare une phrase citée au recueil ; chaque jugement garde son auteur |
| `api/_verifier.js` | refuse : avis « retenu », « n'existe pas », force d'une règle, parole du Prophète ﷺ, école, quand la source ne le porte pas |
| `api/_prealable.js` | contrôle des livres avant tout essai payant |
| `api/_conseil.js`, `supabase/012_conseil.sql` | Conseil scientifique : préparé, relié à rien, non appliqué en ligne |
| `assets/corpus/` | registre des 75 ouvrages, index, récits signalés, synonymes |

Ajouter un ouvrage : l'importer dans la bibliothèque, écrire ses droits dans `outils/corpus/registre.mjs`, puis lancer `registre.mjs` et `indexer.mjs`. Un droit qui n'est pas « oui » l'écarte de l'IA.

## Refaire les mesures (gratuit)
- `node outils/qualite/recherche.mjs` : qualité de la recherche ; résultats dans `recherche-resultats.json`.
- `node outils/qualite/rejeu.mjs` : les 14 questions, étapes documentaires seulement ; `rejeu-14.json`.
- `node outils/qualite/prealable.mjs` : tous les livres sont-ils lisibles ?
- `node --test` : tous les essais.

## Ce que les mesures ne disent pas
- Aucune réponse n'a été écrite par la vraie IA avec la V3. Recevoir la bonne page ne prouve pas que la réponse sera bonne.
- **Le rejeu est favorable.** Le lexique de `_question.js` a été écrit en connaissant les 14 questions : 15 points attendus sur 17 sont transmis. Sans ce lexique, avec les seules recherches écrites par l'IA en V2, 8 sur 12 le sont (questions R02, R04, R05, R10, R11, R12).
- Sur les 156 questions de travail, le lexique en reconnaît 33. Pour les autres, tout dépend des recherches arabes écrites par l'IA : à mesurer lors d'un essai réel.
- La recherche ne trouve pas plus de passages que l'ancienne : le rappel est du même ordre. Le gain est ailleurs : hors sujet, elle se tait dans 24 cas sur 25, contre 2 sur 25. Le seuil écarte aussi environ trois bonnes pages sur dix, le plus souvent de second rang.
- Les demandes et les pages attendues ont été écrites et jugées par IA. Les deux moitiés du jeu ont été vues pendant le réglage. Les 52 questions réservées n'ont pas été ouvertes.
- Aucun livre propre aux écoles hanafite, shafi'ite et hanbalite n'est donné à l'IA. Leurs avis viennent d'Ibn Rushd, qui était malikite : l'app doit le dire.
- Les natures (parole, acte, avis…) sont estimées par programme.
- L'éditeur scientifique des quatre ouvrages est inconnu : le registre l'écrit.

## Coût (estimation, aucun essai)
V2 mesurée : 0,109 $ par question en moyenne, de 0,04 à 0,17 $. La V3 envoie environ 12 500 caractères de plus par rédaction. Estimation : **0,13 à 0,19 $** par question, 0,25 $ pour une comparaison longue. Quatorze questions : 1,9 à 2,7 $ ; prévoir un plafond de 3,50 $.

## Revenir en arrière
- Production : rien à faire, elle n'a pas changé.
- Version d'essai : retirer `NOUR_PHASE2` éteint la V3 ; les règles du vérificateur et la lecture des livres sur le disque restent.
- Un seul ouvrage : `NOUR_EXCLURE_IA=malik`.
- Migration 012 : `supabase/012_conseil_retour.sql`, essayé sur PostgreSQL 16 local.
- Tout : `git revert` des commits « Moteur V3 ».

## Confidentialité du dépôt public
Contrôle du 29/12/2026 sur les 206 commits (fichiers de moins de 1,5 Mo) : aucun secret, clé, jeton, conversation ni numéro personnel trouvé ; les courriels présents sont des exemples d'essai. À trancher : `mukhtasar` (QuranEnc) a un droit « à confirmer », il est exclu de l'IA dans la V3 mais son texte est dans le dépôt et dans l'app.
