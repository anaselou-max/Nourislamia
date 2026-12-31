# 04 — Comparaison des moteurs de recherche

Mêmes livres (Muwatta', Nukhba, Ibn as-Salah, Bidayat al-Mujtahid : 4 905 passages), mêmes questions. **Question brute, sans l'IA.** Réglages figés avant : [protocole](../../qualite/v4.5/protocole.json). Résultats par question : [final](../../qualite/v4.5/recherche-fin.json), [développement](../../qualite/v4.5/recherche-dev.json).

## Jeu final : 91 questions et 12 sans réponse
| Méthode | 1er | 5 premiers | 10 premiers | Précision à 5 | MRR | nDCG | Sans rien | Seulement du faux | Se tait à raison |
|---|---|---|---|---|---|---|---|---|---|
| BM25, seuil actuel | 1 % | 2 % | 2 % | 0 % | 0,013 | 0,006 | 89 | 0 | 12 sur 12 |
| BM25, sans seuil | 4 % | 9 % | 10 % | 2 % | 0,064 | 0,056 | 61 | 21 | 9 sur 12 |
| Moteur actuel (mots, dictionnaire, seuils) | 7 % | 9 % | 10 % | 3 % | 0,073 | 0,057 | 60 | 22 | 10 sur 12 |
| BM25 + dictionnaire | 8 % | 13 % | 21 % | 4 % | 0,105 | 0,100 | 49 | 23 | 7 sur 12 |
| Racines ISRI | 6 % | 9 % | 14 % | 3 % | 0,074 | 0,066 | 60 | 18 | 9 sur 12 |
| Racines + dictionnaire | 7 % | 13 % | 20 % | 5 % | 0,104 | 0,089 | 49 | 24 | 7 sur 12 |
| Lemmes CAMeL | 6 % | 8 % | 10 % | 2 % | 0,066 | 0,060 | 61 | 21 | 9 sur 12 |
| Lemmes + dictionnaire | 4 % | 12 % | 14 % | 4 % | 0,074 | 0,075 | 49 | 29 | 7 sur 12 |
| multilingual-e5-small | 6 % | 19 % | 30 % | 4 % | 0,114 | 0,096 | 0 | 64 | 0 sur 12 |
| multilingual-e5-base | 15 % | 31 % | 37 % | 8 % | 0,221 | 0,196 | 0 | 57 | 0 sur 12 |
| gte-multilingual-base | 16 % | 34 % | 40 % | 10 % | 0,247 | 0,198 | 0 | 55 | 0 sur 12 |
| BGE-M3 | 40 % | 56 % | 59 % | 15 % | 0,454 | 0,354 | 0 | 37 | 0 sur 12 |
| Qwen3-Embedding-0.6B | 6 % | 16 % | 19 % | 4 % | 0,089 | 0,071 | 0 | 74 | 0 sur 12 |
| gte + racines + dictionnaire | 12 % | 31 % | 41 % | 9 % | 0,201 | 0,177 | 0 | 54 | 0 sur 12 |
| BGE-M3 + racines + dictionnaire | 15 % | 41 % | 50 % | 11 % | 0,257 | 0,226 | 0 | 45 | 0 sur 12 |
| Qwen3 + racines + dictionnaire | 9 % | 20 % | 30 % | 6 % | 0,141 | 0,117 | 0 | 64 | 0 sur 12 |
| gte + racines + dictionnaire, avec silence | 12 % | 31 % | 40 % | 9 % | 0,200 | 0,175 | 3 | 52 | 10 sur 12 |

« Précision à 5 » est basse par construction : beaucoup de questions n'ont qu'une ou deux pages attendues.

## Écarts, dans les 10 premiers
- `gte` moins moteur : **30 points, entre 19 et 42** (95 %). Solide.
- racines + dictionnaire moins BM25 + dictionnaire : -1 points, entre -8 et 5. Pas de différence démontrée.
- BGE-M3 moins moteur : **49 points, entre 37 et 62**. Solide.
- BGE-M3 moins `gte` : **20 points, entre 10 et 30**.
- BGE-M3 fondu avec racines et dictionnaire, moins BGE-M3 seul : -9 points, entre -18 et 0. Notre dictionnaire le dégrade.
- BGE-M3 moins Qwen3 en 8 bits : **41 points, entre 29 et 53**.
- `gte` moins `e5-base` : 2 points, entre -9 et 13. Pas de différence démontrée.
- fusion moins `gte` seul : 1 points, entre -8 et 10. Pas de différence démontrée.

## Par type de question, 10 premiers
| | Questions | Moteur actuel (mots, dictionnaire, seuils) | multilingual-e5-base | gte-multilingual-base | BGE-M3 | Qwen3-Embedding-0.6B |
|---|---|---|---|---|---|---|
| B, sujets connus | 14 | 7 % | 21 % | 50 % | 64 % | 21 % |
| C, absents du dictionnaire | 23 | 4 % | 39 % | 26 % | 56 % | 17 % |
| D, sept langues | 28 | 0 % | 54 % | 43 % | 75 % | 21 % |
| F, termes proches | 10 | 20 % | 20 % | 20 % | 20 % | 20 % |
| G, plusieurs preuves | 8 | 38 % | 38 % | 75 % | 75 % | 12 % |
| H, exceptions | 8 | 25 % | 25 % | 38 % | 38 % | 12 % |

## Par langue
| | Questions | Moteur actuel (mots, dictionnaire, seuils) | multilingual-e5-base | gte-multilingual-base | BGE-M3 | Qwen3-Embedding-0.6B |
|---|---|---|---|---|---|---|
| français | 20 | 0 % | 30 % | 40 % | 60 % | 20 % |
| anglais | 19 | 10 % | 47 % | 42 % | 63 % | 26 % |
| arabe | 11 | 0 % | 36 % | 36 % | 64 % | 27 % |
| darija | 9 | 11 % | 44 % | 22 % | 56 % | 33 % |
| malais | 10 | 0 % | 40 % | 40 % | 50 % | 10 % |
| ourdou | 11 | 9 % | 18 % | 55 % | 55 % | 9 % |
| indonésien | 11 | 46 % | 46 % | 36 % | 64 % | 0 % |

## Par discipline
| | Questions | Moteur actuel (mots, dictionnaire, seuils) | multilingual-e5-base | gte-multilingual-base | BGE-M3 | Qwen3-Embedding-0.6B |
|---|---|---|---|---|---|---|
| droit | 41 | 17 % | 32 % | 49 % | 66 % | 27 % |
| science du hadith | 24 | 8 % | 12 % | 29 % | 25 % | 12 % |
| hadith | 26 | 0 % | 69 % | 35 % | 81 % | 12 % |

Dix questions ou moins par ligne pour plusieurs groupes : une question pèse dix points.

## Jeu de développement, pour mémoire
| Méthode | 1er | 5 premiers | 10 premiers | Précision à 5 | MRR | nDCG | Sans rien | Seulement du faux | Se tait à raison |
|---|---|---|---|---|---|---|---|---|---|
| Moteur actuel (mots, dictionnaire, seuils) | 36 % | 47 % | 47 % | 29 % | 0,393 | 0,213 | 28 | 10 | 11 sur 12 |
| BM25 + dictionnaire | 40 % | 49 % | 57 % | 33 % | 0,447 | 0,321 | 20 | 11 | 9 sur 12 |
| Racines + dictionnaire | 40 % | 56 % | 61 % | 33 % | 0,475 | 0,329 | 20 | 8 | 9 sur 12 |
| gte-multilingual-base | 26 % | 50 % | 60 % | 18 % | 0,356 | 0,184 | 0 | 29 | 0 sur 12 |
| BGE-M3 | 24 % | 50 % | 64 % | 21 % | 0,329 | 0,210 | 0 | 26 | 0 sur 12 |
| gte + racines + dictionnaire | 49 % | 67 % | 75 % | 34 % | 0,566 | 0,354 | 0 | 18 | 0 sur 12 |
| BGE-M3 + racines + dictionnaire | 46 % | 67 % | 71 % | 38 % | 0,545 | 0,363 | 0 | 21 | 0 sur 12 |

Le dictionnaire avait été enrichi après lecture de ce jeu. L'écart avec le jeu final montre un réglage sur les questions connues.

## Limites
- Questions et pages attendues écrites par IA, sans relecture humaine ; d'autres bonnes pages existent sûrement.
- Le repérage des pages s'est aidé de mots arabes : un peu favorable aux méthodes par mots.
- Quelques sujets touchent d'anciens jeux : pluie, œil, soie, éternuement, main gauche, homicide involontaire.
- Les méthodes par mots cherchent seulement en arabe. Dans l'app, l'IA traduit d'abord : leur score réel est meilleur. **Le mesurer demande un essai payant.**
- Ce jeu est maintenant connu : il ne servira plus d'évaluation indépendante. Les 52 questions réservées n'ont pas été ouvertes.
