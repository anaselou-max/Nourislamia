# 05 — Modèles de sens et reclasseurs

Tout a tourné ici, sur processeur. **Aucun livre ni question envoyé à un service.** Modèles en 8 bits, 384 jetons au plus ; un passage long est coupé, son meilleur morceau compte.

## Modèles de sens, jeu final
| Modèle | Licence | Taille | Question | Mémoire | Index | Préparation des livres | 5 premiers | 10 premiers | nDCG |
|---|---|---|---|---|---|---|---|---|---|
| multilingual-e5-small | MIT | 118 Mo | 8 ms | 0,9 Go | 8,5 Mo | 115 s | 19 % | **30 %** | 0,096 |
| multilingual-e5-base | MIT | 279 Mo | 20 ms | 0,9 Go | 17 Mo | 245 s | 31 % | **37 %** | 0,196 |
| gte-multilingual-base | Apache 2.0 | 340 Mo | 22 ms | 1,3 Go | 17 Mo | 293 s | 34 % | **40 %** | 0,198 |
| BGE-M3 | MIT | 569 Mo | 31 à 53 ms | 1,5 Go | 22,6 Mo | 1 291 s* | 56 % | **59 %** | 0,354 |
| Qwen3-Embedding-0.6B | Apache 2.0 | 614 Mo | 160 ms | 2,4 Go | 22,6 Mo | 1 361 s* | 16 % | **19 %** | 0,071 |

\* D'autres calculs tournaient : durée surévaluée. Mémoire : le plus haut relevé pendant la préparation des livres ; pour une question, 0,5 à 1,1 Go.

**Qwen3 : prudence.** L'exemple officiel du modèle est retrouvé (0,756 et 0,619), donc le calcul est bon. Mais sa forme en 8 bits est bruitée : la même phrase, calculée seule ou avec d'autres, n'est ressemblante à elle-même qu'à 0,93, et les textes sans rapport se ressemblent trop (0,24 et 0,25). Son 19 % juge cette forme-là, **pas le modèle complet**, non essayé.

## Reclasseurs, jeu de développement
Sur les 20 premiers de « gte + racines + dictionnaire ».

| Reclasseur | Licence | 1er | 5 premiers | 10 premiers | nDCG | Par question |
|---|---|---|---|---|---|---|
| **sans reclasseur** | | **49 %** | **67 %** | **75 %** | **0,354** | |
| mMiniLM multilingue (119 Mo) | Apache 2.0 | 31 % | 58 % | 75 % | 0,269 | 1,4 s |
| gte-multilingual-reranker (341 Mo) | Apache 2.0 | 29 % | 53 % | 72 % | 0,249 | 3,6 s |
| bge-reranker-v2-m3 (571 Mo) | Apache 2.0 | 33 % | 69 % | 76 % | 0,308 | 8,9 s |

Les deux premiers dégradent tout. `bge-reranker-v2-m3` gagne un ou deux points dans les 5 et 10 premiers, mais perd au premier rang et au classement, pour près de 9 s par question. Il ne fait pas nettement mieux : selon le protocole, aucun n'est passé au jeu final. Durées relevées avec d'autres calculs en cours, donc surévaluées.

## Se taire
Meilleure ressemblance, avec et sans réponse possible, au développement : `gte` les sépare à 0,94 sur 1, BGE-M3 0,88, `e5-small` 0,85, `e5-base` 0,81. Seuil `gte` 0,60 : 10 sur 12 silences justes au jeu final. **Aucun seuil n'a été réglé pour BGE-M3** : à faire sur un jeu neuf.

## Non évalués
| | Raison |
|---|---|
| jina-reranker-v2 | licence non commerciale |
| EmbeddingGemma | licence Gemma, conditions propres |
| GATE-AraBert, Arabic-Triplet-Matryoshka | libres (Apache 2.0), mais sans version ONNX prête : demandent PyTorch, non installé |
| snowflake-arctic-embed-m-v2 | libre, non téléchargé : temps de calcul |
| modèles payants | interdits par la mission |

Aucun modèle **spécialisé pour l'arabe** n'a donc été mesuré : ne rien en conclure.

## Limites
Forme en 8 bits seulement : les modèles complets peuvent faire mieux. Textes arabes classiques, dont les diacritiques sont retirés pour l'index seulement.
