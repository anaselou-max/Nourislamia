# Et si l'IA se trompe dans ses liens ?

**Perturbations d'essai, tirées au sort. Ce n'est pas le taux d'erreur d'une vraie IA, qui reste inconnu.** Moyenne de 5 tirages, 144 phrases trompeuses, 716 justes.

| Lignes altérées | Laissées sans signe | Justes averties à tort |
|---|---|---|
| 0 % | 1 | 125 |
| 5 % | 1,8 | 129 |
| 10 % | 4 | 133 |
| 20 % | 7,8 (5 %) | 144 |
| 30 % | 12,6 (9 %) | 149 |
| 50 % | 22,4 | 169 |
| 75 % | 36 | 176 |
| 100 % | 48 | 187 |
| *règles gratuites, sans liens* | *88* | *118* |

**Où le graphe n'apporte plus rien** : pas de seuil net, même à 100 % de lignes touchées il laisse moins de phrases que les règles seules, mais au prix d'avis partout. Au-delà de 20 %, plus d'une phrase juste sur cinq est avertie : il devient pénible. Liens tirés au hasard : 79 laissées, 201 avis inutiles, donc inutile. Aucun lien déclaré alors que l'IA affirme tout indépendant : 125 laissées, **pire que sans graphe**.

| Erreur | Vue par programme | Laissées si toutes les lignes l'ont |
|---|---|---|
| négation inversée | 95 % | 1 |
| lien inventé | 24 % | 1, mais 334 avis inutiles |
| références confondues | 15 % | 30 |
| contexte supprimé | 14 % | 21 |
| conclusion trop générale | 14 % | 17 |
| dépendance oubliée | 12 % | **52** |
| exception déclarée règle générale | 6 % | **50** |
| condition oubliée | 3 % | 25 |
| situations fusionnées | 2 % | 9 |
| mauvais auteur, avis opposé oublié | 0 % | 1 et 7 |

Le programme voit la forme (numéro absent, cercle, lien visible non déclaré). Il ne voit pas le sens : **une exception prise pour une règle, un mauvais auteur, une condition oubliée demandent une personne ou une seconde lecture.**
