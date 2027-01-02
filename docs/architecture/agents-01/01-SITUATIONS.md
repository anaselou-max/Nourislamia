# Compréhension des situations

**Version :** v1 · gardée, effet faible

- **Mission** : Dire ce qu'est chaque ligne : titre, liste, tableau, citation, question, digression ; et où elle se trouve.
- **Périmètre** : La forme du texte seulement. Les faits, les personnes, les intentions et les informations manquantes ne sont **pas** reconnus par programme : ils passent par la nature `k`, `q` et le signe `?` de la structure déclarée.
- **Données autorisées** : Lignes de la réponse.
- **Interdictions** : Inventer une information absente ; juger la question ; lire un compte ou un nom.
- **Entrée** : `lignes[]`
- **Sortie** : `{ ordre, R[i] : titre, liste, tableau, digression, avant, section }`
- **Critère de réussite** : Moins de phrases justes averties ou perdues, sans laisser plus de phrases trompeuses.
- **Tests et résultat** : Anciens cas : sans elle, 8 perdues au lieu de 6, 100 avis inutiles au lieu de 78. Cas inédits : 88 au lieu de 87, donc presque rien.
- **Limites** : Une digression n'est reconnue que par des tournures connues.
- **Transférable** : `situations.mjs` (classe A).

Versions : chaque changement change le numéro, l'empreinte (`docs/science/coran-04c/FIGE.txt`) et une ligne de `DECISIONS.md`.
