# 09 — Protocole A / B / C / D
> Évaluation préliminaire faite par une IA. **Aucune validation humaine.**

**Préparé seulement. Rien n'est lancé.** Un essai demande ton accord et un budget.

## Les quatre bras
| | Moteur actuel | Moteur amélioré |
|---|---|---|
| **Bibliothèque actuelle** | A | C |
| **Bibliothèque enrichie** | B | D |

- **Moteur actuel** : version de la 4C (`NOUR_CONTROLE=4b`, `NOUR_CONTEXTE=4b`, `NOUR_SELECTION=4c`). **Amélioré** : corrections de la 4C et tri de la 4D.
- **Enrichie, étape 1** : les cinq livres possédés mais fermés. Gratuit, sans question de droits. **Étape 2** : nouveaux livres autorisés.
- Effet des livres : B − A et D − C. Effet du moteur : C − A et D − B. Si D dépasse la somme des deux gains, les deux se renforcent.

## Questions
- 24 questions **neuves**, écrites par une autre personne : 8 où un manque documentaire est attendu, 8 où la preuve est déjà possédée, 8 difficiles pour le raisonnement.
- Le type de chaque question est fixé **avant** l'essai, et caché aux évaluateurs.
- Ni les 15 cas du document 06, ni nos anciens jeux, tous connus. Les 52 questions réservées restent fermées, sauf décision du propriétaire.

## Déroulement
1. Figer les quatre versions et leurs empreintes.
2. Trois essais par question et par bras : 24 × 4 × 3 = **288 réponses**. À 0,39 $ la réponse (moyenne 4C), environ **112 $**.
3. Version réduite : 8 questions, 3 essais, 4 bras = 96 réponses, environ **37 $**. Elle ne montre qu'un gros effet.
4. Ordre mélangé, plafond de dépense, arrêt sur faute critique.

## Notation
- Deux personnes qualifiées, séparément, sans connaître le bras ; une troisième si elles divergent. Leur nom ne va jamais dans le dépôt.
- Une IA peut compter, **jamais** valider.

| Mesure | Réussite |
|---|---|
| Fautes critiques | aucune de plus dans aucun bras |
| Réponse directe présente et juste | en hausse |
| Conditions et exceptions attendues | part retrouvée |
| Avis attribué à la bonne personne | toutes vérifiées dans le livre |
| Passages hors sujet ou trompeurs | pas de hausse |
| Phrases justes retirées | en baisse |
| Coût et temps | rapportés |

## Lecture prévue, écrite à l'avance
| Résultat | Conclusion |
|---|---|
| B − A net, surtout sur les 8 questions « manque attendu » | l'hypothèse documentaire est confirmée |
| C − A net, B − A faible | le moteur d'abord |
| B plus bruyant que A | enrichir sans tri nuit |
| Écarts plus petits que la variation entre trois essais | on ne conclut pas |

## Outils gratuits déjà prêts
`outils/qualite/impact-4d1.py` (registres et comptage), `outils/recherche/rejeu-4c.mjs` (rejouer la recherche), dossiers A et B, `docs/qualite/v10/references-b.json`.
