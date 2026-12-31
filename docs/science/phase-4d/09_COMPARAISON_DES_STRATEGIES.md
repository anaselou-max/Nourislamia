# 09 — Comparaison des stratégies
**Jugement d'une IA seule. Aucune relecture humaine.**

« Mauvais » : hors sujet, trompeur ou critique. Deux jeux : 13 questions connues (8 de la 4C rejouées, 5 nouvelles), 13 cas de validation.

## Jeu connu : 490 passages
| Stratégie | Donnés | Mauvais | dont H, I | A /51 | B /30 | D /28 | C /86 | Précision | Jetons |
|---|---|---|---|---|---|---|---|---|---|
| A. Moteur 4C | 490 | 45,1 % | 24 | 51 | 30 | 28 | 86 | 47 % | 239 000 |
| B. Sous-questions strictes | 270 | 25,6 % | 14 | 41 | 23 | 21 | 70 | 64 % | 145 000 |
| C. Fonction documentaire | 382 | 34,3 % | 21 | 51 | 30 | 27 | 79 | 57 % | 193 000 |
| D. Voisins contrôlés seulement | 433 | 40,0 % | 23 | 51 | 30 | 27 | 83 | 52 % | 216 000 |
| F. Second commentaire seulement | 482 | 45,9 % | 24 | 51 | 30 | 28 | 86 | 48 % | 234 000 |
| **G. Combinaison retenue** | **385** | **36,4 %** | 23 | **51** | **30** | 27 | 81 | 57 % | 194 000 |
| H. G + modèle libre, prudent | 329 | 32,2 % | 19 | 49 | 29 | 23 | 78 | 61 % | 171 000 |
| H. G + modèle libre, moyen | 256 | 22,3 % | 12 | 46 | 26 | 19 | 69 | 69 % | 132 000 |
| H. G + modèle libre, sévère | 166 | 12,0 % | 4 | 34 | 15 | 14 | 54 | 77 % | 86 000 |

E (réponses et exceptions liées) est contenue dans G.

## Cas de validation : 415 passages
| Stratégie | Donnés | Mauvais | dont H, I | A /70 | B /50 | D /35 | C /47 | Précision | Jetons |
|---|---|---|---|---|---|---|---|---|---|
| A | 415 | 36,9 % | 16 | 70 | 50 | 35 | 47 | 63 % | 203 000 |
| B | 276 | 19,6 % | 9 | 66 | 43 | 32 | 37 | 80 % | 140 000 |
| C | 343 | 27,1 % | 15 | 69 | 49 | 34 | 43 | 72 % | 168 000 |
| D | 379 | 33,0 % | 16 | 70 | 49 | 34 | 46 | 66 % | 187 000 |
| E | 352 | 29,0 % | 15 | 69 | 49 | 34 | 43 | 70 % | 174 000 |
| F | 414 | 37,0 % | 16 | 70 | 50 | 35 | 47 | 63 % | 202 000 |
| **G** | **351** | **29,1 %** | 15 | **69** | **49** | 34 | 43 | 70 % | 174 000 |
| H prudent | 324 | 24,7 % | 12 | 68 | 49 | 34 | 42 | 75 % | 160 000 |
| H moyen | 267 | 19,5 % | 9 | 66 | 42 | 31 | 38 | 80 % | 133 000 |
| H sévère | 208 | 13,0 % | 6 | 58 | 35 | 28 | 32 | 86 % | 102 000 |

## Le vrai compromis
Aucune stratégie n'atteint à la fois moins de 5 % de mauvais passages et 98 % des indispensables. Même le réglage le plus sévère laisse 12 à 13 % de mauvais, et perd alors un indispensable sur six à un sur trois. **G est retenue : elle préfère un passage inutile à une preuve perdue.**

H est mesuré avec bge-reranker-v2-m3, modèle libre, sur cette machine, sans service extérieur. 570 Mo : trop lourd pour le site actuel. Il ne sert ici qu'à mesurer.
