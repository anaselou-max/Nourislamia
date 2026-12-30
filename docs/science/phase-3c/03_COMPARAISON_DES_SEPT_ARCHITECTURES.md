# 03 — Comparaison des sept architectures

Mêmes questions, même plan, mêmes passages, réglages figés avant la mesure. Ces chiffres jugent **la recherche de passages, pas la qualité religieuse** d'une réponse.

## 90 questions avec un passage attendu
| | R@1 | R@5 | R@10 | P@5 | MRR | nDCG | Passages retrouvés | Hors sujet | Questions perdues |
|---|---|---|---|---|---|---|---|---|---|
| **A** Moteur actuel, sans IA | 10 % | 16 % | 16 % | 6 % | 0,12 | 0,08 | 27 | 48 % | 76 |
| **B** Mots, sans seuil | 10 % | 14 % | 16 % | 3 % | 0,12 | 0,09 | 17 | 75 % | 76 |
| **C** BGE-M3, question telle quelle | 29 % | 48 % | 60 % | 14 % | 0,37 | 0,29 | 86 | 68 % | 36 |
| **D** Plan, puis mots | 83 % | **98 %** | **99 %** | 35 % | 0,89 | 0,76 | 191 | 18 % | **1** |
| **E** Plan, puis BGE-M3 | 68 % | 92 % | 93 % | 34 % | 0,77 | 0,66 | 172 | 42 % | 6 |
| **F** Plan, puis fusion | **89 %** | 97 % | **99 %** | **38 %** | **0,92** | **0,80** | **199** | 25 % | **1** |
| **G** Fusion contrôlée | 81 % | 88 % | 89 % | 33 % | 0,84 | 0,70 | 176 | **12 %** | 10 |

A rend peu de passages : deux en moyenne, et rien pour 55 questions. A ne cherche pas dans un tafsir par des mots ; hors groupe Coran, sa place ne change pas.

## 10 questions sans preuve dans nos livres (à part)
| | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| Silence juste | 6 | 6 | 0 | 0 | 0 | 0 | 1 |
| Passages montrés à tort, sur 100 possibles | 21 | 40 | 100 | 100 | 100 | 100 | 67 |

## L'écart est-il réel ? (test des signes, dix premiers)
| | Gagnées | Perdues | p |
|---|---|---|---|
| D contre B : le plan, avec les mots | 75 | 0 | moins de 0,001 |
| E contre C : le plan, avec BGE-M3 | 32 | 2 | moins de 0,001 |
| D contre C | 36 | 1 | moins de 0,001 |
| F contre E | 5 | 0 | 0,06, non prouvé |
| **F contre D : BGE-M3, une fois le plan fait** | **1** | **1** | **1, aucun écart** |
| G contre F : le contrôle | 0 | 9 | 0,004, **il dégrade** |

## Temps, mémoire, coût
@@TEMPS@@

| | Sans plan | Avec plan |
|---|---|---|
| Coût en IA | 0 $ | 0,0103 $ par question |
| Attente en plus pour l'IA | — | 3,9 s |

Mémoire du programme de mesure : 568 Mo, plus 1,1 Go pour le service BGE-M3 quand il sert.

## Avec plus de livres
Les livres ajoutés parlent des mêmes sujets, mais leurs bons passages **ne sont pas notés** : un très bon passage d'al-Umm compte ici comme une erreur. Ces chiffres sont donc trop sévères.

| | R@1 | R@5 | R@10 |
|---|---|---|---|
| D, cinq livres | 75 sur 90 | 88 | 89 |
| D, huit livres (al-Umm, al-Mabsut, al-Mughni en plus) | 48 | 76 | 86 |

Dans les huit livres, 62 % des passages montrés viennent des trois nouveaux.

@@UMM@@

## Limite principale
**Le jeu est devenu trop facile pour départager D et F** : à 89 sur 90, il ne reste plus de place pour un gain. La même IA écrit la question et le plan. L'avantage de la fusion, s'il existe, demande un jeu plus difficile, écrit par quelqu'un d'autre.
