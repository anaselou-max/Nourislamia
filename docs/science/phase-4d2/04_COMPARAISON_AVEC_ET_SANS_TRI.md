# 04 — Avec et sans le tri
> Huit réponses de la vraie IA. Même version, mêmes livres, mêmes plans, même contrôle. Protocole figé et poussé avant le premier appel ; textes notés sans savoir lequel était trié. Une IA seule a noté.

| Question | Sans tri | Avec tri | Écart |
|---|---|---|---|
| Q01 doute sur les ablutions | 82, réussie avec réserves | **94, réussie** | +12 |
| Q04 voyage interrompu | 77, partielle | **94, réussie** | +17 |
| Q14 lire un verset dans son contexte | 61, partielle | **66, partielle** | +5 |
| Q15 vendre ce qu'on n'a pas encore | 79, partielle | **94, réussie** | +15 |
| **Moyenne** | **74,8** | **87** | **+12,3** |

## Ce qui arrive à l'IA
| | Sans tri | Avec tri |
|---|---|---|
| Passages | 180 | 149 (−17 %) |
| Caractères | 200 412 | 169 788 (−15 %) |
| Hors sujet | 64 sur 177, **36,2 %** | 43 sur 146, **29,5 %** |
| Trompeurs | 20, **11,3 %** | 19, **13,0 %** |
| dont critiques | 4 | 4 |
| Hors sujet et trompeurs | 47,5 % | 42,5 % |

**Le tri n'enlève presque pas les passages trompeurs** : un seul sur vingt, aucun critique. Leur part monte, car le total baisse. L'objectif « moins de 5 % » reste loin.

## Preuves
- Preuves indispensables écrites dans le protocole : toutes transmises dans les deux réglages.
- Preuves principales et complémentaires : 26 et 26, aucune perdue.
- **Pertes** : deux conditions ou contextes et un avis divergent (Q15), un complément (Q14), cinq compléments faibles. Visible dans la réponse : non.

## Un effet qui n'est pas dû au hasard
La réponse de Q15 sans tri a perdu sa réponse directe parce que **la correction n'avait plus de place** : environ 162 000 jetons prévus pour un plafond de 150 000. Avec le tri, environ 147 000 : la correction a pu se faire.

## Ce qu'on ne peut pas dire
- Quatre paires, une réponse chacune. L'IA n'écrit jamais deux fois la même chose. Quatre écarts dans le même sens arrivent une fois sur huit par hasard : **ce n'est pas une preuve statistique**.
- Le tri change trois choses ensemble : les passages, leur étiquette et une consigne. On ne sait pas laquelle aide.
- Ne pas citer un passage trompeur ne prouve pas qu'il n'a pas influencé l'IA.
- Ces questions ont servi à régler le tri : elles ne sont pas neuves.

Données : `docs/qualite/v11/comparaison.json`.
