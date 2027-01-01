# Montrer une citation ancienne sans tromper (mission 6)

Code : `outils/coran-citations/prototype/citations.mjs`. **Branché à rien** : l'app ne le charge pas.

Quatre choses restent séparées : **A** le texte de l'ouvrage, **B** la citation, **C** le verset Hafs lu dans le corpus protégé, **D** l'indication du registre.

| Statut | Citations | Signe visible ? |
|---|---|---|
| Conforme au mushaf | 101 | non |
| Orthographe de l'ouvrage | 160 | non |
| Partie de verset | 161 | non |
| Formulation à vérifier | 262 | oui, discret |
| Variante signalée par une source | 26 | oui, discret |
| Écart confirmé dans la source numérique | 74 | oui, discret |

- Le lecteur touche le petit « ؟ » : explication courte, puis le verset du mushaf, **à part**. Le texte de l'ouvrage n'est jamais réécrit.
- Si le fichier change d'un seul caractère, l'empreinte ne correspond plus et aucun statut n'est affiché.
- Une référence absente du registre ne reçoit rien : jamais une supposition.
- Essayé à 390 px, sur quatre exemples. Pas essayé dans l'app, ni en 20 langues, ni sur un vrai téléphone.
- Aperçu : `demo.mjs <fichier.html> <identifiants>`. Il reproduit des passages : ne pas le mettre dans le dépôt.
