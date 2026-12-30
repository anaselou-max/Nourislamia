# 12 — Améliorations proposées

> Évaluation préliminaire réalisée par une IA. **Aucune validation humaine.**

**Rien n'a été codé.** Chaque ligne part d'une cause prouvée dans l'essai. À décider avant toute modification.

## Priorité 1 : ce qui peut induire en erreur
| | Quoi | Preuve | Cause | Risque du changement |
|---|---|---|---|---|
| **1** | **Ouvrir vraiment les livres que le plan nomme**, avec plusieurs passages par livre | Q03 (faute critique), Q01, Q04, Q05, Q15 ; 12 passages sur 15 dans les sept premiers | `_moteur.js:139` et recherche limitée à deux livres | plus de texte à lire : un peu plus cher, à mesurer |
| **2** | **Ne jamais laisser une règle sans sa condition.** Si le contrôle retire une condition, dire laquelle, ou retirer aussi la règle | Q03, Q15 | le contrôle juge phrase par phrase | réponses un peu plus courtes |
| **3** | **Garder une réponse directe.** Si elle est refusée, la réécrire d'après la source au lieu de l'effacer | Q01, Q07, Q12, Q13, Q14 | aucune règle ne protège le début | une réécriture de plus, parfois |

## Priorité 2 : ce qui supprime du juste
35 refus à tort sur 58, dont 27 par le programme et 8 par le lecteur IA. **90 % des refus du programme étaient à tort (27 sur 30)**, contre 29 % pour le lecteur IA (8 sur 28).

| | Quoi | Refus évités |
|---|---|---|
| **4** | Un titre, une liste ou « Conclusion » n'affirme rien : ne pas le refuser, et ne plus emporter les phrases qui suivent | 10 |
| **5** | Un conseil de formulation ou un renvoi vers un savant n'est pas une parole rapportée | 5 |
| **6** | Reconnaître l'arabe recopié des passages reçus et des phrases ordinaires | 4 |
| **7** | « Déclaration du Prophète ﷺ » dans une méthode n'est pas un hadith cité | 4 |
| **8** | Une phrase qui nie un accord ou un degré n'en annonce pas un | 4 |
| **9** | Donner au vérificateur les titres de chapitres que le rédacteur a reçus | 3 |
| **10** | Revoir la comparaison des deux brouillons | 2 |
| | Reste : jugements du lecteur IA | 3 |

**Garde-fou.** Chaque assouplissement doit être essayé aussi sur des phrases réellement fausses : les 9 refus justifiés de cet essai doivent rester refusés. Les contrôles des versets, des hadiths et des références ne bougent pas.

## Priorité 3 : références et langue
| | Quoi | Preuve |
|---|---|---|
| **11** | Accepter à l'affichage les numéros comme `n148` | Q02, 478 passages concernés |
| **12** | Mettre entre parenthèses un hadith cité en milieu de phrase | Q01, Q12 |
| **13** | Joindre le passage voisin quand une page commence au milieu d'un cas | Q04 |
| **14** | Séparer « nos livres ne l'ont pas » et « je ne l'ai pas trouvé » | Q01, Q03, Q04 |

## Ordre conseillé
1. Corriger 1, 11 et 13 : gratuit à essayer, les 15 passages servent de contrôle.
2. Corriger 4 à 10, en rejouant gratuitement les 58 refus déjà enregistrés.
3. Corriger 2, 3 et 14.
4. Seulement ensuite, un essai payant sur **des questions neuves** : ces 20 sont maintenant connues.

## À ne pas faire
- Ajouter au dictionnaire les mots de ces 20 questions.
- Mettre en ligne sur la foi de la moyenne de 84,9.
- Relâcher le contrôle des textes sacrés pour gagner des phrases.
- Ajouter un second modèle d'IA avant d'avoir corrigé la recherche.
