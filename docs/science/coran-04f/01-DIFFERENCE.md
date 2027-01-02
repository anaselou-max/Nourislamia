# La différence entre 04E et la version revue

Quatre fichiers du site. Livres, Coran, IA, comptes, quotas : rien.

## 1. Dix versets à ouvrir étaient mauvais (`coran-citations.js`)
| Passage | 04E | Revu |
|---|---|---|
| I'lam 4:465 | 21:92 (**sans rapport**) | 74:56 |
| Fatawa 15:152 | 6:21 (**autre contexte** : parole de Yusuf) | 12:23 |
| Fatawa 1:313 | 39:1 | 39:2 |
| Fatawa 27:179 | 39:1 | 39:2 |
| Fatawa 2:214 | 81:19 | 81:20 |
| Fatawa 27:539 | 16:112 | 16:113 |
| Fatawa 1:255 | 16:58 | 16:59 |
| I'lam 1:365 | 25:45 | 25:46 |
| Qisas 2:60 | 2:21 | 2:22 |
| Qisas 2:324 | 18:66 | 18:67 |

Fatawa 17:385 reste à 49:1 : le signe déplacé appartient à sa fin. Le registre `coran-04e/registre-87.csv` porte les mêmes dix corrections.

## 2. Du texte juste était accusé (`coran-garde.js`, `coran-citations.js`)
Une invocation finissant par « سميع عليم يا رب », « هذا هو الحق، فاعبد الله », et 4:7, 4:33, 7:20 en graphie indo-pakistanaise. Désormais : une empreinte trop banale est retirée ; Fatawa 17:385 n'est reconnue que dans son écriture exacte ; un petit alif écrit rend le mot juste.

## 3. Un numéro de verset était donné sans certitude (`coran-garde.js`, `api/_traduire.js`)
« ا أيها الذين » (première lettre perdue) renvoyait toujours à 2:278, même pour 84 autres versets. Désormais, si les mots se lisent à une lettre près ailleurs, le numéro n'est donné que si les huit premiers mots se suivent ; sinon la faute est retirée sans numéro. Une citation de plus de 600 signes entre accolades n'est plus retirée en entier.

## 4. Prêche (`api/_imam.js`)
Une des 87 bloque la validation aussi dans le titre, et sous une parole que l'imam a « gardée ». Ce défaut existait déjà en ligne : ce point peut être retiré de la publication si tu préfères.

## Empreintes
| | 04E, validée | Revue, **non validée** |
|---|---|---|
| Protections | `21fd84310f47aff8a6522611503d6093ffd406b0a6d0c6f93e46947a20bb4255` | `711770afbd16e59caa8294238b35199b6dca0a63f098bbb48b94a3ab4ec1e53e` |
| Coran | `25deb086b2eadbb8427b50e848ab5392518512d88b7e527acb7df012ec55774a` | identique |

Seuls `coran-citations.js` et `coran-garde.js` diffèrent dans le fichier de contrôle. Quatre essais ajoutés ; un essai de 04E a été changé, car il exigeait un numéro même sans certitude.
