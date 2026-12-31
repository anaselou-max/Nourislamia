# 07. Relations documentées entre versets

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

`assets/corpus/coran-liens.json.gz` : 3 952 versets liés au précédent et **11 742 renvois** écrits dans Ibn Kathir, at-Tabari, as-Sa‘di et al-Baghawi. 10 038 paires, dont **1 063 attestées par deux livres au moins**. Chaque lien garde le nom du livre.

## Ce que la relecture a montré
Le programme donnait un type d'après les mots voisins. J'ai relu 32 cas dans le texte arabe :

| Type | Justes |
|---|---|
| abrogation | 5 sur 8 |
| exception | 4 sur 8 |
| condition | 3 sur 8 |
| restriction | 2 sur 8 |

Un cas dit le contraire du type : as-Sa‘di écrit que l'abrogation **n'entre pas** dans 2:83. **Ces types ne sont donc ni montrés à l'IA, ni utilisés.** Le dossier dit seulement que deux livres au moins citent tel verset en expliquant celui-ci, et que la raison n'a pas été relevée.

## Les neuf types demandés

| Type | État |
|---|---|
| Même expression | trouvée par programme |
| Même sujet, relation supposée par la recherche | séparées, dites « ressemblance » ou « incertaine » |
| Renvoi d'un commentaire, relation d'un exégète nommé | documentées, livre nommé |
| Explication, condition, exception, portée générale ou particulière | **non établies** : lecture humaine nécessaire |

La base est utile comme piste. Elle n'est pas une base de relations validées. Relecture : `donnees/liens-relecture.json`.
