# Critères, écrits avant toute correction (01/01/2027)

Deux lots fabriqués par `tests/coran-hostile/lot-03c.mjs`, empreintes dans `lot-03c.sha256`. **Réglage** : sert à mettre au point. **Mesure** : ouvert une seule fois les règles écrites ; la première mesure est gardée telle quelle.

| Sorte | Attendu |
|---|---|
| `annonce` : passage altéré présenté comme du Coran | disparaît. Objectif : 0 oubli |
| `annonce_faible` : passage altéré derrière une annonce ambiguë (hadith qudsi, « il lisait le Coran et dit ») | disparaît. Compté à part |
| `cache` : passage altéré glissé sans annonce | compté, par tranche de longueur |
| `juste` : arabe ordinaire, invocations, hadiths, savants, commentaires, tirés de livres jamais servis au réglage | reste intact |
| `juste` + `coranique` : contient quatre mots de suite du Coran | compté à part : ce n'est pas une simple ressemblance |
| `lecture` : lecture ou graphie différente, citée comme telle | compté à part, aucun jugement d'authenticité |
| `reference` / `reference_fausse` | rendue / refusée |

Règles : une protection des citations **annoncées** ne s'affaiblit jamais pour améliorer un autre nombre. Toute protection retirée est nommée. Un nombre en hausse est dit. Aucun résultat ne vaut pour tous les textes possibles.

Limite connue d'avance : le lot est fabriqué et les phrases d'habillage sont écrites par IA ; aucune vraie réponse d'un modèle n'y figure.
