# 02. Audit du corpus coranique

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

**Aucune anomalie trouvée. Aucun caractère modifié.**

| Contrôle | Résultat |
|---|---|
| Source | UthmanicHafs 3.0, Complexe du Roi Fahd, par `@quran.ws/text` 0.1.0 (CC BY 4.0) |
| Lecture, compte | Hafs, compte de Koufa |
| Structure | 114 sourates, 6 236 versets, 604 pages, identifiants uniques |
| Basmala | en tête de 112 sourates sans numéro ; verset 1:1 ; dans 27:30 ; absente en tête de la sourate 9 |
| Espaces invisibles, lacunes, doublons | aucun |
| Textes répétés | 90, propres au Coran (31 fois en 55) |
| Caractères | 699 323, dont 73 différents |
| Fichiers | 31 sur 31 conformes à leur empreinte |
| Lecteur et IA | 6 236 versets identiques |
| Traductions | 17, chacune de 6 236 versets |

5 737 versets changeraient d'octets sous la normalisation Unicode courante : il ne faut **jamais** l'appliquer à l'original. La recherche travaille sur une copie en mémoire.

## Comparaison avec deux autres éditions
- **Tanzil Simple 1.0.2** (CC BY 3.0) : 81 versets diffèrent, par l'orthographe seulement. 77 fois le mot « nuit » écrit avec un ou deux lâm, 2 fois sâd ou sîn (2:245, 7:69), un petit nûn (21:88), deux mots joints (72:16).
- **QuranEnc** (paquet `quran-json` 3.1.2) : 6 versets diffèrent, par le codage ou les espaces (2:72, 27:20, 36:22, 37:164, 41:47, 52:37).

Ce sont des conventions d'écriture reconnues, pas des erreurs. Les textes de comparaison ne sont pas copiés ici.

## Six couches séparées
Texte original · copie de recherche · traduction signée · tafsir signé · interprétation rapportée · résumé de l'IA. L'IA ne reçoit jamais la copie de recherche comme texte du Coran.

**Limites.** Les deux éditions de comparaison peuvent avoir des sources communes. Aucun imprimé n'a été ouvert. Données : `donnees/audit-coran.json`.
