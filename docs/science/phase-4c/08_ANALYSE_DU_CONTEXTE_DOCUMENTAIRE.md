# 08 — Analyse du contexte donné à l'IA
**Avis d'une IA seule. Aucune validation humaine.** Classement fait d'après la question et le début de chaque passage ; les cas douteux ont été relus plus longuement (`docs/qualite/v8/roles.json`).

| Question | Reçus | Cités | A | B | C | D | E | F | G | Jetons lus pour écrire, 4A → 4C |
|---|---|---|---|---|---|---|---|---|---|---|
| Q01 | 48 | 4 | 3 | 2 | 0 | 1 | 0 | 38 | 4 | 28958 → 53115 |
| Q03 | 42 | 10 | 4 | 5 | 3 | 8 | 0 | 22 | 0 | 35257 → 53116 |
| Q04 | 55 | 7 | 4 | 3 | 2 | 6 | 3 | 28 | 9 | 34091 → 57071 |
| Q05 | 45 | 8 | 4 | 2 | 1 | 14 | 4 | 20 | 0 | 35170 → 55687 |
| Q12 | 68 | 14 | 2 | 4 | 9 | 13 | 14 | 26 | 0 | 32303 → 62119 |
| Q13 | 26 | 6 | 2 | 1 | 0 | 5 | 4 | 14 | 0 | 31503 → 30234 |
| Q14 | 42 | 9 | 5 | 0 | 4 | 10 | 7 | 15 | 1 | 29191 → 43736 |
| Q15 | 52 | 6 | 4 | 4 | 6 | 12 | 4 | 21 | 1 | 44133 → 64369 |

| Rôle | Passages | Cités | Part du texte |
|---|---|---|---|
| A indispensable | 28 | 24 | 8 % |
| B condition ou exception | 21 | 16 | 6 % |
| C divergence | 25 | 11 | 7 % |
| D complément pertinent | 69 | 13 | 19 % |
| E redondant | 36 | 0 | 10 % |
| F hors sujet | 184 | 0 | 45 % |
| G risque de confusion | 15 | 0 | 4 % |
| **Total** | **378** | **64** (17 %) | |

## Ce que cela montre
- **La moitié des passages est hors sujet** (184 sur 378), et 15 pouvaient embrouiller. L'IA n'en a cité aucun.
- **Les preuves importantes sont utilisées** : 24 indispensables sur 28. Non citées : al-Mabsut 1:239 et al-Umm 3:320 (Q04, même règle que les passages cités), al-Umm 74:162 (Q01), Bidayat al-Mujtahid 11:41 (Q15).
- **Divergences moins utilisées** : 11 sur 25.
- **D'où viennent les citations** : passages des livres nommés, 26 cités sur 84 (31 %) ; tafsirs, 9 sur 80 ; contexte voisin, 8 sur 109. En Q03, 9 des 12 passages ajoutés ont servi.

## Le supplément de texte a-t-il servi ?
**Oui pour Q03, Q04, Q01 et Q15** : les textes hanafites, chafi'ites et hanbalites cités n'étaient pas donnés en 4A. **Non démontré pour Q12, Q13 et Q14** : leurs progrès ou reculs viennent du contrôle et du hasard d'un nouveau tirage.

Le gain vient du **choix du livre**, pas de la quantité. Prix : jetons lus pour écrire multipliés par 1,55 (et non par deux), coût total par 1,56. Une partie vient aussi du nombre de corrections demandées.

## Optimisation gratuite et réversible
| Sur les 28 plans réels | Avant | Après |
|---|---|---|
| Passages | 1235 | 1124 |
| Caractères | 1227297 | 1159844 (− 5 %) |
| Commentaires de versets, caractères | 217650 | 138236 |
| Passages cités perdus | – | **0** |
| Passages ajoutés par la petite place à part | – | 13 |

- Un commentaire de verset n'est plus ajouté parce qu'un mot lui ressemble : 62 versets ajoutés ainsi en 4A et 4C, **aucun cité**. Exemple en Q01 : 45:8, 93:6, 20:66.
- Le passage qui porte l'expression exacte a une petite place à part.
- Retour : `NOUR_CONTEXTE=4b`. **Pas essayé avec la vraie IA.** Le reste du hors-sujet n'a pas été coupé : le faire sans risque pour les conditions demande un jeu de questions neuf.

## Classement passage par passage
L'étoile marque un passage cité.

