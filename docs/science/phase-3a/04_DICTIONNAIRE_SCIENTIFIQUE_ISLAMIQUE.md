# 04 — Dictionnaire scientifique

Fichier : `assets/corpus/dictionnaire.json`, écrit par `outils/corpus/dictionnaire.mjs`. Le moteur de recherche ne l'ouvre pas : il lit `concepts.json`.

| État | Nombre |
|---|---|
| Créés | 309 |
| Documentés : terme retrouvé à la lettre dans un livre | 302 |
| Utilisables : mènent à un passage | 272 |
| Définis par une phrase du livre | 30 |
| **Validés par une personne** | **0** |

Disciplines : fiqh 196, sciences du hadith 49, mots-outils 64.

## Une fiche
24 champs : terme, variantes, racine, translittérations, discipline, définition et passage, explication, synonymes, distinctions, divergences, exceptions, références, traductions, provenance, niveau, date, version.

## Règles
- Une définition est **découpée dans le livre** par programme. Introuvable : la fabrication s'arrête.
- L'explication en français est écrite par IA, et le dit.
- Un synonyme n'est noté que si un livre l'écrit. Une donnée absente s'écrit « inconnu ».

## Faiblesses
- 279 notions sans définition.
- « Divergences » et « exceptions » : un mot repéré dans un passage, à lire. Cela ne dit pas sur quoi porte la divergence.
- « Opposés » est vide : aucun n'a été documenté.
- Pour le jeûne, la retraite, le pèlerinage et le riba, la définition est celle de la **langue**, pas celle du droit.
- Mots darija, malais, indonésiens et ourdous proposés par IA, sans relecteur.
