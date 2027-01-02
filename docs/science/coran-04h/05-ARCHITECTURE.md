# Une seule chaîne, sans appel de plus

```
question → recherche (IA, 1) → textes contrôlés → rédaction (IA, 2) → repères remplacés → contrôle du Coran → relecture des liens → lecteur
passage  → citations mises à part → IA → contrôle de forme → versets reposés depuis le mushaf → sauvegarde → réouverture contrôlée
```
| Nature | Ce que c'est ici |
|---|---|
| **Code** | `coran-garde.js`, `coran-hybride.js`, `api/_coran.js`, `api/_sens.js`, `api/_traduire.js` |
| **Données** | corpus (31 fichiers, intouchables), liste des 101, `registre-unique.csv`, mots de liaison de 20 langues (`api/_mots.js`) |
| **Consignes** | le texte donné à l'IA, inchangé dans cette mission |
| **Modèle** | inchangé. Aucune compétence n'y a été transférée, et rien ici ne le permet |
| **Validation humaine** | aucune à ce jour |

**Éléments structurés** : `elements()` découpe une réponse finie en titre, règle, condition, exception, conclusion, divergence, avec ses repères. C'est un tri par listes de mots, pas une preuve de sens. Demander à l'IA d'écrire elle-même ces éléments reste à essayer pour de vrai.

**Interrupteur** : `NOUR_HYBRIDE=1`. Absent, les 785 cas du lot de réglage donnent exactement les mêmes résultats que la minimale 04G.

## « Traduire ce passage », étape par étape
| Étape | En ligne | Hybride |
|---|---|---|
| Choix et découpage | sans défaut trouvé | inchangé |
| Mise à part des citations | échoue au premier mot différent | exacte, altérée ou coupée : mise à part |
| Numéro | parfois imposé | seulement si certain. Sur 1 960 lots réels : 5 503 → 5 231 numéros, pour plus de citations mises à part (5 778 → 6 865) |
| Réponse de l'IA | numéro ajouté, versets échangés, sens ajouté : **acceptés** | refusés, un second essai, puis rien |
| Affichage | texte du livre entre signes du Coran | mushaf si certain ; sinon guillemets, sans numéro |
| Sauvegarde et réouverture | l'ancienne traduction revient | nouvelle clé, contrôle à chaque ouverture |
| Copie et partage | suit l'écran | suit l'écran |
| PDF | ne contient pas ces traductions | idem |
