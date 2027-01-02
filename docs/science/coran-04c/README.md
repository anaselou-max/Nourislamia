# CORAN 04C — bilan (02/01/2027)

0 $ dépensé, aucun appel payant, rien en ligne, rien dans `main`. Branche `claude/sharp-allen-fy23ef`.
Ce bilan porte sur des **textes inventés** et une **IA rédactrice simulée** : ce n'est pas une amélioration démontrée de la vraie IA. Aucune relecture humaine.

## Résultat sur 70 textes inédits, ouverts une seule fois

136 phrases trompeuses, 573 phrases justes, 140 retraits. « Laissée » : trompeuse et affichée sans aucun signe.

| | Trompeuses laissées | Averties | Suspendues | Justes perdues | Justes averties à tort |
|---|---|---|---|---|---|
| A, en ligne | 136 (100 %) | 0 | 0 | 0 | 0 |
| B, CORAN 04B | 98 (72 %) | 26 | 12 | 7 | 30 (5 %) |
| **C, règles améliorées, gratuites** | **66 (49 %)** | 62 | 8 | 2 | 87 (15 %) |
| D, liens déclarés seuls : parfaits / par IA / abîmés | 7 / 14 / 65 | 129 / 122 / 71 | 0 | 0 | 33 / 49 / 40 |
| E, déclarés + règles, sans arbitrage | 5 / 11 / 36 | 123 / 117 / 92 | 8 | 2 | 111 / 123 / 117 |
| **F, consolidée** | 6 / **11 (8 %)** / 35 | 122 / 117 / 93 | 8 | 3 / 2 / 3 | 50 / 104 (18 %) / 110 |

