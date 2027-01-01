# Les stratégies, mesurées une fois sur le lot inédit

200 cas : 130 retraits et 70 transformations. 108 phrases trompeuses, 42 incomplètes, 344 indépendantes. Le programme a été figé avant (`programmes-avant-final.sha256`) ; résultat brut dans `mesure-finale.txt`.

| Stratégie | Trompeuses laissées | Averties | Suspendues | Justes perdues | Justes averties | Réponses vidées |
|---|---|---|---|---|---|---|
| A, publiée | 108 | 0 | 0 | 0 | 0 | 0 |
| B, avis général | 0 | 108 | 0 | 0 | 323 | 0 |
| C, paragraphe | 93 | 0 | 15 | 19 | 0 | 0 |
| D, tout retirer | 0 | 0 | 108 | 320 | 0 | 121 |
| E, liens, sévère | 54 | 0 | 54 | 104 | 0 | 18 |
| F et G, liens gradués | 55 | 32 | 21 | 34 | 56 | 0 |

La colonne A ne compte pas l'avis « Passage retiré » déjà affiché à l'endroit du retrait.
D retire tout : ce n'est pas une réussite. **G est retenue** : même protection que E, trois fois moins de phrases justes perdues, aucune réponse vidée.

Phrases trompeuses laissées par G, par famille : négation 0/8, condition 3/9, exception 3/8, restriction 5/10, avis contraire 1/5, auteur 2/7, école 3/6, récit 4/8, preuve 3/4, passages éloignés 3/7, titre et liste 9/9, question 2/6, tableau 9/9, résumé 3/6, deux situations 5/6.
Transformations : 35 changements, 29 vus, 4 incertains, 2 non vus. 35 sens gardés : 18 reconnus, 2 incertains, 15 soupçonnés à tort.

Après cette mesure, les tableaux et listes ont été améliorés (`mesure-apres-reglage.txt` : 42 laissées, 25 justes perdues). Ce chiffre **ne prouve rien**, le lot étant alors connu.
Sur les vraies réponses, 414 retraits simulés : G garde 97 % des lignes affichées, D 84 %.
Limites du lot : écrit par une IA, peu de cas par langue, frontière parfois discutable entre « trompeuse » et « incomplète ».
Coût projeté : 0 $ pour G ; pour les liens déclarés par l'IA, quelques mots de plus par réponse, à mesurer.
