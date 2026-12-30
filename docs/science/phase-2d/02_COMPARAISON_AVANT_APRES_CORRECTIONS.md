# 02 — Avant et après les corrections

Trois états à ne jamais mélanger :

| État | Moteur | Preuve |
|---|---|---|
| **2C** | essai du 30/12/2026, avant correction | réelle |
| **2D réel** | version figée : la seule correction de la fin de la phase 2C | réelle |
| **2D rejoué** | contrôle d'aujourd'hui, sur les textes du 2D réel | programme seul, **sans IA** |

## 2C et 2D réel

| | 2C | 2D réel |
|---|---|---|
| Fautes critiques | 2 (R10, R12) | 0 |
| Résumé ou tableau abîmé par le contrôle | R04 (résumé retiré) | R04, R05 |
| Référence inventée | 0 | 0 |
| Coût des six questions | 1,3139 $ | 1,3639 $ |

## Les refus du contrôle, pendant les six essais

24 phrases refusées dans les premiers textes. **12 l'étaient à tort** : le nom ou l'école était bien dans la source.

| Question | Refus | À tort |
|---|---|---|
| R02 | 3 | 3 |
| R03 | 2 | 1 |
| R04 | 2 | 1 |
| R05 | 3 | 0 |
| R10 | 5 | 3 |
| R12 | 9 | 4 |

## 2D rejoué : les mêmes textes dans le contrôle d'aujourd'hui

`node outils/qualite/rejeu-2d.mjs`, résultat dans `docs/qualite/v3/2d/rejeu-nouveau-controle.json`.

| Question | Refus du jour | Refus aujourd'hui | Effet |
|---|---|---|---|
| R02 | 3 | 0 | texte entier, correction inutile |
| R03 | 2 | 1 | la nuance sur Ibn Hazm reste |
| R04 | 2 | 1 | **le résumé garde l'avis de Malik** |
| R05 | 3 | 3 | le tableau vide disparaît ; le résumé dit qu'il est incomplet |
| R10 | 5 | 2 | le nom d'al-Bukhari reste |
| R12 | 9 | 5 | les quatre écoles restent |

**R05 reste incomplet.** Seule une correction par l'IA, aujourd'hui éteinte, pourrait remettre la définition sans le terme absent.

## Corrections par l'IA évitées

R02 et R10 ne demanderaient plus de correction : environ **0,36 $ sur 1,36 $** et 93 secondes de moins sur ces deux questions. C'est un **calcul** sur les textes du jour, pas une mesure.

## Une erreur trouvée dans nos propres corrections

Le rejeu a montré qu'une phrase acceptée par la nouvelle règle était refusée à nouveau par la dernière relecture. Corrigé ; un test repasse désormais les six réponses réelles à chaque fois.
