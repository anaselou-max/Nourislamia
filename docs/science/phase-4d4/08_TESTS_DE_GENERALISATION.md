# 08 — Tests inédits

## Le jeu par paires

`docs/qualite/v13/jeu-paires.json` : 21 questions, 65 jugements, dix types de paires et un cas où il faut refuser de conclure. Chaque passage change de rôle d'une question à l'autre. Noté **avant** toute mesure, moteur figé au commit `7588c3f`, mesuré une fois.

**Pas indépendant** : la même IA a écrit le programme, les questions et les notes. Ce jeu est maintenant connu.

| Lecture | Autre cas ou trompeur, vus sur 28 | Preuves mises en doute à tort, sur 28 | Utiles, sur 9 |
|---|---:|---:|---:|
| Étiquette 4D.3 | 8 | 0 | 0 |
| **Auditeur, programme** | **12** | **2** | 0 |
| Modèle local NLI | 3 | 1 | — |
| Reclasseur local BGE | 16 | 2 | — |

## Ce que le programme manque

16 cas sur 28 : oubli et repas volontaire, chaussons et ihram, dépôt et prêt, allaitement et vieillesse, mawquf et waqf dans un sens, extrait coupé.

## Ses deux erreurs

- P01a : chapitre du mariage, parce que l'exception (voyage pour un péché) y est écrite.
- P08b : contre-argument hanafite sur le waqf, acte mal reconnu.

Les deux passages restent transmis. Elles n'ont **pas** été corrigées après la mesure.

## Refuser de conclure

P11a (argent remis, contrat inconnu) : les deux textes restent « non lus », aucun n'est dit applicable. Savoir si l'IA demanderait le contrat n'est pas mesuré.

## Tests techniques, à part

20 tests dans `tests/phase4d4.test.mjs` : entrée refusée, extraits, protections, panne, interrupteurs, pages, présentations, retrait, trace. Une IA **simulée** vérifie l'assemblage ; elle ne dit rien de la vraie.

Les 52 questions réservées n'ont pas été ouvertes.
