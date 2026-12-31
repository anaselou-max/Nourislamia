# 07 — Contrôle logique structuré

`api/_affirmations.js`. **Relié à rien.** L'ancien contrôle par mots (`_logique.js`) reste débranché ; ses listes n'ont pas été complétées.

## Principe
Chaque phrase devient une fiche : qui parle, sujet, jugement, portée, conditions, exceptions, doute, preuves. Une conclusion est comparée **aux affirmations de la même réponse** sur lesquelles elle s'appuie. Six comparaisons : jugement renversé, avis devenu règle, avis donné à un autre, condition perdue, portée élargie, doute effacé. Les cas douteux vont dans une liste `aRelire`, prévue pour une lecture par l'IA, **jamais appelée**.

## Mesure sur les 28 vraies réponses déjà payées
617 affirmations, 67 conclusions, dont **38 reliées** à une preuve de la réponse.

| Faute introduite par programme | Vues |
|---|---|
| Avis devenu règle | 4 sur 4 |
| Avis donné à un autre imam | 6 sur 6 |
| Condition perdue | 5 sur 5 |
| Portée élargie | 8 sur 8 |
| Jugement renversé | 2 sur 2 |
| **Conclusions fidèles refusées** | **0 sur 25** |

**Ces chiffres sont flatteurs** : les fautes sont fabriquées par nous, et le programme a été corrigé après un premier passage (5 sur 10, 4 sur 5, 2 sur 8, 1 sur 1). Une vraie faute de l'IA sera moins nette.

## Mesure sur des phrases jamais vues
Les deux lots de la phase 3A, une seule fois :

| | Fautes vues | Phrases justes refusées |
|---|---|---|
| Lot 1 | **3 sur 28** | 0 sur 23 |
| Lot 2 | **0 sur 26** | 0 sur 14 |

**Échec sur le raisonnement général.** Cause fausse, « nécessaire » pris pour « suffisant », silence pris pour preuve : le programme ne voit rien. Il contrôle la fidélité d'un résumé, pas la logique.

## Décision
Garder débranché. Utile plus tard comme garde-fou contre un résumé infidèle, après essai sur des réponses neuves. Le raisonnement général demande une lecture par l'IA, donc un essai payant.
