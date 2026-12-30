# 10 — Corrections gratuites après les essais
0 $. Chaque correction : un test qui échoue, la cause générale, le test qui passe, puis toute la suite. **Aucune n'a été essayée avec la vraie IA. Aucune ne vise une question.**

| N° | Défaut vu | Cause générale | Correction |
|---|---|---|---|
| 1 | Q01 : résumé de trois écoles retiré | chaque école devait être dans le même passage | accepté si chaque école nommée a sa propre phrase prouvée, sur le même sujet, sans force contraire, et si le résumé renvoie aux passages |
| 2 | Q01 : « ce passage ne suffit pas à établir la position… » retiré | une prudence lue comme un avis | reconnue, sauf si la phrase affirme ensuite quelque chose |
| 3 | Q04 : « j'ai compris que… » pris pour la réponse | la question redite passait pour une réponse | la phrase suivante est examinée ; sinon on reprend celle de l'autre texte |
| 4 | Q04 : bonne correction jugée fautive | « si… » et « celui qui… » vus comme deux conditions différentes | même condition, dans la comparaison seulement |
| 5 | corrections écartées par des écarts déjà levés | écarts comptés avant d'être levés | seuls les vrais écarts comptent |
| 6 | Q12 : correction payée puis jetée | limite de jetons découverte trop tard | vérifiée avant de payer |
| 7 | tafsirs hors sujet | versets ajoutés par ressemblance de mots | seuls les versets du plan |
| 8 | Q15 : passage décisif écarté | place épuisée | petite place à part pour l'expression exacte |
| 9 | « l'avis retenu chez les hanafites **ne permet pas**… » passait sans preuve | interdiction lue comme l'aveu d'une limite | **trou de sécurité ancien**, trouvé en piégeant la correction n° 2 ; fermé |

## Effet, rejoué sans IA
| | Résultat |
|---|---|
| Réponses de la 4A | 20 sur 20 identiques, à la lettre |
| Réponses de la 4C | 6 sur 8 identiques ; Q01 retrouve sa réponse directe et sa réserve ; Q04 retrouve une phrase chafi'ite |
| Bancs de phrases (3 jeux) | décisions identiques, aucun refus justifié levé |
| Pièges écrits exprès | 13 bien jugés sur 16 : deux prudences encore refusées à tort, une phrase malhabile encore admise |
| Tests automatiques | 565 réussis sur 565 |

**Ce que cela ne règle pas** : Q14 garde sa réponse vide. Q04 récupère une phrase chafi'ite seule, pas la synthèse. Les bancs sont connus et écrits par la même IA.

**Couverture demandée** : conditions, exceptions, attributions, suppressions abusives, références rompues, réponses directes absentes, résumés contradictoires et langues ont des tests dans la suite (`tests/phase4b*.mjs`, `tests/phase4c.test.mjs` et les précédents). Les nouvelles règles sont essayées en français, un peu en anglais et en espagnol ; l'arabe reste refusé par prudence ; les autres langues ne sont pas essayées.

**Retour en arrière** : `NOUR_CONTROLE=4b` et `NOUR_CONTEXTE=4b`. Le rejeu avec `4b` redonne six réponses sur huit à la lettre ; Q01 et Q14 gardent chacune une phrase de plus, car la trace n'a pas conservé les liens entre phrases. En production, ces corrections sont éteintes d'office.
