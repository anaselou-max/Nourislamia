# 02 — Résultats réels de l'IA

Version figée : commit `e6d1475`. Essai du 30/12/2026. **0,9447 $ sur 1 $. Budget clos.**

## Ce qui a tourné

| Passe | Prévu | Fait |
|---|---:|---:|
| B, paires | 21 | **21** |
| B, historiques | 6 | **6** |
| C, paires avec les signaux du programme | 21 | **4** |
| B répétée dans un autre ordre | 21 | **0** |

L'essai s'est arrêté seul : le reste (0,055 $) ne couvrait plus la borne d'un appel. **La stabilité de l'IA n'est donc pas mesurée.** Seul indice : sur les 13 passages vus en B puis en C, le même rôle 13 fois, la même lettre 12 fois.

## Ce que l'IA a vu (B)

| | Paires | Historiques | Ensemble |
|---|---:|---:|---:|
| Trompeurs vus | **24 / 28** | **15 / 16** | 39 / 44 |
| Trompeurs pris pour une preuve | 3 | 0 | 3 |
| Trompeur rangé en contexte | 1 | 0 | 1 |
| Abstention sur un trompeur | 0 | 1 | 1 |
| Preuves refusées à tort | 1 / 28 | 1 / 38 | 2 / 66 |
| Preuve rangée en contexte | 0 | 1 | 1 |
| Textes utiles refusés à tort | 3 / 9 | – | 3 / 9 |
| Précision | 0,96 | 0,94 | 0,95 |
| Rappel (sensibilité) | 0,86 | 0,94 | 0,89 |
| F1 | 0,91 | 0,94 | 0,92 |
| Spécificité | 0,96 | 0,97 | 0,97 |

Intervalle à 95 % du rappel : 0,69 à 0,94 sur les paires, 0,72 à 0,99 sur les historiques.

- Lettre exacte sur les paires : 37 sur 65. L'IA sait mieux dire « autre cas » que choisir entre I, J et K.
- Citations : 131 fiches sur 131 portent un extrait exact du passage. Aucun texte inventé.
- **Une fiche manque** : sur N01, l'IA a rendu six fiches pour sept passages. Le programme l'a vu ; sans lui, l'oubli serait passé inaperçu.
- L'IA hésite sur 64 passages sur 119 et demande une relecture humaine sur 3.

## Un appel bloqué, non facturé

Le tout premier appel a été arrêté par le réseau de la session, avant de quitter la machine. L'outil l'avait compté 0,0603 $ par prudence. L'entrée a été retirée avant l'essai et l'envoi refait : 0 $ réel. L'adresse de la version d'essai a été autorisée par le propriétaire.

L'accès temporaire est révoqué, zéro restant. Le nom du modèle est retiré des données publiées. Rien d'autre n'a été modifié.
