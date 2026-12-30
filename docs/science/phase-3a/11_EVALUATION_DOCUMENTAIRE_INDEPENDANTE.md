# 11 — Évaluation de la recherche documentaire

84 questions neuves : 72 avec des passages attendus, notés **avant** les modifications ; 12 sans réponse dans les livres. Moteur figé (`mesure-3a`), mesuré **une seule fois**.

| Groupe | Trouvées avant | Trouvées après | R@5 | R@10 | P@5 | MRR | nDCG | Sans résultat | Faux seuls |
|---|---|---|---|---|---|---|---|---|---|
| connus | 7/24 | 16/24 | 0.67 | 0.67 | 0.68 | 0.56 | 0.28 | 6 | 2 |
| nouveaux | 1/24 | 17/24 | 0.71 | 0.71 | 0.62 | 0.61 | 0.36 | 4 | 3 |
| ecart | 1/24 | 1/24 | 0.04 | 0.04 | 0.03 | 0.01 | 0 | 18 | 5 |

Ensemble : **34 sur 72, contre 9.** R@10 0.47, P@5 0.56, MRR 0.39, nDCG 0.21.

| Autre mesure | Avant | Après |
|---|---|---|
| Sans résultat | 58/72 | 28/72 |
| **Faux résultat seul** | 5/72 | **10/72** |
| Abstention justifiée | 11/12 | 11/12 |
| Un sujet reconnu, juste ou non | 11/72 | 42/72 |
| Sujet reconnu et bon passage trouvé | 7/72 | 32/72 |

Erreurs d'attribution : non mesurables ici, car la recherche n'attribue rien. Voir le [graphe](05_GRAPHE_DE_CONNAISSANCES_V2.md).

## Par discipline
| Discipline | Trouvées avant | Trouvées après | R@5 | R@10 | P@5 | MRR | nDCG | Sans résultat | Faux seuls |
|---|---|---|---|---|---|---|---|---|---|
| mustalah | 0/11 | 5/11 | 0.45 | 0.45 | 0.62 | 0.45 | 0.23 | 5 | 1 |
| priere | 0/8 | 6/8 | 0.75 | 0.75 | 0.58 | 0.56 | 0.35 | 1 | 1 |
| jeune | 4/5 | 4/5 | 0.8 | 0.8 | 0.52 | 0.49 | 0.28 | 0 | 1 |
| transactions | 1/20 | 4/20 | 0.2 | 0.2 | 0.53 | 0.17 | 0.1 | 14 | 2 |
| purification | 1/3 | 3/3 | 1 | 1 | 0.7 | 0.78 | 0.37 | 0 | 0 |
| voyage | 0/1 | 0/1 | 0 | 0 | None | 0 | 0 | 1 | 0 |
| mariage | 0/3 | 3/3 | 1 | 1 | 0.8 | 1 | 0.52 | 0 | 0 |
| hajj | 0/3 | 2/3 | 0.67 | 0.67 | 0.67 | 0.67 | 0.45 | 0 | 1 |
| zakat | 1/1 | 1/1 | 1 | 1 | 0.67 | 1 | 0.33 | 0 | 0 |
| serment | 1/1 | 1/1 | 1 | 1 | 1 | 1 | 0.47 | 0 | 0 |
| sacrifice | 1/1 | 1/1 | 1 | 1 | 0.2 | 0.5 | 0.14 | 0 | 0 |
| jugement | 0/2 | 1/2 | 0.5 | 0.5 | 0.5 | 0.5 | 0.28 | 0 | 1 |
| vetement | 0/1 | 0/1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| heritage | 0/1 | 0/1 | 0 | 0 | None | 0 | 0 | 1 | 0 |
| medecine | 0/1 | 0/1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| peines | 0/3 | 1/3 | 0.33 | 0.33 | 0.2 | 0.07 | 0.05 | 2 | 0 |
| aliments | 0/1 | 1/1 | 1 | 1 | 1 | 1 | 0.47 | 0 | 0 |
| famille | 0/4 | 0/4 | 0 | 0 | 0 | 0 | 0 | 3 | 1 |
| adab | 0/1 | 1/1 | 1 | 1 | 0.67 | 1 | 0.36 | 0 | 0 |
| butin | 0/1 | 0/1 | 0 | 0 | None | 0 | 0 | 1 | 0 |

## À savoir
- Les questions et le dictionnaire ont été écrits **par la même IA, le même jour**. L'indépendance est donc limitée : seul le groupe « écart » est vraiment séparé, et il donne 1/24.
- Les faux résultats ont **doublé** : un dictionnaire plus large se trompe aussi plus souvent.
- La mesure porte sur le programme seul, pas sur l'IA ni sur son raisonnement.
- Une question sur le prix d'un train (ourdou) reçoit encore un passage.
- Les 52 questions réservées restent fermées.
