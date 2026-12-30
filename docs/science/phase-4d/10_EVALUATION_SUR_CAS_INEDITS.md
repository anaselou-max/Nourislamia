# 10 — Évaluation sur des cas inédits
**Jugement d'une IA seule. Aucune relecture humaine.**

## Dans quel ordre
1. Questions et plans des 13 cas (V01 à V13) écrits et figés.
2. Sélecteur figé, sans avoir lu ces cas (`eaa1a0e`).
3. 415 passages notés un par un, sans voir le tri, et enregistrés.
4. **Première mesure.**
5. Le rejeu des 28 plans réels montre 7 passages cités perdus : trois règles corrigées, d'après ces plans.
6. **Seconde mesure.**

| | Donnés | Mauvais | A /70 | B /50 | D /35 | C /47 |
|---|---|---|---|---|---|---|
| Moteur 4C | 415 | 36,9 % | 70 | 50 | 35 | 47 |
| 4D, première mesure | 334 | 27,5 % | 69 | 49 | 34 | 38 |
| **4D, version finale** | 351 | 29,1 % | 69 | 49 | 34 | 43 |

**La première est la seule mesure vraiment à l'aveugle.** La seconde est un peu moins bonne en bruit, meilleure en compléments. Ses corrections viennent des 28 plans, pas des 13 cas, mais le premier résultat était déjà connu.

## Par question, version finale
| Cas | Donnés avant → après | Mauvais avant → après |
|---|---|---|
| V01 | 32 → 26 | 9 → 6 |
| V02 | 30 → 24 | 5 → 3 |
| V03 | 37 → 36 | 6 → 5 |
| V04 | 17 → 17 | 4 → 4 |
| V05 | 32 → 27 | 14 → 9 |
| V06 | 34 → 29 | 7 → 4 |
| V07 | 38 → 33 | 18 → 13 |
| V08 | 36 → 32 | 23 → 19 |
| V09 | 38 → 33 | 10 → 7 |
| V10 | 41 → 19 | 36 → 15 |
| V11 | 34 → 31 | 14 → 11 |
| V12 | 34 → 32 | 5 → 4 |
| V13 | 12 → 12 | 2 → 2 |

## Limites
- La même IA a écrit les questions, les plans, les notes et le programme. Le résultat est sans doute trop beau.
- 13 questions : un ou deux passages changent un pourcentage.
- Les 52 questions réservées n'ont pas été ouvertes.
- Ces 13 cas sont maintenant connus : ne plus les présenter comme indépendants.
