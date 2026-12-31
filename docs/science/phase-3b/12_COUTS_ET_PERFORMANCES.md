# 12 — Coûts et performances

## Dépensé
Quatre essais réels : **0,8779 $ sur 1,50 $.** Rien d'autre. Aucun abonnement, aucun service nouveau.

| Appel | Coût moyen | Temps moyen |
|---|---|---|
| Analyse de la question | 0,008 $ | 3,2 s |
| Rédaction | 0,085 $ | 22,0 s |
| Relecture | 0,080 $ | 32,3 s |
| Correction, puis nouvelle relecture (B3 seulement) | 0,184 $ | 55,7 s |

Par question : 0,06 à 0,38 $, moyenne **0,22 $** ; 24 à 125 s, moyenne **73,5 s**.

## Mesuré ici (processeur, 4 cœurs, sans carte graphique)
| Méthode | Par question | Mémoire | Index |
|---|---|---|---|
| Mots, BM25 | 10 ms | — | déjà prêt |
| Moteur complet, sans IA | 28 ms | 313 Mo, tout compris | — |
| Racines ISRI | 0,2 ms | en mémoire | fait au premier appel |
| Lemmes CAMeL | 0,3 ms | base de 40 Mo | — |
| `e5-small` | 8 ms | 0,5 Go | 8,5 Mo |
| `e5-base` | 20 ms | 0,8 Go | 17 Mo |
| `gte` | 22 ms | 0,9 Go | 17 Mo |
| BGE-M3 | 31 à 53 ms | 1,1 Go | 22,6 Mo |

Index des livres, une seule fois : `e5-small` 115 s, `gte` 293 s, `e5-base` 245 s. Reclasseurs : voir 05 ; mesurés pendant que d'autres calculs tournaient, donc **trop lents d'une part inconnue**.

La recherche fondue de `_hybride.js` prend 85 à 170 ms, l'essentiel dans la partie mots.

## Estimé, non mesuré
- Recherche fondue : 34 % de signes en plus dans les livres transmis. Sur une rédaction, **1 à 2 centimes de plus par question**.
- BGE-M3 chez Vercel : modèle de 569 Mo. [Vercel accepte](https://vercel.com/docs/functions/limitations) 250 Mo par fonction, jusqu'à 5 Go avec les « grandes fonctions » ; mémoire 2 Go en offre gratuite, 4 Go en payante. **Faisable sur le papier, jamais essayé.** Le premier démarrage sera lent, sans chiffre à donner.
- Prix d'un appel à l'IA pour l'analyse seule : 0,008 $. Une évaluation de 100 questions neuves avec le vrai plan de l'IA coûterait **environ 0,80 $**.
