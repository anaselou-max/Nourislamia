# 10 — Performances et coûts

## Où passe le temps, en vrai

Mesuré sur les six essais.

| Étape | Moyenne | Remarque |
|---|---|---|
| Analyse de la question (IA) | 2,5 s | |
| Recherche et ouvrages | 0,8 s | de 0,2 à 1,7 s |
| Rédaction (IA) | 19,8 s | |
| Vérification (IA), par lecture | 23,7 s | 9 lectures pour 6 questions |
| Correction (IA), quand elle a lieu | 13,1 s | 3 questions sur 6 |
| **Question entière** | **65 s** | de 32 à 123 s |

**L'IA prend plus de 98 % de l'attente.** Accélérer la recherche ne se sentira presque pas ; éviter une correction inutile, oui.
L'affichage dans la page n'a pas été mesuré.

## Le programme seul, mesuré ici

| Étape | Avant | Après |
|---|---|---|
| Recherche et dossier, avec concepts (médiane, 45 questions) | 70 ms | 47 ms |
| Même étape, sans concepts | 9 ms | 7 ms |
| Contrôle d'un texte par programme | 9 ms | 3 à 9 ms selon la charge |

Ouvrir les livres la première fois demande environ 1 seconde ; ensuite, moins d'une milliseconde.

## Optimisations faites, gratuites

- Les livres s'ouvrent pendant que l'IA lit la question. **Effet attendu, pas encore mesuré en ligne.**
- Une même recherche n'est faite qu'une fois par question. Rien n'est gardé entre deux lecteurs.
- Résultats vérifiés identiques avant et après, sur 45 questions.
- Moins de corrections inutiles, voir `02`.

**Un coût caché.** Avec les concepts, l'IA reçoit en moyenne 4 410 lettres arabes au lieu de 2 460 : plus de preuves, donc un prix un peu plus haut par question. À mesurer au prochain essai.

## Dépenses exactes

| | |
|---|---|
| Autorisé | 2,00 $ |
| Dépensé | **1,3639 $**, 6 questions, 24 appels |
| Non utilisé | 0,6361 $ |
| Hors des six essais | 0 $ |

| Appel | Nombre | Coût |
|---|---|---|
| Analyse | 6 | 0,0434 $ |
| Rédaction | 6 | 0,4667 $ |
| Vérification | 9 | 0,6145 $ |
| Correction | 3 | 0,2394 $ |

Coût calculé avec les jetons rendus par le fournisseur et ses tarifs ; la facture n'a pas été consultée.
Avant chaque appel, le serveur refusait tout appel dont le coût maximal dépassait le reste. L'accès temporaire est révoqué, aucun ne reste.
