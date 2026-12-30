# Banc de recherche de la phase 3B

Outils d'essai, jamais appelés par l'app. Aucun modèle ni index n'est dans le dépôt.

`NOUR_ML` désigne un dossier de travail ; les modèles ONNX sont dans `$NOUR_ML/../modeles/<nom>/`. Lancer depuis la racine du dépôt, les fichiers `r-*.json` et `*.npz` étant dans `$NOUR_ML`.

1. `lexical.mjs` : BM25, moteur, racines, lemmes.
2. `plonger.py <modele> docs <livres>`, puis `q` : les livres et les questions en nombres.
3. `sem.py dev|fin <modeles>` : le sens et les fusions.
4. `rec.py <reclasseur> <jeu> <liste> <n>` ; `seuil.mjs` : reclasser, se taire.
5. `final.mjs dev|fin`, `detail.mjs` : tableaux.

**`dev` sert à régler. `fin` se lit seulement**, avec les réglages de `docs/qualite/v4.5/protocole.json`. Il est désormais connu : une prochaine évaluation indépendante demande un jeu neuf.

La base CAMeL Tools est sous GPL v2 : elle n'a servi qu'à mesurer, rien n'en est repris.
