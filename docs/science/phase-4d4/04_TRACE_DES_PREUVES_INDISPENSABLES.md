# 04 — Le chemin des preuves

`api/_trace.js`, hors ligne, relié à rien. Il ne note que ce qui se voit : trouvé, écarté, transmis, cité, cité dans une phrase qui porte une condition, une exception ou une opposition. Il ne dit jamais ce que l'IA a pensé.

## Les huit issues d'une preuve attendue

utilisée directement · utilisée comme réserve · utilisée comme contre-argument · peut-être déjà couverte par une source citée · inapplicable · insuffisamment documentée · non transmise · oubli potentiel à contrôler.

« Peut-être déjà couverte » est un indice : les trois quarts des mots sont dans un passage cité. Il faut lire pour conclure.

## Les six réponses réelles de la 4D.3

`node outils/qualite/trace-4d4.mjs`, sans IA. Les preuves attendues ont été choisies par une IA **après** lecture des réponses : ce n'est pas une mesure à l'aveugle.

| Question | Nouveaux livres | Transmis | Cités | Preuves attendues |
|---|---|---:|---:|---|
| R12 | sans | 12 | 3 | zadmaad/4:362 : non transmise ; zadmaad/1:158 : non transmise ; zadmaad/2:392 : non transmise |
| R12 | avec | 15 | 6 | zadmaad/1:158 : utilisée directement ; zadmaad/4:362 : utilisée directement ; zadmaad/2:392 : utilisée directement |
| Q15 | avec | 52 | 6 | zadmaad/5:1240 : oubli potentiel à contrôler ; zadmaad/5:1239 : oubli potentiel à contrôler ; ilam/2:142 : oubli potentiel à contrôler ; umm/67:167 : utilisée directement ; zadmaad/5:1238 : non transmise |
| Q15 | sans | 42 | 8 | umm/67:167 : utilisée directement ; zadmaad/5:1238 : non transmise ; zadmaad/5:1239 : non transmise ; ilam/2:142 : non transmise ; zadmaad/5:1240 : non transmise |
| Q14 | identique | 37 | 6 | muwafaqat/3:413 : non transmise ; muwafaqat/3:414 : non transmise ; muwafaqat/3:415 : non transmise |
| Q14 | identique | 37 | 9 | muwafaqat/3:413 : non transmise ; muwafaqat/3:414 : non transmise ; muwafaqat/3:415 : non transmise |

## Ce que cela montre

- **R12** : les trois passages de Zad al-Ma'ad arrivent et sont cités.
- **Q15** : trois passages arrivent et ne sont pas cités ; un quatrième, le plus utile, n'était jamais arrivé (document 05).
- **Q14** : la règle attendue n'avait jamais été transmise. L'IA ne pouvait pas la citer.

Aucune citation n'est imposée : « oubli potentiel » demande une lecture, pas une correction automatique.
