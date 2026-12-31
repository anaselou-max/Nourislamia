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

# Banc de la phase 3C

Mêmes règles : rien n'est appelé par l'app. Résultats : `docs/science/phase-3c/`.

1. `python3 outils/recherche/service-sens.py <dossier du modèle>` : BGE-M3 sur `127.0.0.1:8765`, jamais ailleurs.
2. `NOUR_SENS_DOSSIER=<index> NOUR_SENS_ADRESSE=http://127.0.0.1:8765` pour les suivants.
3. `indexer-sens.mjs <livres>` : l'index ; seuls les passages modifiés sont recalculés.
4. `sept.mjs <jeu> <plans> <sortie>` : les sept architectures, 7 minutes. `bilan7.mjs` : les tableaux.
5. `ablation.mjs` : combien de recherches du plan servent. Exploratoire.

`docs/qualite/v5/jeu.json` est maintenant connu : ne plus régler dessus, ni le dire indépendant.