**Q01** A : mughni/2:54*, umm/74:162, umm/55:894* · B : mabsut/1:86*, umm/13:235* · C : – · D : mughni/2:56 · E : – · F : sadi/45:8, ibnkathir/45:8, sadi/93:6, ibnkathir/93:6, sadi/20:66, ibnkathir/20:66, sadi/9:57, ibnkathir/9:57, sadi/37:144, ibnkathir/37:144, bidayamujtahid/1:55, bidayamujtahid/1:56, bidayamujtahid/1:14, bidayamujtahid/2:188, ibnsalah/154, ibnsalah/153, ibnsalah/155, bidayamujtahid/5:17, bidayamujtahid/5:16, bidayamujtahid/5:18, bidayamujtahid/1:52, bidayamujtahid/1:53, bidayamujtahid/1:34, malik/820, bidayamujtahid/3:25, umm/74:161, mabsut/1:85, bidayamujtahid/1:13, umm/55:895, mabsut/1:49, malik/37, mughni/1:150, mabsut/1:121, mabsut/1:120, bidayamujtahid/1:146, bidayamujtahid/1:147, malik/1091, malik/47 · G : bidayamujtahid/2:189, bidayamujtahid/2:190, bidayamujtahid/2:191, mabsut/1:50

**Q03** A : bidayamujtahid/5:21*, mughni/8:11*, mughni/8:20*, mabsut/3:62* · B : mabsut/3:85*, umm/55:971*, umm/13:157*, mughni/8:16*, mabsut/3:134* · C : bidayamujtahid/5:19*, bidayamujtahid/5:22, umm/11:9 · D : sadi/2:187, ibnkathir/2:187, bidayamujtahid/5:20, bidayamujtahid/5:2, mabsut/3:61, mughni/8:12, mughni/8:13, mabsut/3:93 · E : – · F : sadi/25:64, ibnkathir/25:64, sadi/4:108, ibnkathir/4:108, sadi/2:139, ibnkathir/2:139, sadi/28:55, ibnkathir/28:55, bidayamujtahid/5:60, bidayamujtahid/5:61, bidayamujtahid/5:51, bidayamujtahid/5:50, ibnsalah/273, ibnsalah/274, ibnsalah/275, mabsut/3:84, malik/960, umm/55:972, mabsut/3:92, mabsut/3:133, mabsut/3:59, umm/55:970 · G : –

**Q04** A : umm/3:326*, mabsut/1:238*, umm/3:320, mabsut/1:239 · B : umm/3:327, umm/3:319, umm/3:318* · C : bidayamujtahid/2:136, bidayamujtahid/2:135 · D : sadi/4:101*, bidayamujtahid/2:132, bidayamujtahid/2:133, malik/345*, bidayamujtahid/2:137*, bidayamujtahid/2:134* · E : ibnkathir/4:101, umm/3:310, umm/3:311 · F : sadi/7:202, ibnkathir/7:202, sadi/2:18, ibnkathir/2:18, sadi/94:3, ibnkathir/94:3, sadi/84:10, ibnkathir/84:10, malik/390, bidayamujtahid/18:81, bidayamujtahid/18:80, bidayamujtahid/5:20, bidayamujtahid/5:19, bidayamujtahid/6:91, bidayamujtahid/6:92, bidayamujtahid/2:131, malik/910, bidayamujtahid/12:11, bidayamujtahid/12:10, mughni/8:25, mughni/36:63, mabsut/2:106, mabsut/2:105, mughni/37:60, mughni/37:61, mughni/2:218, malik/407, mughni/15:85 · G : malik/348, bidayamujtahid/2:138, bidayamujtahid/2:139, mabsut/1:237, umm/3:325, umm/3:324, mabsut/2:108, mabsut/2:107, malik/347

**Q05** A : bidayamujtahid/5:26*, mughni/8:106*, mabsut/3:137*, umm/11:42* · B : mabsut/3:67*, mabsut/3:100* · C : bidayamujtahid/5:29* · D : sadi/2:184, ibnkathir/2:184, sadi/2:185, sadi/4:29*, sadi/2:195, sadi/22:78, bidayamujtahid/5:33, bidayamujtahid/5:32, malik/1725, bidayamujtahid/5:30, umm/11:41, mughni/2:159, mughni/2:160, mabsut/3:68 · E : ibnkathir/2:185, ibnkathir/4:29, ibnkathir/2:195, ibnkathir/22:78 · F : bidayamujtahid/5:23, bidayamujtahid/8:79, bidayamujtahid/2:154, bidayamujtahid/5:20, bidayamujtahid/5:19, bidayamujtahid/5:31, bidayamujtahid/5:48, bidayamujtahid/5:49, bidayamujtahid/5:44, bidayamujtahid/5:43, mabsut/3:136, umm/19:20, mughni/45:52, mabsut/3:99, umm/11:31, mughni/8:27, mabsut/3:76, mabsut/3:75, umm/50:60, umm/50:62 · G : –

