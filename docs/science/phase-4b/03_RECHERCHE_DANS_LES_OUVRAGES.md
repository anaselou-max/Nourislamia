# 03 — Recherche dans les livres nommés

## Le défaut
Le plan nommait les bons livres ; le moteur n'ouvrait que Bidayat al-Mujtahid et le Muwatta', et un seul passage par livre d'école.

## Ce qui change
- Chaque livre nommé est ouvert et classé avec tout le plan : trois passages de tête, le premier de chaque sous-question, puis le premier des recherches de condition et d'exception. Cinq à sept passages par livre.
- La page d'avant vient avec le passage si sa phrase est coupée.
- Rien d'assez proche : une seule relance, avec les synonymes contrôlés.
- Ces livres ont leur propre place (26 000 caractères). **Une première version chassait 26 passages d'autres étapes, dont 6 cités en 4A. Trouvé en mesurant, corrigé : aucun passage de la 4A ne disparaît.**
- Un livre absent, retiré ou sans droit établi n'est pas consulté, et la trace dit pourquoi. Une recherche vide s'écrit « cela ne dit pas que le livre n'en parle pas ».

## La trace
Une ligne par livre et par sous-question : `sous_question`, `concept`, `ouvrage`, `identifiant`, `statut`, `autorise`, `requetes`, `resultats`, `selectionnes`, `transmis`, `rejets`, `absence`, `relance`. Sur les 20 questions : **131 lignes**, 98 avec un passage retenu, 9 pour un livre non consulté.

Exemple, Q03, al-Mabsut : 355 passages regardés, transmis `mabsut/3:85`, `mabsut/3:62`, `mabsut/3:93`, `mabsut/6:83`.

## Mesures, sans IA
| | 4A | Aujourd'hui |
|---|---|---|
| Passages donnés à l'IA, 20 questions | 380 | 699 |
| Caractères, en moyenne par question | 17195 | 34375 |
| Passages décisifs manqués | 15 | 8 |
| Temps de recherche par question | — | 2.5 s (médiane, trois essais en parallèle) |

Jeu de la 3C, déjà connu, pour vérifier qu'on n'a rien cassé : bon passage retenu 109 fois sur 113, dans les trois premiers 105 fois.

**Prix de ce choix** : l'IA reçoit deux fois plus de texte. Personne ne sait encore si elle s'en sert bien.

Code : `api/_nommes.js`, `api/_moteur.js`. Refaire : `node outils/recherche/rejeu-4b.mjs 0 1`.
