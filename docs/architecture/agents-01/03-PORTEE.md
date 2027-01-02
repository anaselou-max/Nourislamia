# Conditions et exceptions

**Version :** v1 · gardée, effet minime

- **Mission** : Retrouver la ligne qui limitait la phrase d'avant : condition, exception, restriction, mot repris entre guillemets.
- **Périmètre** : Mots de restriction dans 20 langues.
- **Données autorisées** : Lignes, mots de liaison de 04B.
- **Interdictions** : Dire si la condition est juste en religion ; supprimer une phrase pour un simple doute.
- **Entrée** : `lignes[], S, langue`
- **Sortie** : Liens vers le bas, toujours `probable` : ils avertissent.
- **Critère de réussite** : Moins de règles devenues trop générales.
- **Tests et résultat** : Cas inédits : sans elle, 67 laissées au lieu de 66. Anciens cas : 11 au lieu de 6.
- **Limites** : 17 exceptions sur 22 lui échappent encore quand aucun mot ne les annonce.
- **Transférable** : `portee.mjs` (A).

Versions : chaque changement change le numéro, l'empreinte (`docs/science/coran-04c/FIGE.txt`) et une ligne de `DECISIONS.md`.
