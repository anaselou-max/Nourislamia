# 02 — Contribution réelle de l'IA

Détail : [contribution.json](../../qualite/v4.5/essais/contribution.json). Seuls les plans et les textes produits sont étudiés, jamais un raisonnement privé.

## De la question à la réponse
Passages attendus trouvés à chaque étape :

| | A. sans IA | B. avec les recherches de l'IA | C. transmis | D. cités dans la réponse |
|---|---|---|---|---|
| B1 | 0 sur 2 | 1 | 1 | 1 |
| B2 | 0 sur 4 | 1 | 1 | 1 |
| B3 | 2 sur 4 | 3 | 3 | 3 |
| B4 | 2 sur 4 | 2 | 2 | 2 |
| **Total** | **4 sur 14** | **7 sur 14** | 7 | 7 |

E, la réponse après contrôle : une seule perte nette, en B3.

## Chaque composant jugé à part
| Composant | Constat |
|---|---|
| Intelligence de l'IA | **Le point fort.** 3, 17, 15 et 15 recherches en arabe, toutes sur le sujet à ma lecture. Elle pense à « هبة المريض مرض الموت », que personne ne lui a donné. |
| Dictionnaire | Rien reconnu en B1, B2, B3. En B4 : « hadith forgé » et « toilettes ». |
| Moteur documentaire | **Le point faible.** La bonne recherche était posée en B2, le passage existe, il n'a pas été rendu. |
| Filtres | Une part de cet échec : voir plus bas. |
| Contrôle final | 2 titres refusés à tort en B3 (« وجه قول الحنفي »), un argument perdu, une correction payée 0,18 $. |
| Validation humaine | Aucune. |

## Pourquoi le don du malade a été manqué
Les mêmes recherches de l'IA, rejouées sans IA après les essais. Rang du passage :

| Passage attendu | Moteur des essais | Mots, sans seuil | Sens (`e5-base`) | Sens (`gte`) |
|---|---|---|---|---|
| Bidaya 15:5, don du malade | absent | 13 | **4** | 27 |
| Bidaya 15:6 | absent | 7 | 54 | 57 |
| Bidaya 15:7 | absent | 8 | 33 | 19 |
| Nukhba 18 | absent | **3** | 25 | absent |
| Muwatta' 459 | absent | 15 | **6** | **6** |
| Muwatta' 460 | absent | **2** | 9 | **1** |
| Muwatta' 78 | absent | 150 | absent | absent |

**Deux causes** : notre seuil et nos limites par sous-question jettent de bons passages ; et certains ne se trouvent bien que par le sens. Avec la question brute, sans les mots arabes de l'IA, le sens ne trouve aucun passage en B1, B2 et B4 : **c'est l'IA qui rend la recherche possible.** Sept passages : un indice, pas une statistique.

## Faiblesses de l'IA
- Trop de précisions demandées en B2.
- Hors sujet transmis : jet des cailloux (Mabsut 4:66) et Umm 1:49 en B4 ; sommeil (Umm 74:214) en B3. L'IA ne les a pas utilisés à tort.
