# 09 — Mesures et limites

Aucun de ces nombres ne mesure la justesse religieuse de l'app. Notes d'une IA seule.

## Trompeurs vus

| Jeu | Étiquette 4D.3 | Auditeur, programme |
|---|---:|---:|
| 4C, connu | 6 / 19 | 5 / 19 |
| 4D, connu | 5 / 15 | 6 / 15 |
| N01 à N06, connu | 2 / 16 | **5 / 16** |
| **Trois jeux connus** | **13 / 50** | **16 / 50** |
| Paires, neuf | 8 / 28 | **12 / 28** |

## Preuves mises en doute à tort (aucune n'est supprimée)

| Jeu | Étiquette 4D.3 | Auditeur, programme |
|---|---:|---:|
| 4C | 5 / 72 | 5 / 72 |
| 4D | 17 / 149 | 5 / 149 |
| N01 à N06 | 0 / 38 | 0 / 38 |
| **Trois jeux connus** | **22 / 259** | **10 / 259** |
| Paires | 0 / 28 | 2 / 28 |

Preuves, conditions, exceptions et divergences **perdues : 0**, car l'auditeur ne retire rien.

Sur ces 27 questions connues, le gain vient surtout de doutes inutiles en moins. Les 5 / 16 ont été obtenus après étude de ces 16 passages ; les 12 / 28 sont plus crédibles.

## Les approches comparées

| Approche | Résultat | Coût par question | Temps | Mémoire | Entretien |
|---|---|---|---|---|---|
| Programme | ci-dessus | 0 | moins de 0,1 s | négligeable | listes d'actes et d'états à tenir |
| NLI local (339 Mo) | 4 / 16 puis 3 / 28 | 0 | environ 2 s par passage | 1 Go | lourd pour un serveur sans machine dédiée |
| Reclasseur BGE (571 Mo) | 2 / 16 puis 16 / 28 : instable | 0 | environ 2 s par passage | 1,2 Go | idem |
| IA conditionnelle | **non mesuré** | environ 0,11 $, 0,16 $ au plus | 30 à 50 s, estimé | aucune | une consigne |

Coût estimé pour Q15 : 34 000 signes, soit environ 28 000 jetons lus (0,056 $) et 5 000 à 9 000 écrits (0,05 à 0,09 $), aux tarifs de `_couts.js`. Sans risque repéré, l'audit ne coûte rien : c'est le cas de R12 et de Q14.

**Dépense de la phase : 0 $.**

## Objectif atteint ?

En partie. 2 → 5 sur 16 sans perdre de preuve. **Onze trompeurs sur 16 échappent encore au programme**, et aucun modèle local essayé ne les voit de façon stable.
