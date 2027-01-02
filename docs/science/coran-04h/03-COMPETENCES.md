# Les douze compétences

Ce sont des compétences de **développement** : elles ne tournent pas à chaque question et ne coûtent rien au lecteur. « Apport » = mesuré sur nos essais, pas ressenti.

| N° | Règles | Contre-exemple à connaître | Limite | Essai | Apport | Passe dans le moteur |
|---|---|---|---|---|---|---|
| 01 Intégrité | le corpus se lit, ne se corrige jamais | un écart se signale, même « évident » | référence à garder hors du dépôt | `controle.py`, 6 236 versets | 0 écart | oui, déjà |
| 02 Références et provenance | sans certitude, pas de numéro | 533 versets ont des mots présents ailleurs | un intervalle peut être trop large | `coran04h.test.mjs` | 115 → 13 critiques dans l'ablation | oui |
| 03 Lectures et graphies | comparer à sept lectures avant de dire « faute » | 14 variantes possibles sur 111 | lectures numériques, aucun savant | `registre.mjs` | 28 graphies écartées des fautes | en partie : tri, pas jugement |
| 04 Traduction | le verset ne part pas, il revient du mushaf | l'ordre des mots change selon la langue : refus possible à tort | vraie IA non essayée | `parcours.mjs` | 350 → 0 fautes montrées sur 720 | oui |
| 05 Compréhension du contexte | dire quelle phrase s'appuie sur laquelle | dépendance sans aucun mot de liaison | listes de mots, pas une compréhension | examen du sens | 86,8 → 17,6 % | en partie |
| 06 Négations et conditions | une limite perdue fait douter de la règle voisine | « pas » dans une question | ne lit pas le fond du droit | idem | compté avec 05 | en partie |
| 07 Exceptions et restrictions | « sauf » retiré : la règle est avertie | « sauf » dans un récit | idem | idem | compté avec 05 | en partie |
| 08 Cohérence des conclusions | « donc » part avec sa preuve | deux preuves pour une conclusion | une conclusion sans « donc » reste | chaîne entière, 140 cas | 47 → 0 sans avis | oui |
| 09 Faux positifs | n'accuser que l'impossible ailleurs ; compter les pertes | poésie, invocations, hadiths | **encore trop d'alertes : 67 %** | 399 textes légitimes | 0 pris pour un verset, 9 abîmés | oui, à améliorer |
| 10 Sources documentaires | une occurrence = un identifiant ; jamais attribuer à l'auteur | la même faute à deux endroits | aucun imprimé | `registre-unique.csv` | 368 lignes, aucun doublon | données |
| 11 Architecture | retirer une règle pour savoir ce qu'elle vaut | règle sans gain : mémoire étendue | temps de préparation × 7 (20 → 144 ms) | ablation | 1 règle à abandonner | méthode |
| 12 Critique indépendante | essayer la chaîne entière, pas la porte | l'examen trop beau vient de l'avis général | des IA, pas une autorité | lots scellés | 2 défauts en ligne trouvés | méthode |

**À garder comme compétences séparées : quatre** — 02 avec 03 et 10, 04, 08 avec 05 à 07, 12. Les autres sont devenues des programmes.
