# Phase 4D.3 — Deux livres de plus, et les preuves trompeuses

30/12/2026. **1,6895 $ sur 3,50 $, budget clos.** Six réponses de la vraie IA. Rien en ligne, aucun livre importé, 52 questions réservées non ouvertes. Lecture par une IA seule, **aucune validation humaine**.

## Verdict
**Un livre bien choisi peut transformer une réponse (R12 : 73 → 92). Un livre ouvert peut aussi ne servir à rien (Q15 : dix passages reçus, aucun cité).** Le moteur ne sait pas encore reconnaître un passage proche mais inapplicable.

## Les treize réponses
| | Question | Réponse |
|---|---|---|
| 1 | Les passages trompeurs augmentent-ils ? | **Non : 20 → 19.** Le taux monte parce que le total baisse, de 177 à 146 |
| 2 | Les deux livres améliorent-ils ? | **Zad al-Ma'ad oui, sur R12. I'lam non.** Une seule question sur trois |
| 3 | Quels passages expliquent le progrès ? | `zadmaad/1:158`, `2:392`, `4:362` |
| 4 | Le vérificateur protège-t-il mieux ? | **Un peu** : six avertissements inutiles en moins. Mêmes refus. Il a encore abîmé Q15 B, corrigé depuis |
| 5 | Combien d'erreurs persistent ? | **13 sur 34**, dont 5 en partie ; 16 corrigées, 5 sans trace suffisante |
| 6 | Q14 demande-t-elle un livre de plus ? | **Aucun achat.** La règle est dans Al-Muwafaqat et Ar-Risala, possédés mais fermés |
| 7 | Les dix prochains livres ? | Zad al-Ma'ad, Al-Muwafaqat, Ar-Risala, I'lam, at-Tabari, al-Baghawi, al-Muhalla, Majmu' al-Fatawa, 'Abd ar-Razzaq, Taqrib |
| 8 | Proximité et applicabilité distinguées ? | **Non** : 2 trompeurs reconnus sur 16, en cas neufs |
| 9 | Fréquence des erreurs critiques ? | **0 sur 6 vues.** Trop peu pour rassurer : le vrai taux pourrait encore atteindre 39 % (borne à 95 %) |
| 10 | Coût par réponse ? | **0,28 $** en moyenne, de 0,13 à 0,45 $ |
| 11 | Problèmes techniques ? | applicabilité, passages non cités, bon passage non trouvé, trois hadiths non reçus, dossier trop long |
| 12 | Problèmes humains ? | conciliation de R12, sens de 3:413, nature du contrat de Q15, jeu neuf écrit par un autre |
| 13 | Lancer BIBLIO 01 ? | **Oui pour les éditions et les droits. Non pour importer** |

## Ce que cette phase contredit
- La moyenne de B (86,3 contre 80,7) **ne prouve pas** que les livres aident : Q14, à dossiers identiques, varie déjà de 6 points.
- Un livre pertinent ne suffit pas : encore faut-il que l'IA s'en serve.

## Ce qui a changé dans le code, éteint en ligne
- Deux corrections du contrôle et une consigne. **Jamais essayées avec la vraie IA.** Retour : `NOUR_CONTROLE=4d2`.
- Étiquette d'applicabilité : `NOUR_APPLICABLE=1`, éteinte par défaut.
- Lecture à dix rôles : écrite, testée, reliée à rien.

## Documents
| | |
|---|---|
| [01](01_ANALYSE_DES_11_ET_13_POUR_CENT.md) | De 11 à 13 % |
| [02](02_COMPARAISON_AVEC_ET_SANS_NOUVEAUX_LIVRES.md) | Avec et sans les livres |
| [03](03_ANALYSE_SCIENTIFIQUE_R12.md) | R12 |
| [04](04_ANALYSE_SCIENTIFIQUE_Q14.md) | Q14 |
| [05](05_ANALYSE_SCIENTIFIQUE_Q15.md) | Q15 |
| [06](06_EVALUATION_VERIFICATEUR_QUATRE_NIVEAUX.md) | Le vérificateur |
| [07](07_ETAT_DES_34_ERREURS.md) | Les 34 erreurs |
| [08](08_PERTINENCE_ET_APPLICABILITE_DES_PREUVES.md) | Proche ou applicable |
| [09](09_REGISTRE_DES_31_OUVRAGES.md) | Les 31 ouvrages |
| [10](10_PLAN_OUVERTURE_PROGRESSIVE.md) | Plan d'ouverture |
| [11](11_DOSSIERS_CONSEIL_SCIENTIFIQUE.md) | Dossiers à relire |
| [12](12_COUTS_ET_PERFORMANCES.md) | Coûts |
| [13](13_RECOMMANDATION_PHASE_SUIVANTE.md) | Suite |

Données et outils : `docs/qualite/v12/` ; `outils/qualite/` (`bilan-4d3.py`, `documents-4d3.py`, `registre-4d3.py`, `trompeurs-4d3.mjs`, `livres-q14.mjs`), `outils/recherche/applicabilite.mjs`, `outils/conseil/etapes-4d3.mjs`.
