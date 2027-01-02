# Le correctif est-il isolé ?

| | Commit | Écart avec la production |
|---|---|---|
| A. En ligne | `acbadc60e4e2dd941c19666393db1eda79ca5b55` (`dpl_8e5uK3yxiBc89hwTdV7cXV9wWqWb`) | – |
| B. Expérimentale 04D | `7af1c76`, branche `claude/sharp-allen-fy23ef` | 232 fichiers, 186 086 lignes ajoutées |
| C. Correctif | branche `claude/coran-04e-correctif-87`, **partie de A** | 9 fichiers du site, 2 outils de publication ; le reste : outils, essais, bilan |

Site public relu le 02/01/2027 : 957 fichiers comparés au commit A, tous identiques. Les programmes du serveur ne sont pas visibles de l'extérieur : non comparables ainsi.

## Ce qui change dans le site
| Fichier | Pourquoi | Vient de 04D ? |
|---|---|---|
| `coran-citations.js` (nouveau) | la liste des 87, sans aucun texte | oui, une empreinte fausse retirée |
| `coran-garde.js` | les reconnaître ; les retirer d'une réponse ; les remplacer avant l'IA | oui, corrigé |
| `api/_ia.js` | dernier passage avant l'IA : question, ancienne réponse, prêche, texte collé | **nouveau** |
| `api/_traduire.js` | « Traduire ce passage » ne les envoie plus et ne les rend plus comme un verset | oui |
| `api/_imam.js` | un prêche qui en porte une ne peut pas être validé | oui |
| `livres-signes.js` (nouveau), `livres.js`, `livres.css` | soulignement, avis, lien vers le verset | **nouveau** |
| `imam.js` | un nom de fichier de plus dans la copie hors connexion | oui |
| `outils/deployer.py`, `outils/coran-protection/controle.py` | publier et contrôler ces fichiers | oui, complété |

## Ce qui ne change pas (comparaison git, 0 ligne)
Modèle de l'IA, plan de recherche, nombre d'appels, consignes, quotas (`api/chat.js`, `api/_preuves.js`, `api/imam.js`, `api/savants.js`), recherche (`api/_livres.js`), comptes (`account.js`), migrations (`supabase/`), Coran 3D (`scene/`, `coran.js`, `coran-page.js`), accueil (`index.html`), tous les livres, versets, polices, textes et langues (`assets/`, `contenus/`, `langues/`).
Liens de dépendance, compétences, Conseil scientifique : absents de la branche.

## Laissé dehors
Le contrôle automatique après un import de livres (04D) : il sert aux prochains imports, pas aux 87. `outils/coran-04e/registre.mjs` les recontrôle.
