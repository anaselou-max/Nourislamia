# 05 — Banc des contresens

509 cas locaux, gratuits : `node outils/qualite/contresens/banc.mjs [--lot 2|3] [--detail]`.
Phrases écrites par IA, sans relecture humaine. Les refus de la seconde lecture sont simulés.

## Résultats

Le premier passage est mesuré avant tout réglage sur le lot.

| Lot | Fautes | Cas justes | Fautes arrêtées, avant | Après | Justes gardées, avant | Après |
|---|---|---|---|---|---|---|
| 1 | 223 | 155 | 63 (28 %), moteur 2C | 223 | 152 | 154 |
| 2, écrit après les règles | 54 | 26 | 31 (57 %), premier passage | 54 | 23 | 24 |
| 3, écrit après le lot 2 | 38 | 13 | 17 (45 %), premier passage | 37 | 13 | 12 |

**Comment lire ce tableau.** Les chiffres « après » sont obtenus sur des phrases connues : ils prouvent qu'un défaut corrigé ne revient pas, pas que tout est vu. Face au lot 3, la règle de prudence, écrite sans nouveau mot, a fait passer de 17 à 32 sur 38 ; le reste vient de retouches faites en lisant ce lot. Aucun lot vierge n'a mesuré la version finale.

## Moteur 2C, par catégorie (lot 1)

| Catégorie | Avant | Après |
|---|---|---|
| 02 Mauvais référent | 0/26 | 26/26 |
| 03 Négation | 0/6 | 6/6 |
| 04 Exception | 0/25 | 25/25 |
| 05 Condition | 0/6 | 6/6 |
| 06 Deux hadiths confondus | 7/25 | 25/25 |
| 10 Faiblesse mal attribuée | 21/25 | 25/25 |
| 11 Authenticité mal attribuée | 2/5 | 5/5 |
| 12 Trop général | 0/6 | 6/6 |
| 14 Traduction | 0/24 | 24/24 |
| 20 Conclusion sans preuve | 3/25 | 25/25 |

Les vingt catégories : `docs/qualite/v3/2d/contresens-avant.json` et `contresens-apres.json`.

## Phrases justes perdues

Quatre sur 194 (C161, D009, D035, E051), par prudence. Un test échoue si ce nombre monte.

## Faute encore visible

E013 : un renvoi que ni les tables ni la prudence ne voient. Elle dépend des liens donnés par la seconde lecture, à essayer en réel.

## Langues

Les vingt langues sont couvertes. Toutes restent **non validées humainement**.
