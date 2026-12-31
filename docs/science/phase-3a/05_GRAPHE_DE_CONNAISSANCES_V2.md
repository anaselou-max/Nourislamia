# 05 — Graphe de connaissances V2

`node outils/graphe/v2.mjs`. **Relié à rien.** 1 019 nœuds, 868 relations, aucune refusée.

Chaque relation a : identifiant stable, source, passage, provenance, statut, version. Aucune n'est validée par une personne.

## Ce qu'une relation ne permet jamais de conclure
Citer ≠ adopter. Rapporter ≠ authentifier. Mentionner un accord ≠ l'établir. Deux récits proches ≠ le même. L'avis d'un auteur ≠ l'avis de l'école.

## Mesure sur 28 cas écrits avant le programme
| | |
|---|---|
| Fausses attributions arrêtées | **14 sur 15** |
| Phrases justes refusées | 0 sur 13 |

Non vue : « Ibn Rushd retient que trois divorces comptent pour un ». Aucun avis de ce passage n'est dans le graphe : il se tait au lieu de deviner.

## Faiblesses
- 42 relations seulement viennent d'une lecture ; les autres sont des liens techniques (éditions, définitions, mots repérés).
- Cas et relations écrits par la même IA : ils portent sur les mêmes passages.
- Transmetteurs, commentaires et validations : prévus, **vides**. Les chaînes ne sont pas saisies, pour n'en fabriquer aucune.
