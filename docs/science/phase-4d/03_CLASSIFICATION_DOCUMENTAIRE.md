# 03 — Classification documentaire
**Jugement d'une IA seule. Aucune relecture humaine.**

La recherche reste large. Une seconde étape juge ensuite chaque passage (`api/_selection.js`). Elle ne fait que retirer ou étiqueter : **jamais remplir**, aucun nombre minimal.

Dans un premier essai, les places libérées étaient reprises par d'autres passages, presque tous hors sujet. Le retrait se fait donc à la toute fin.

| Fonction donnée au passage | Quand |
|---|---|
| Preuve | une recherche précise du plan est nettement présente, au même endroit du texte |
| Limite ou avis opposé | il répond à une condition, une exception ou un avis contraire du plan |
| Définition | il vient de la recherche d'un terme |
| Suite d'un passage | il est inséparable d'un passage gardé |
| Appoint | lien faible : donné à l'IA à part, avec cet avertissement |

## Ce que valent ces étiquettes
| Fonction | Jeu connu : donnés, dont mauvais | Cas de validation : donnés, dont mauvais |
|---|---|---|
| Preuve | 166, 22 % | 185, 16 % |
| Limite ou avis opposé | 17, 53 % | 33, 39 % |
| Définition | 4, 50 % | 3, 33 % |
| Suite d'un passage | 86, 53 % | 70, 39 % |
| Appoint | 64, 72 % | 49, 59 % |
| Commentaire d'un verset | 48, 0 % | 11, 18 % |

L'étiquette « appoint » est juste : c'est bien là que se trouvent les passages les moins sûrs. Dans « suite », un passage sur deux environ reste inutile.

## Commentaires du Coran
Les versets hors sujet viennent de la ressemblance, jamais du plan. Restait la répétition : as-Sa'di et Ibn Kathir disant la même chose. Le second n'est retiré que si la question ne demande ni d'expliquer ni de comparer, et s'il ne répond pas lui-même à une recherche du plan. Le seul commentaire disponible n'est jamais retiré.
