# 08 — Les 26 erreurs logiques

**Le contrôle logique reste éteint.** En phase 3B, sur le second lot de phrases, il avait laissé passer 26 fautes. Chacune est analysée une par une dans `outils/logique/erreurs-26.mjs` : ce que le programme a lu, et ce qu'un lecteur voit.

Analyse écrite par une IA, à relire. Le programme n'a **pas** été corrigé d'après ces cas : ils ne pourraient plus servir à le mesurer.

| Catégorie | Cause principale | Présente en tout |
|---|---|---|
| Compréhension linguistique | 0 | 3 |
| Raisonnement | 4 | 7 |
| Portée | 2 | 3 |
| Conditions | 4 | 6 |
| Confusion de deux auteurs | 5 | 6 |
| Confusion de deux jugements | 4 | 6 |
| Conclusion plus large que les preuves | 2 | 10 |
| Contradiction apparente | 2 | 2 |
| Absence de référence | 2 | 2 |
| Contexte | 1 | 3 |

## Ce que cela montre
- Dans 17 cas sur 26, **la comparaison n'a pas eu lieu** : le programme n'a reconnu aucun jugement dans aucune des deux phrases, donc il n'a rien pu opposer.
- Ce n'est pas un manque de mots à ajouter. Une cause supposée, une condition nécessaire prise pour suffisante, un avis rapporté pris pour un avis adopté : il faut comprendre la phrase, pas la reconnaître.
- La conclusion trop large est la faute la plus répandue : elle accompagne 10 cas sur 26.
- La langue n'est jamais la cause principale ; elle aggrave 3 cas.

## Le banc pour comparer deux vérificateurs
`outils/logique/verificateurs.mjs` prépare la demande et note des réponses déjà obtenues. **Aucun appel n'y est fait.**

Il répond à la question qui compte : le second vérificateur voit-il ce que le premier laisse passer ? Deux modèles qui se trompent sur les mêmes phrases ne se contrôlent pas l'un l'autre.

Avant un essai réel : ton accord, un budget, et un lot de phrases neuf, écrit par quelqu'un d'autre. Les deux lots actuels sont connus.
