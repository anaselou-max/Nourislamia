# Cinq fonctions, consolidées dans un seul programme

Aucune n'appelle une IA. Elles vivent dans `outils/coran-04b/`.

| Fonction | Méthode | Décide | Test | Limite |
|---|---|---|---|---|
| Fidélité textuelle | `intervention.mjs`, `fragments.mjs` : compare avant et après, cherche la phrase mot pour mot dans les sources | ligne disparue ou trouée : elle part entière ; lieu exact ou rien | 53 cas, 1 358 passages | 15 à 20 fragments sur 56 non vus |
| Compréhension de la situation | `graphe.mjs` : blocs avec statut, source, situation, condition, exception, restriction, négation, auteur, école | un champ absent reste vide, jamais deviné | `coran04b.test.mjs` | ne comprend pas le sens, lit des indices |
| Détection des dépendances | `graphe.mjs` : liens « certaine », « probable », « inconnue », avec leur raison | certaine : suspendre ; probable : avertir ; inconnue : compter | 120 cas, puis 200 inédits | faible sur tableaux, listes titrées, liens implicites |
| Critique des changements de sens | `negations.mjs`, `mots.mjs` : négation, condition, exception, restriction en 20 langues | changé, incertain ou gardé | 70 transformations | 15 faux soupçons sur 35 ; un dictionnaire ne suffit pas |
| Consolidation | `strategies.mjs` : applique, puis recontrôle la mise en page | ne retire que ce qui dépend, jamais tout | les sept stratégies | une seule mesure inédite |

**Erreurs rencontrées** : un titre déjà vide était pris pour un titre vidé (corrigé) ; les hadiths contrôlés étaient relus comme du texte d'IA (corrigé dans l'essai) ; trop de soupçons sur l'arabe courant (contraste renforcé) ; un aveu de limite peut être suspendu (ouvert).
Un seul agent a servi, sans dépense, à écrire le lot final sans voir le programme.
