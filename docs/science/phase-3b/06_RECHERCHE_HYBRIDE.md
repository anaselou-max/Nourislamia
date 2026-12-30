# 06 — Recherche hybride

`api/_hybride.js`. Huit composants, chacun s'allume ou s'éteint. Dans le moteur : `NOUR_HYBRIDE=1`, version d'essai seulement, **éteint**, jamais essayé avec la vraie IA.

| Composant | État | Raison |
|---|---|---|
| Mots (BM25, sans seuil) | gardé | base solide dès que la demande est en arabe |
| Racines (ISRI) | gardé | gratuit, 0,2 ms, gain au premier rang ; réécrit en JavaScript, **0 écart sur 36 999 mots** avec l'original |
| Dictionnaire | gardé | aide sur les sujets connus seulement |
| Suite exacte de mots | éteint | aucun gain, deux fois plus lent |
| Sens | éteint | utile, mais demande un modèle hébergé : voir 05 et 13 |
| Graphe | éteint | aucun gain, davantage de faux |
| Limite par livre | éteint | aucun gain |
| Reclassement | éteint | les modèles essayés **dégradent** le classement |

Le sens et le reclasseur sont fournis de l'extérieur. Absents ou en panne, le reste continue et le dit. Un repère inconnu qu'ils rendraient est refusé.

## Ablation, jeu final, question brute
Mesurée avec le code lui-même : [final](../../qualite/v4.5/ablation-fin.json), [développement](../../qualite/v4.5/ablation-dev.json).

| | 1er rang | 5 premiers | 10 premiers | Classement (nDCG) |
|---|---|---|---|---|
| Réglage gardé : mots, racines, dictionnaire | 11 % | 16 % | 20 % | 0,110 |
| sans les mots | 10 % | 16 % | 20 % | 0,105 |
| sans les racines | 9 % | 14 % | 20 % | 0,103 |
| sans le dictionnaire | 7 % | 10 % | 14 % | 0,069 |
| avec la suite exacte | 9 % | 16 % | 20 % | 0,105 |
| avec le graphe | 7 % | 16 % | 20 % | 0,100 |
| avec la limite par livre | 11 % | 16 % | 19 % | 0,110 |
| **avec le sens (`gte`)** | **18 %** | **33 %** | **41 %** | **0,208** |

Mots et racines sont presque interchangeables : retirer l'un coûte peu. Aucun des deux n'est indispensable tant que l'autre reste. Le graphe ajoute 17 réponses fausses à des questions qui restaient sans réponse.

`gte` seul donne 16 %, 34 %, 40 % : la fusion n'est qu'à égalité avec lui.

**Avec le meilleur modèle, la fusion nuit.** BGE-M3 seul : 40 %, 56 %, **59 %**. Fondu avec racines et dictionnaire (poids double) : 15 %, 41 %, 50 %. Une recherche hybride n'est donc **pas justifiée** pour une question brute : le bon modèle de sens seul fait mieux. Les poids n'ont pas été réglés après coup sur ce jeu.

## Avec les recherches écrites par l'IA
Les quatre plans réels, rejoués. Passages attendus dans les 10 premiers, sur 14 :

| Mots + racines | `gte` | `e5-base` | BGE-M3 | Mots + `gte` | Mots + `e5-base` | Mots + BGE-M3 |
|---|---|---|---|---|---|---|
| **10** | 6 | 8 | 7 | 10 | **11** | 10 |

**Quand l'IA traduit déjà la question en termes arabes, le sens n'ajoute presque rien.** Quatre questions seulement, qui ont servi au diagnostic : un indice à confirmer.

## Dans le moteur complet, mêmes quatre questions
[Rejeu](../../qualite/v4.5/essais/rejeu-fondue.json) : passages attendus **7 → 12 sur 14**, dont toute la règle du don du malade. Prix : environ un tiers de texte en plus pour l'IA, et la majorité des passages ajoutés sont hors sujet. En B2, la place manquait : d'anciens passages sont sortis.

## Se taire
Le sens répond toujours quelque chose : 0 silence sur 12. Un seuil sur la ressemblance de `gte` (0,60, choisi au développement) rend **10 silences sur 12** au jeu final, pour 1 bonne réponse perdue sur 37. Dans le moteur, la recherche fondue ne sert que si le sujet est reconnu.
