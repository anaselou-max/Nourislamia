# 03. Comprendre la personne

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

## La fiche
`api/_comprehension.js`, sans IA : demande, faits dits, inconnus, école nommée, affirmation à vérifier, sous-questions, clarification. `api/_marques.js` : une quarantaine de faits qui changent une réponse, sous la même étiquette dans toutes les langues (oubli, sommeil, voyage prévu, contrainte, nombre, négation…). Une marque dit ce qui est écrit, jamais une règle.

Dans le plan de l'IA, les mêmes faits sont choisis dans une liste fermée. Le programme compare et **remet** ce que le plan a oublié.

## Mesures sans IA
| | Lot final, même auteur | Contre-épreuve |
|---|---|---|
| Paires proches distinguées | 99/101 | **2/40** |
| Intention | 40/40 | **6/30** (8/30 avant) |
| Discipline | 39/40 | **2/30** (1/30 avant) |
| Prémisses | 9/9 | **0/8** |
| Clarifications nécessaires | 3/3 | **0/8** |
| Clarifications inutiles | 0/37 | 0/22 |
| Fil de conversation | 12/12 (8/12 avant) | pas de contre-épreuve |

**Le lot final ne prouve rien seul** : ses phrases ressemblent à celles du code. La contre-épreuve est la vraie mesure, et elle est mauvaise.

239 paires en tout, au-dessus des 200 visées.

## Avec la vraie IA, sur douze questions
- Reformulations relues une à une : aucune négation, aucun nombre, aucune condition perdus.
- Disciplines justes 12/12. Clarification dite « indispensable » : aucune, à raison. Quatre « utiles », portant sur ce qui change la réponse.
- Français très fautif, darija latine, darija arabe et question en trois langues : compris. **Quatre questions seulement** : cela ne prouve pas que la darija est comprise en général.
- Défaut : tutoiement et vouvoiement mêlés dans les clarifications.

## Contrôle de la reformulation
Un fait retourné est vu 97 fois sur 101, puis **19 sur 40** à la contre-épreuve. Sur les vrais plans, tous fidèles : 2 fausses pertes et 6 fausses inventions sur 12. Ce contrôle peut **remettre** un fait, pas encore **bloquer** une réponse.

## Conversation
Un fait corrigé remplace l'ancien ; un cas supposé reste supposé ; l'état d'une personne ne passe pas à une autre. Rien n'est gardé après la conversation, aucune donnée du compte n'est touchée.