**Q12** A : nukhba/6*, ibnsalah/333* · B : ibnsalah/334, ibnsalah/324, ibnsalah/325*, ibnsalah/241* · C : bidayamujtahid/1:75*, bidayamujtahid/2:136, bidayamujtahid/2:134*, bidayamujtahid/8:38, bidayamujtahid/2:198*, bidayamujtahid/2:197, umm/72:63*, umm/3:201*, mabsut/2:38* · D : sadi/4:59*, sadi/21:78, sadi/21:79, sadi/59:5, bidayamujtahid/2:63, bidayamujtahid/2:62, umm/3:202, mughni/25:46, mughni/25:45*, bidayamujtahid/2:39*, bidayamujtahid/2:38*, ibnsalah/242, ibnsalah/243 · E : ibnkathir/4:59, ibnkathir/21:78, ibnkathir/21:79, ibnkathir/59:5, bidayamujtahid/2:135, bidayamujtahid/2:54, bidayamujtahid/2:55, bidayamujtahid/4:18, bidayamujtahid/4:17, mughni/33:100, mughni/42:27, mughni/42:28, bidayamujtahid/9:43, bidayamujtahid/9:44 · F : sadi/22:69, ibnkathir/22:69, bidayamujtahid/8:37, ibnsalah/5, ibnsalah/6, ibnsalah/354, ibnsalah/355, ibnsalah/356, bidayamujtahid/2:199, bidayamujtahid/19:42, bidayamujtahid/2:116, umm/74:239, umm/74:240, umm/74:241, nukhba/22, ibnsalah/396, ibnsalah/351, ibnsalah/352, ibnsalah/353, umm/73:18, ibnsalah/272, umm/57:96, umm/57:97, ibnsalah/244, mughni/2:195, umm/55:44 · G : –

**Q13** A : sadi/3:7*, bidayamujtahid/1:7* · B : ibnkathir/16:44* · C : – · D : sadi/12:2, ibnkathir/12:2*, sadi/4:82*, sadi/16:43*, bidayamujtahid/1:6 · E : sadi/16:44, ibnkathir/4:82, ibnkathir/3:7, ibnkathir/16:43 · F : bidayamujtahid/4:29, bidayamujtahid/4:28, malik/431, bidayamujtahid/2:202, bidayamujtahid/2:203, ibnsalah/103, nukhba/22, bidayamujtahid/12:28, bidayamujtahid/9:14, bidayamujtahid/6:3, bidayamujtahid/6:2, bidayamujtahid/10:20, bidayamujtahid/19:14, bidayamujtahid/19:13 · G : –

**Q14** A : sadi/3:7*, ibnkathir/4:82*, bidayamujtahid/1:3*, bidayamujtahid/1:4*, umm/20:254* · B : – · C : bidayamujtahid/1:59*, bidayamujtahid/2:135*, bidayamujtahid/2:133, mughni/42:208* · D : sadi/2:85, sadi/4:82, sadi/15:91, sadi/38:29, bidayamujtahid/2:134, bidayamujtahid/2:25, umm/54:181, umm/70:91, umm/4:59, umm/55:454* · E : ibnkathir/3:7, ibnkathir/2:85, ibnkathir/15:91, ibnkathir/38:29, bidayamujtahid/1:60, bidayamujtahid/1:58, umm/55:455 · F : bidayamujtahid/16:7, bidayamujtahid/16:6, bidayamujtahid/19:42, bidayamujtahid/2:24, mughni/7:175, mughni/29:3, umm/62:7, umm/62:8, mughni/11:241, mughni/11:242, bidayamujtahid/5:36, mughni/42:107, bidayamujtahid/7:59, mughni/13:324, bidayamujtahid/2:136 · G : nukhba/12

**Q15** A : bidayamujtahid/11:40*, bidayamujtahid/11:41, mughni/12:37*, mabsut/13:9* · B : bidayamujtahid/11:150*, bidayamujtahid/13:58*, mughni/12:36, mughni/26:101* · C : bidayamujtahid/11:155, bidayamujtahid/11:42, bidayamujtahid/11:43, bidayamujtahid/11:94, umm/20:198, umm/67:167 · D : sadi/2:275, sadi/2:282, sadi/4:29, sadi/5:1, bidayamujtahid/13:61, bidayamujtahid/13:60, bidayamujtahid/11:93, malik/1342, umm/37:45, umm/37:44, bidayamujtahid/11:117, bidayamujtahid/11:118 · E : ibnkathir/2:275, ibnkathir/2:282, ibnkathir/4:29, ibnkathir/5:1 · F : sadi/24:15, ibnkathir/24:15, bidayamujtahid/11:160, malik/1392, bidayamujtahid/12:5, bidayamujtahid/12:4, bidayamujtahid/11:156, bidayamujtahid/11:149, bidayamujtahid/11:154, bidayamujtahid/13:3, bidayamujtahid/13:4, bidayamujtahid/2:50, mughni/14:103, mughni/14:104, umm/23:38, mabsut/22:36, mabsut/12:151, mabsut/12:150, mabsut/12:149, mabsut/12:148, umm/72:85 · G : mabsut/22:37