Sens perdus et laissés sans signe (D, E, F : liens déclarés par l'IA simulée ; une phrase peut compter dans deux colonnes) :

| | Conditions /15 | Exceptions /22 | Négations /8 | Restrictions /36 | Conclusions /4 | Avis, auteurs /18 |
|---|---|---|---|---|---|---|
| A | 15 | 22 | 8 | 36 | 4 | 18 |
| B | 12 | 19 | 5 | 26 | 2 | 14 |
| C | 7 | 17 | 5 | 26 | 1 | 4 |
| D | 0 | 4 | 0 | 5 | 0 | 1 |
| E | 0 | 3 | 0 | 3 | 0 | 0 |
| F | 0 | 3 | 0 | 4 | 0 | 0 |
| F, liens abîmés | 1 | 7 | 6 | 13 | 0 | 3 |

- Réponses vidées : 0 partout. Temps : moins de 3 ms par réponse. Texte ajouté à l'écran par F : 1,65 avis court par retrait.
- Objectifs écrits d'avance (10 %, 2 %, 20 %) : **atteints par F avec des liens déclarés, en simulation ; manqués par C, et par F si un lien sur trois est oublié.**
- D fait presque aussi bien que F quand les liens sont bons, avec deux fois moins d'avis inutiles. F sert quand ils sont mauvais : 35 laissées au lieu de 65.
- F avertit, il supprime rarement. Une phrase trompeuse avertie reste affichée.

## Limites à connaître
- L'auteur du lot et le second lecteur, deux IA, sont d'accord sur 90 % des phrases (kappa 0,66). Le second juge 66 phrases « trompeuses » sans danger. Sur les 69 que les deux jugent trompeuses : B en laisse 46, C 30, F 2.
- Le rédacteur simulé est de la même famille que l'IA du site et n'écrivait pas lui-même les réponses : la vraie IA peut déclarer moins bien.
- Un défaut a été corrigé après la mesure (un « ⟧ » en trop restait affiché) ; la mesure refaite est identique (`FIGE.txt`).
- Le contrôle des **reformulations** (sens changé d'une phrase à l'autre) échoue sur 60 paires neuves : 15 changements vus sur 30, 21 fausses alertes sur 30. **Écarté.**
- Le programme 04B d'origine n'avait pas été gardé dans git : il a été reconstitué. Ses résultats sont identiques, son empreinte non.

## Les 20 réponses
1. **Pourquoi 55 sur 108 échappaient ?** Le contrôle cherchait des mots de liaison. Or le sens tient surtout à la **place** : la phrase lue juste après un vrai retrait est trompeuse dans 54 cas sur 84. Causes : légende ou intitulé de tableau 8, condition 7, pronom 6, changement de personne 6, changement de sujet 5, négation implicite 5, citation introduite 4, conclusion indirecte 4, exception 3, paragraphes éloignés 3, dépendance implicite 2, temps 2 (`causes-55.csv`).
2. **Combien identifiées maintenant ?** 49 des 55, sans IA (au total, 102 des 108). Ces cas sont connus : cela ne prouve rien.
3. **Cas inédits ?** Sans IA, 70 sur 136 (04B : 38). Avec liens déclarés, 125 sur 136, en simulation.
4. **Phrases exactes encore supprimées ?** 2 sur 573 (04B : 7). Sur les anciennes 34 : 1 reste supprimée, 5 sont averties, 28 affichées (`pertes-34.csv`).
5. **Négations perdues ?** 5 sur 8 sans IA ; 0 avec liens déclarés ; 6 si les liens sont mauvais. Huit cas : trop peu pour conclure.
6. **Conditions ?** 7 sur 15 sans IA ; 0 avec liens déclarés.
7. **Exceptions ?** 17 sur 22 sans IA ; 3 avec liens déclarés. C'est le point le plus faible des règles gratuites.
8. **Le graphe aide-t-il ?** Oui, c'est l'essentiel du gain : sans lui, C laisse 94 phrases au lieu de 66.
9. **L'IA peut-elle déclarer de faux liens ?** Oui. Sur 40 textes relus par programme : 6 justifications circulaires, 2 étiquettes illisibles, 1 bloc inexistant ; et des oublis, que l'on ne voit pas toujours.
10. **Contrôler gratuitement ?** `valider()` : bloc inexistant, cercle, conclusion sans appui, avis fondus, auteur ou source faux, réserve absente. Structure trop trouée : elle est refusée et les règles gratuites décident. Un lien **oublié** n'est vu que si la règle de voisinage le soupçonne.
11. **Sept améliorations distinctes ?** Non. 04 nettement ; 02 (3 phrases) et 03 (1 phrase) un peu ; 01 seulement contre les avis inutiles, sur les anciens cas ; 07 quand les liens sont mauvais ; 05 a fourni l'examen ; 06 est écartée pour les reformulations.
12. **Transférables tout de suite ?** Techniquement : 01 à 04, la mise à l'écart des 87 citations et les 87 signes. Aucune n'est branchée ; C laisse encore la moitié des phrases trompeuses.
13. **Lesquelles demandent une IA ?** Seulement la déclaration des liens, dans l'appel qui écrit déjà la réponse. L'avis religieux demande une personne.
14. **Appels par question ?** 2, comme aujourd'hui : un pour choisir les recherches, un pour répondre. Zéro appel de plus.
15. **Coût ?** Estimé, jamais mesuré : environ 0,049 $ par question aujourd'hui, 0,053 $ avec structure, soit +0,004 $ (+8 %) ; fourchette du surcoût : 0,001 à 0,011 $ (`outils/coran-04c/couts.mjs`).
16. **Les 87 signalées ?** Oui, 74 + 13 sans recoupement, 87 vues sur 87 dans la version privée servie localement. Deux peuvent aujourd'hui arriver à l'IA de Nour, aucune à l'Espace Imam (`DOSSIERS.md`).
17. **Les 1 149 dédoublonnés ?** Oui : 549 + 600, aucun doublon ; regroupés, 822 décisions. Avec les 561 de BIBLIO : 1 710 dossiers, 1 383 décisions.
18. **Prochain essai ?** 12 questions, chacune avec et sans structure : `PROTOCOLE.md`. Prêt, verrouillé, non lancé.
19. **Budget maximal ?** 3 $, arrêt automatique avant dépassement ; coût moyen estimé 1,12 $.
20. **Priorité avant toute activation ?** Empêcher les deux citations fautives d'as-Sa'di (4:33 et 7:20) d'arriver à l'IA : gratuit, programme écrit et essayé, reste à brancher puis à publier avec ton accord. Ensuite l'essai de 12 questions.

## Fichiers
`CRITERES.md` et `FIGE.txt` (écrits avant la mesure) · `mesure-finale.txt` · `causes-55.csv` · `pertes-34.csv` · `registre-87.csv` · `dossiers-uniques.csv` · `prioritaires-30-etape-1.csv`, `-2.csv` · `PROTOCOLE.md` · `DOSSIERS.md` · `APERCU.md` · `../../architecture/agents-01/`.
