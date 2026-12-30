# 06 — Robustesse de la recherche

*Mesuré*, sans aucun appel à l'IA. Questions, réponses attendues et résultats : `docs/qualite/v3/2c/robustesse.json` et `robustesse-v3.json`. Pour refaire : `node outils/qualite/robustesse.mjs`.

**Ce sont des tests de développement, pas une évaluation indépendante.** J'ai écrit les 53 questions après avoir lu le lexique du moteur, et choisi moi-même la page attendue. Les 52 questions réservées n'ont pas été ouvertes.

## Résultat

| Façon de demander | Questions | Page attendue trouvée | En partie | Sujet non reconnu |
|---|---|---|---|---|
| Synonymes (« contact physique » pour « toucher ») | 6 | 0 | 0 | 5 |
| Fautes d'écriture | 6 | 1 | 0 | 3 |
| Question indirecte (« j'ai un train tout l'après-midi ») | 6 | 1 | 0 | 3 |
| Question longue | 4 | 0 | 0 | 2 |
| Un ou deux mots | 6 | 2 | 0 | 1 |
| Arabe en lettres latines, darija | 6 | 2 | 0 | 4 |
| Deux questions en une | 5 | 1 | 4 | 0 |
| Arabe, autres mots | 6 | 1 | 0 | 2 |
| **Total** | **45** | **8** | **4** | **20** |
| Hors sujet (vélo, météo, bitcoin) | 8 | 0 page donnée, c'est le bon résultat | | |

**C'est faible : 8 sur 45.** Le programme seul ne comprend que les mots de sa liste.

## Pourquoi c'est moins grave en vrai, et ce qui reste grave

Pendant une vraie question, l'IA écrit d'abord ses propres recherches en arabe classique. Dans l'essai, elle a compris la question très fautive (R03) et la darija (R04) sans erreur. Le chiffre de 8 sur 45 mesure donc le programme sans cette aide. **L'effet réel de l'aide sur ces 45 questions : non vérifié**, il faudrait des appels payants.

Ce qui reste grave même avec l'IA : R03 et R04 étaient comprises, et la page utile n'a pourtant pas été trouvée.

## Ce qu'on apprend

| Constat | Exemple | Suite possible |
|---|---|---|
| Le sujet est reconnu, mais ce sont les mauvaises pages du chapitre qui sortent | t07, t14 : « jeûne » reconnu, le chapitre sort sans Muwatta' 681 | chercher aussi les mots précis, pas seulement le sujet |
| Une question à deux sujets n'a qu'une réponse | t35 : distance trouvée ou vendredi trouvé, pas les deux | donner une place garantie à chaque sujet |
| Un mot peut tromper | t36 : « endormi » a été pris pour « prière manquée » | regarder les mots autour |
| Un terme exact ne donne pas sa définition | t27 : « mutawatir » donne Ibn as-Salah, pas la Nukhba n° 1 | favoriser la page qui définit |
| Aucune fuite hors sujet | h01 à h08 | à garder dans tout changement |

La correction faite après la campagne (particules collées) ne change rien ici : toujours 8 sur 45.
