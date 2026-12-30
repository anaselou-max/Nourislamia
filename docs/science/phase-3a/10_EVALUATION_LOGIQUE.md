# 10 — Évaluation logique

15 catégories, exemples **synthétiques** : aucun récit, aucune école, aucun acte réel. `node outils/logique/banc.mjs`.

| | Fautes vues | Phrases justes refusées |
|---|---|---|
| Lot 1, connu du programme | 32/32 | 0/26 |
| **Lot 2, phrases neuves, première mesure** | **3/29** | 1/16 |

**Ce contrôle ne se généralise pas.** Des règles sur les mots reconnaissent leurs propres exemples, pas un raisonnement. Il reste donc débranché : le relier aurait donné une fausse sécurité.

Après cette mesure, seule la détection des affirmations du lecteur a été élargie (« pourquoi X est interdit ? » suppose que X l'est). Relancé aujourd'hui, le lot 2 compte donc plus de fautes vues : **3/29**. Seul 3/29 est une mesure sur des phrases neuves.

## Ce qui protège vraiment
Le second lecteur (l'IA) doit recopier les mots de la source ; le contrôle final vérifie que retirer une phrase ne change pas le sens. Voir la phase 2D.

## Relié au moteur privé
Une affirmation dite avec assurance est donnée à l'IA comme « affirmée sans preuve ». Effet sur la vraie IA : **non essayé**.
