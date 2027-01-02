# Dépendances documentaires

**Version :** v1 · gardée, l'essentiel du gain

- **Mission** : Tenir le graphe : qui dépend de quoi, d'où vient le lien, et ce qui arrive quand une ligne part.
- **Périmètre** : Liens de 04B adoucis, liens de 02 et 03, voisinage.
- **Données autorisées** : Lignes, lignes retirées.
- **Interdictions** : Effacer sur un doute ; propager un avertissement en chaîne ; toucher au Coran ou aux livres.
- **Entrée** : `lignes[], retirées, langue`
- **Sortie** : Par ligne : `garder`, `signaler`, `suspendre`, `retiree`, avec la raison et la compétence d'origine.
- **Critère de réussite** : Moins de phrases trompeuses laissées, 2 % au plus de justes perdues.
- **Tests et résultat** : Cas inédits : sans elle, 94 laissées au lieu de 66.
- **Limites** : Le voisinage avertit pour rien 15 fois sur 100.
- **Transférable** : `dependances.mjs` (A).

Versions : chaque changement change le numéro, l'empreinte (`docs/science/coran-04c/FIGE.txt`) et une ligne de `DECISIONS.md`.
