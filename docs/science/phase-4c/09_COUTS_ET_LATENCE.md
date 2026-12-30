# 09 — Coûts et latence
Mesurés sur les huit appels réels. Plafond : 4 $. **Dépensé : 3,1424 $.** Budget clos.

| Question | Appels | Jetons lus | Jetons écrits | Coût 4A → 4C | Durée 4A → 4C |
|---|---|---|---|---|---|
| Q01 | 4 | 68094 | 7530 | 0,156 → 0,211 $ | 44,8 → 44,9 s |
| Q03 | 6 | 152509 | 22252 | 0,232 → 0,528 $ | 75,3 → 128,3 s |
| Q04 | 6 | 149164 | 20557 | 0,389 → 0,504 $ | 113,8 → 119,8 s |
| Q05 | 6 | 152472 | 18381 | 0,203 → 0,489 $ | 56,9 → 105,2 s |
| Q12 | 5 | 152606 | 16959 | 0,394 → 0,475 $ | 122,3 → 101,1 s |
| Q13 | 4 | 47255 | 7656 | 0,184 → 0,171 $ | 54,6 → 45,7 s |
| Q14 | 6 | 131482 | 20597 | 0,209 → 0,469 $ | 70,1 → 124,1 s |
| Q15 | 4 | 83494 | 12893 | 0,250 → 0,296 $ | 73,4 → 77,1 s |
| **Moyenne** | | | | **0,252 → 0,393 $** | **76,4 → 93,3 s** |

| Étape | Moyenne | Part |
|---|---|---|
| Analyse | 4,1 s | 4 % |
| Plan | 0,4 s | 0 % |
| Recherche des sources | 3,0 s | 3 % |
| Écriture | 23,0 s | 25 % |
| Contrôle, corrections comprises | 62,2 s | 67 % |

| Travail de l'IA | Appels | Coût |
|---|---|---|
| analyse | 8 | 0,0741 $ |
| plan | 8 | 0,0899 $ |
| reponse | 8 | 1,1218 $ |
| relecture | 12 | 1,1323 $ |
| correction | 5 | 0,7243 $ |

- **Dépense sans effet** : 0,67 $, soit 21 % ; trois corrections écartées (Q03 0,26, Q04 0,24, Q12 0,16).
- **Corrigé ensuite** : une correction qui ne pourrait plus être relue n'est plus demandée (cas de Q12). Une correction seulement moins bonne ne se devine pas avant de la payer.
- À 40 questions par mois, une personne coûterait jusqu'à environ 16 $ à ce tarif, **si les questions ressemblent à ces huit**, choisies difficiles.
- L'attente moyenne d'une minute et demie, contrôle compris, est longue pour un téléphone.
