# 06 — Pourquoi l'IA ne reçoit que 16 % des six recueils

| Recueil | Entrées | Recueil contrôlé | Donnés à l'IA, en ligne | En développement | Part en ligne |
|---|---|---|---|---|---|
| al-Bukhari | 7 277 | 1 182 | 1 106 | 1 106 | 15,2 % |
| Muslim | 7 368 | 1 328 | 1 226 | 1 226 | 16,6 % |
| Abu Dawud | 5 276 | 638 | 602 | 602 | 11,4 % |
| at-Tirmidhi | 4 053 | 678 | 642 | 636 | 15,8 % |
| an-Nasa'i | 5 768 | 1 074 | 991 | 990 | 17,2 % |
| Ibn Majah | 4 345 | 898 | 854 | 850 | 19,7 % |
| **Total** | **34 087** | **5 798** | **5 421** | **5 410** | **15,9 %** |

- **Lisibles** par le lecteur : tous. **Signalés** en essai, par leur seule référence : 26 563. **Réellement cités** dans des réponses en ligne : inconnu, l'app ne garde pas les réponses.
- Muwatta', Musnad, ad-Darimi : hors de ce recueil. Le Muwatta' n'est lu qu'en essai.

## Pourquoi 28 305 hadiths sont écartés

| Motif | Premier motif | Seul motif |
|---|---|---|
| chaîne non reconnue, ou qui ne finit pas par « le Prophète ﷺ a dit » | 24 152 | 2 302 |
| un rapporteur ajoute quelque chose après | 1 546 | 1 201 |
| moins de 5 mots ou plus de 95 | 917 | 484 |
| al-Albani le juge faible, ou formule non retenue | 749 | 749 |
| un autre nom le juge faible | 372 | 372 |
| texte mêlé à une chaîne ou à une remarque | 253 | 133 |
| aucun degré | 157 | 31 |
| numéro ou texte incertain | 86 | 86 |
| commentaire du compilateur | 73 | 58 |

Écart de 16 avec le recueil (5 782 rejoués, 5 798 réels) : hadiths ajoutés un par un.

## Ce que l'IA ne voit pas
Dans les 26 563 récits signalés, classés par programme : 15 730 paroles, 4 793 actes, 4 211 mentions, 1 417 récits de Compagnons, 271 approbations, 141 descriptions. Le recueil contrôlé, lui, ne contient que des paroles. **L'IA ignore donc presque toute la Sunna des actes** : c'est une limite de fond, pas une prudence sans effet.

## Ouvrir plus
| Étape | Gain au plus | Risque |
|---|---|---|
| Mieux découper (forme seule) | +4 206, soit 28 % | couper une condition ou coller une parole de rapporteur |
| Donner le récit entier, avec sa nature écrite | au-delà, non mesuré | présenter un acte ou un avis comme un ordre |
| Lever les refus de degré | **à ne pas faire** | citer du faible comme authentique |

Ordre conseillé : actes d'al-Bukhari et de Muslim d'abord, 200 récits, relus par une personne qualifiée, essai séparé, étiquette de nature visible. **Rien n'a été ouvert.**

Registre : `ouverture-ia.json`. Script : `ouverture_ia.py`.
