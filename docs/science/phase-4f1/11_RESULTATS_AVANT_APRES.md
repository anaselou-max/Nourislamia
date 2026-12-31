# 11. Résultats avant et après

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

« Avant » : la recherche existante de l'Espace Imam, sans tri, avec les mêmes mots arabes. Ce n'est pas le moteur en ligne, où l'IA propose les versets.

| | Travail | Validation | **Final, seule mesure neuve** | Final corrigé, déjà vu |
|---|---|---|---|---|
| Questions | 52 | 37 | **68** | 68 |
| Indispensables, avant | 42/53 | 25/32 | **53/64** | 53/64 |
| Indispensables, après | 53/53 | 31/32 | **56/64 (87,5 %)** | 57/64 (89,1 %) |
| Question seule | 30/53 | 16/32 | **24/64** | 25/64 |
| Premier rang | 93 % | 89,7 % | **92,9 %** | 94,6 % |
| Trois, cinq, dix premiers | 95,3 / 100 / 100 % | 98,3 % | **91,1 %** | 92,9 % |
| MRR | 0,958 | 0,948 | **0,938** | 0,955 |
| nDCG | 0,883 | 0,760 | **0,731** | 0,749 |
| État de citation juste | 32/33 | 22/22 | **31/36** | 32/36 |
| Fausse dite exacte | 0 | 0 | **1** | 0 |
| Hors sujet, avant | 152/206 | 94/138 | **208/279** | 208/279 |
| Hors sujet, après | 5/71 (7 %) | 0/39 | **11/74 (14,9 %)** | 8/72 (11,1 %) |
| Silences justes | 9/9 | 8/8 | **11/12** | 11/12 |
| Contexte joint | 4/5 | 6/9 | **11/13** | 11/13 |

**La baisse entre la validation et le final est normale : mes réglages étaient trop adaptés à mes lots de travail.** Seul le final compte.

## Pourquoi cela échoue
- F65 : l'invocation du qunût n'est pas dans le Coran sous ce nom. Cinq versets d'invocation sont sortis, dits « incertains ». Près de la moitié du bruit.
- F11 : début de phrase commun à onze versets. Corrigé.
- F28 : lettres latines ambiguës.
- F40, F42, F48 : un seul verset d'un passage de deux ou trois.
- F62 : deux récits demandés, un seul retrouvé.
- F12 : verset modifié non rapproché.

## Par langue, lot final
Français 24/26, arabe 10/12, anglais 6/6, indonésien 3/3, ourdou 2/2, malais 1/1, mélange 1/1, darija latine 4/5, darija arabe 3/5, turc 2/3. **Trop peu de questions par langue pour conclure.**

## Conditions et exceptions
Dans les cinq questions de ce type, les cinq versets attendus sont là. Que leur condition soit respectée dans une réponse n'est pas mesuré.

Détail : `resultats/mesures.csv`, `par-langue.csv`, `par-categorie.csv`, `echecs-finale.csv`.
