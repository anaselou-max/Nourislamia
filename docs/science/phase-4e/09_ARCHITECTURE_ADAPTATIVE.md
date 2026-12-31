# 09 — Architecture adaptative

`api/_risque.js` : préparé, gratuit, **relié à rien**. Le relier demande un accord.

| Niveau | Quand | Contrôle |
|---|---|---|
| 1 | référence directe, sans autre signe | texte et référence, par programme |
| 2 | explication documentée | + lecture par programme |
| 3 | avis contraires, plusieurs conditions, sujet récent, faits manquants, prémisse à vérifier | + lecture par l'IA, contrôle des extraits, passages incertains à part |
| 4 | sujet sensible, santé, situation personnelle incomplète | + aucun verdict sur la personne, renvoi vers une personne qualifiée |

Signes utilisés : le sujet, ce que le plan a compris de la situation, et les passages trouvés. Un signe monte le niveau, jamais ne le baisse. Chaque niveau donne ses raisons.

## Mesure : la règle ne choisit pas assez

| 100 vrais plans de la 3C | Questions |
|---|---:|
| Niveau 1 | 0 |
| Niveau 2 | 5 |
| Niveau 3 | 57 |
| Niveau 4 | 38 |

- 95 questions sur 100 iraient à l'IA. Le plan annonce presque toujours des avis contraires (82) et plusieurs conditions (77) : ces signes ne séparent rien.
- Sur l'essai, avec des plans courts écrits à la main : 15 questions sur 27 auditées, et 16 trompeurs invisibles sur 27 couverts. **Onze resteraient sans contrôle.**
- La règle est donc trop large sur de vrais plans, et trop étroite sur des questions simples. Elle ne doit pas servir à économiser. Nous ne l'avons pas ajustée sur ces questions : elles sont connues.

## Où vont les passages

`repartir()` range sans rien supprimer : preuves, éclairage, à examiner, autre cas. Les deux dernières parties portent l'avertissement « leur rapport avec ce cas n'est pas établi ». L'IA n'est jamais seule : citation, fiche oubliée et hésitation sont contrôlées par programme.
