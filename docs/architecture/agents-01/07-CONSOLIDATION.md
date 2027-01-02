# Consolidation

**Version :** v1 · gardée

- **Mission** : Réunir les contrôles et la déclaration de l'IA, trancher les désaccords, écarter les doublons, tenir le registre.
- **Périmètre** : Arbitrage entre règles et liens déclarés.
- **Données autorisées** : Sorties de 01 à 04, structure contrôlée.
- **Interdictions** : Croire un lien sur parole ; lever une certitude du texte ; ajouter un appel payant.
- **Entrée** : `lignes[], retirées, langue, structure`
- **Sortie** : Même format que 04
- **Critère de réussite** : Mieux que les règles seules, et prudent si la structure est mauvaise.
- **Tests et résultat** : Liens déclarés : 11 laissées, comme E, avec 104 avis inutiles au lieu de 123. Liens abîmés : 35 laissées, contre 65 en croyant l'IA sur parole.
- **Limites** : Avec de bons liens, D seule est aussi bonne et plus discrète (49 avis inutiles).
- **Transférable** : `consolider.mjs` (A), consigne courte (B).

Versions : chaque changement change le numéro, l'empreinte (`docs/science/coran-04c/FIGE.txt`) et une ligne de `DECISIONS.md`.
