# Format de réponse structurée, v1

Une étiquette à la fin de chaque ligne, retirée avant l'affichage : `⟦numéro nature liens @auteur ?⟧`

`Le voyageur raccourcit. ⟦1 r 2c⟧` : ligne 1, règle, dépend de la ligne 2 qui est sa condition.

| Demandé | Où |
|---|---|
| identifiant, texte | numéro, la ligne elle-même |
| nature | t titre, r règle, a avis, e limite, p preuve, c conclusion, s résumé, q question, k cadre, x explication, l limite avouée, g digression |
| conditions, exceptions, avis contraires, dépendances | lettre du lien : c, e, r restriction, n négation, o avis opposé, k cadre, p preuve, d renvoi |
| sources | repères déjà posés dans le texte : `[[2:255]]`, `[[h:…]]`, `[[p:…]]` |
| auteur, clarification | `@auteur`, `?` |

Le Coran n'est jamais écrit dans l'étiquette ni recopié. Une étiquette illisible n'est jamais montrée.
Rien n'est cru sur parole : bloc inexistant, lien vers soi, numéro répété, cercle, conclusion sans appui, avis opposés fondus, source non remise, mauvais auteur, réserve absente, source insuffisante, verset écrit hors repère. Plus d'une ligne sur cinq sans étiquette, ou un numéro répété : toute la structure est refusée, les règles gratuites décident.
Non détecté : un lien simplement oublié ; une conclusion trop générale si tous ses liens existent.

Programme et consigne : `outils/coran-04c/structure.mjs`. Tests : `tests/coran04c.test.mjs`.
