# Réconciliation

Quatre unités, à ne jamais mélanger.

| Unité | Nombre |
|---|---|
| Entrées des quatre recueils | 27 578, dont 8 418 sans degré (surtout des titres de chapitres ; 282 vrais hadiths) |
| Textes avec au moins un degré | 19 160 = 19 147 numéros + 13 variantes « ~ » |
| Lignes de degré (nom + valeur) | **65 482** |
| Jugements distincts (savant + hadith) | **46 808** : un même jugement était compté sous deux noms |

## Où va chaque ligne

| Statut | 01B.1 | 01B.2 | Sort |
|---|---|---|---|
| A documentée | 24 677 | 23 358 | affichée |
| B probable | 13 585 | 14 629 | affichée, dite probable |
| C non établie | 5 281 | 5 521 | masquée |
| D contradictoire ou silence | 807 | 842 | masquée |
| E1 faux nom démontré à la ligne | 20 339 | 20 339 | masquée |
| E2 faux nom par le lot | 233 | 233 | masquée |
| E3 non établie (Bashar) | 560 | 560 | masquée |
| **Total** | **65 482** | **65 482** | |
| Affichées (A + B) | 38 262 | **37 987** | |
| Masquées (C + D + E) | 27 220 | **27 495** | |

Une ligne a un seul statut : aucun double comptage. « Corrigé » veut dire masqué ou précisé : aucun nom n'a été remplacé par un autre.

**Pourquoi les 38 262 ont changé.** Le compte était exact, le classement trop favorable : 1 637 lignes ont changé de statut (`mouvements.csv`). La 01B.1 n'avait comparé qu'une partie du texte, et disait « documentés » des jugements d'al-Arna'ut dont la note n'avait pas été retrouvée.

## Chevauchements, en hadiths

Un hadith porte plusieurs lignes : ces nombres ne s'additionnent pas.

| | 01B.1 | 01B.2 |
|---|---|---|
| E et C | 5 143 | 5 285 |
| E et D | 784 | 817 |
| C et D | 110 | 151 |
| E et réserve affichée | 499 | 549 |
| D et réserve affichée | 26 | 32 |
| B et réserve affichée | 288 | 324 |

- **628** réserves d'al-Albani = **499** affichées + **129** retirées (94 où notre base disait le contraire, 35 silences). La relecture en ajoute 3, et 60 d'al-Arna'ut : 562 lignes affichées avec réserve.
- **71 → 85** hadiths sans aucun avis.
- **15** : parmi les 628, ceux que l'IA reçoit en ligne.
- Le rapport 01B.1 annonçait par endroits 239 essais : c'était 242.

`reconciliation.csv` contient toutes les mesures ; `outils/biblio01b2/bilan.py` s'arrête si les totaux ne tombent pas juste.
