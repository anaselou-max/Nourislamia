# Fidélité scientifique

**Version :** v1 · en partie écartée

- **Mission** : Vérifier qu'une ligne ne dit pas plus que sa source : source remise, auteur, réserve, verset hors repère.
- **Périmètre** : Présence et attribution. Pas le sens.
- **Données autorisées** : Textes remis à l'IA, leurs auteurs et réserves.
- **Interdictions** : Juger un hadith ou un avis ; valider un sens religieux.
- **Entrée** : `lignes[], sources`
- **Sortie** : Fautes nommées par ligne
- **Critère de réussite** : Aucune source inventée ou mal attribuée.
- **Tests et résultat** : Fautes fabriquées : toutes vues par les tests. **Reformulations : 15 changements vus sur 30, 21 fausses alertes sur 30, donc écartées.**
- **Limites** : Le sens reste à juger par une personne. Non mesurée sur de vraies réponses.
- **Transférable** : Le contrôle des sources dans `structure.mjs` (A) ; `quarantaine.mjs` (A).

Versions : chaque changement change le numéro, l'empreinte (`docs/science/coran-04c/FIGE.txt`) et une ligne de `DECISIONS.md`.
