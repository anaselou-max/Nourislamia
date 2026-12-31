# Phase 2D — Rapport principal

30/12/2026. **Rien n'est en ligne.** Aucune validation humaine. Dépense : 1,3639 $ sur 2 $.

## À savoir d'abord

1. Les six essais ont porté sur la **version figée de la phase 2C**. Tout ce qui a été développé ensuite n'a **jamais tourné avec la vraie IA**.
2. Ordre changé : l'adresse d'essai était bloquée au départ. Une partie du développement a donc été faite avant les essais, dans un autre dossier de code, sans toucher à la version figée.
3. Les 52 questions indépendantes n'ont pas été ouvertes.

## Les six réponses

| Question | Résultat |
|---|---|
| R02 voyageur | réussie |
| R03 fajr manqué | réussie |
| R04 manger par oubli | partielle : le résumé ne parle plus du rattrapage |
| R05 sahih li-ghayrihi | partielle : la définition demandée a été retirée |
| R10 toucher et ablutions | réussie : chaque jugement est au bon hadith |
| R12 boire debout | réussie : « ce récit » vise le bon récit |

## Améliorations observées en réel

- Les deux fautes critiques de la phase 2C ne se sont pas reproduites.
- Aucune référence inventée trouvée.

## Erreurs encore là

- **Critiques** : aucune sur ces six réponses. **Importantes** : R04 et R05.
- **Introduites par le contrôle** : 12 refus sur 24 étaient des erreurs. Ils ont abîmé R04, appauvri R03 et R10, et fait payer deux corrections inutiles.

## Développé, à essayer avec la vraie IA

| Fonction | Mesure gratuite |
|---|---|
| Réponse par blocs, liens, contrôle final | 314 fautes de sens arrêtées sur 315 connues ; 45 % et 57 % sur des phrases neuves avant réglage |
| Faux refus corrigés | 12 refus sur 12 levés, sur les vraies réponses |
| Concepts | 25 questions neuves sur 40, contre 8 |
| Liens donnés par le second lecteur | simulé |
| Correction ciblée, niveau 2 | simulée, **éteinte** |
| Traduction contrôlée | simulée |
| Livres ouverts pendant l'analyse | effet non mesuré en ligne |

Le graphe est un prototype séparé, relié à rien.

## Tests

- **319 tests automatiques**, tous réussis.
- 509 cas de contresens, 157 questions de recherche, 28 phrases pour le graphe.

## Validations humaines manquantes

Toute justesse religieuse, le dictionnaire, les relations du graphe, les traductions, les tables de mots des 20 langues, les cinq dossiers.

## Les douze documents

1. [Six essais réels](01_RESULTATS_SIX_ESSAIS_REELS.md), avec [les textes complets](01_ANNEXE_TEXTES_COMPLETS.md)
2. [Avant et après](02_COMPARAISON_AVANT_APRES_CORRECTIONS.md)
3. [Intégrité du sens](03_INTEGRITE_SEMANTIQUE.md)
4. [Dépendances](04_CONTROLE_DES_DEPENDANCES.md)
5. [Banc des contresens](05_TESTS_DES_CONTRESENS.md)
6. [Les 37 recherches manquées](06_ANALYSE_DES_37_RECHERCHES_MANQUEES.md)
7. [Dictionnaire conceptuel](07_DICTIONNAIRE_CONCEPTUEL_ISLAMIQUE.md)
8. [Prototype de graphe](08_PROTOTYPE_GRAPHE_DE_CONNAISSANCES.md)
9. [Recherche multilingue](09_RECHERCHE_MULTILINGUE.md)
10. [Performances et coûts](10_PERFORMANCES_ET_COUTS.md)
11. [Dossiers du Conseil](11_DOSSIERS_CONSEIL_SCIENTIFIQUE.md)
12. [Feuille de route V4](12_FEUILLE_DE_ROUTE_V4.md)

## Revenir en arrière

Retirer `NOUR_PHASE2` éteint tout, sauf les faux refus corrigés, qui servent aussi au contrôle commun. `NOUR_CORRECTION` reste éteint. La production n'a pas changé.
