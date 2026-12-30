# 03 — Programme et IA comparés

| Paires, 28 trompeurs et 28 preuves | A programme | B IA | C programme puis IA (rejeu) | D IA puis programme (rejeu) |
|---|---:|---:|---:|---:|
| Trompeurs vus | 12 | **24** | 10 | 23 |
| Mis à examiner | 0 | 0 | 0 | 2 |
| Pris pour une preuve | 16 | 3 | 18 | **2** |
| Preuves refusées à tort | 2 | 1 | 1 | **0** |
| Textes utiles refusés, sur 9 | 0 | 3 | 0 | 1 |
| Précision | 0,86 | 0,96 | 0,91 | 1,00 |
| Rappel | 0,43 | 0,86 | 0,36 | 0,82 |
| F1 | 0,57 | 0,91 | 0,51 | 0,90 |
| Spécificité | 0,93 | 0,96 | 0,96 | 1,00 |

| Historiques, 16 trompeurs et 38 preuves | A | B | C (rejeu) | D (rejeu) |
|---|---:|---:|---:|---:|
| Trompeurs vus | 5 | **15** | 4 | 9 |
| Mis à examiner | 0 | 1 | 1 | 4 |
| Pris pour une preuve | 11 | **0** | 11 | 3 |
| Preuves refusées à tort | 0 | 1 | 0 | 1 |
| F1 | 0,48 | 0,94 | 0,40 | 0,69 |

- **B contre A**, mêmes passages : sur les paires, 14 trompeurs vus par l'IA seule, 2 par le programme seul (McNemar exact, p = 0,004). Sur les historiques : 11 contre 1 (p = 0,006). Les passages d'une même question ne sont pas indépendants : ces p sont trop optimistes.
- **C ne sert à rien** : le programme laisse passer 16 trompeurs que l'IA ne voit donc jamais. Un filtre gratuit ne peut pas choisir ce qu'on montre à l'IA.
- **C réelle** : 4 questions, 13 passages, aucune différence de rôle avec B. Trop peu pour conclure.
- **D protège mieux les preuves, mais une de ses règles nuit** : « texte opposé : il garde sa place » a remis trois trompeurs parmi les contre-arguments. La règle se fie au plan, qui se trompe.

## Pistes calculées après coup

Elles ont été choisies en connaissant les résultats : ce ne sont **pas** des mesures.

| Variante, ensemble | Vus / 44 | À examiner | Pris pour une preuve | Preuves refusées / 66 |
|---|---:|---:|---:|---:|
| D sans la règle du texte opposé | 35 | 6 | 2 | 1 |
| IA, et un doute du programme envoie à examiner | 39 | 3 | 1 | 2 |
| Un doute de l'un ou de l'autre suffit | 42 | 0 | 1 | 3 |

Détail : `docs/qualite/v14/mesures.json` et `suite.json`.
