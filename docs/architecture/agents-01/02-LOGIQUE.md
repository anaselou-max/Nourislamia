# Analyse logique

**Version :** v1 · gardée, effet modeste

- **Mission** : Repérer le plan : titre et section, étapes numérotées, « la deuxième », tableau et légende.
- **Périmètre** : Liens écrits dans le texte. Cause, justification et conclusion implicites : seulement si l'IA les déclare.
- **Données autorisées** : Lignes et sortie de 01.
- **Interdictions** : Présenter un lien supposé comme démontré : chaque lien porte `certaine`, `probable` ou `inconnue`.
- **Entrée** : `lignes[], S`
- **Sortie** : `[{ de, vers, type, force, raison }]`
- **Critère de réussite** : Moins de conclusions et de listes qui changent de sens.
- **Tests et résultat** : Cas inédits : sans elle, 69 laissées au lieu de 66. Anciens cas : 14 au lieu de 6.
- **Limites** : Ne suit pas un raisonnement étalé sur plusieurs paragraphes.
- **Transférable** : `logique.mjs` (A).

Versions : chaque changement change le numéro, l'empreinte (`docs/science/coran-04c/FIGE.txt`) et une ligne de `DECISIONS.md`.
