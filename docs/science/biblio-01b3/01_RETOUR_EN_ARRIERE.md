# Retour en arrière

| Repère | Valeur |
|---|---|
| Dernier commit avant | `117494489b6b146522afb604babf9ec91a0c5755` |
| Dernière publication avant | `dpl_FaAixMeaa1PJKzC5FR6cxyuijoHR`, toujours prête chez Vercel |
| Correctif / fusion | `10f535a` / `7677a7d` |
| Registre documentaire | `attributions-donnees.js` du commit `10f535a` ; détail dans `../biblio-01b2/donnees/registre.csv.gz` |
| Base, clés, quotas | rien n'a changé, rien à défaire |

## 1. D'abord : le repli prudent
Il cache des jugements au lieu de remettre les faux noms. Essayé hors ligne, jamais publié.

`python3 outils/biblio01b3/repli.py <copie du projet> 1` : les probables disparaissent, 23 357 degrés restent.
`… 2` : aucun degré des quatre Sunan ; l'app dit « Degré d'authenticité non établi ».

Puis essais, accord, fusion, `python3 outils/deployer.py production`.

## 2. En dernier recours : l'ancienne version
Seulement si l'app ne marche plus : dans Vercel, projet `nimax`, revenir à la publication `dpl_FaAix…`. **Cela remet les 20 339 faux noms en ligne** : appliquer ensuite le repli au plus vite. L'ancienne publication est prête ; le retour lui-même n'a pas été essayé, car il aurait touché le site.
