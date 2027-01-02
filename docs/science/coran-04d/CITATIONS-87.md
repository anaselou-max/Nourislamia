# Les 87 citations

- `registre-87.csv` : numéro stable, lieu, verset officiel. 87 numéros, 81 passages.
- `coran-citations.js` : la protection, à un seul endroit. Aucun texte fautif, seulement 194 empreintes de trois ou quatre mots qui, dans toute la bibliothèque, ne se lisent que là.
- Avant : présentées comme un verset, les 87 étaient déjà retirées ; 9 à 28 passaient encore, selon la forme (sans voyelles, guillemets simples, au milieu d’un texte arabe). **Maintenant : aucune, sous aucune des formes essayées.**
- Dans les livres, elles restent telles quelles. Le signe discret n'existe que dans la version privée.
- Une forme très différente (un seul mot cité, ou la faute recopiée autrement) peut encore échapper aux empreintes ; les anciennes protections restent derrière.

**Réimportation** : `node outils/coran-04d/reimport.mjs`, lancé à la fin de chaque import et dans les essais (16 secondes). Il s'arrête si une copie fautive bouge, disparaît, se propage, ou si une citation s'écarte du mushaf pour la première fois (25 713 écarts connus, surtout de simples graphies). Il ne corrige rien.
