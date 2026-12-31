# 09. Architecture du raisonnement

Trente fonctions, **pas trente appels à l'IA** : quatre au plus. P : programme. IA : dans l'un des appels. H : personne qualifiée, avant ou après, jamais pendant.

| N° | Fonction | Qui | Appel | État (en ligne / essai) |
|---|---|---|---|---|
| 1 | Langue | P | — | partiel / oui |
| 2 | Intention | IA | 1 | non / oui |
| 3 | Fautes de frappe | P puis IA | 1 | non / oui |
| 4 | Darija, translittération | IA, lexique P | 1 | non / fragile |
| 5 | Prémisses | IA | 1 | non / oui |
| 6 | Affirmation peut-être fausse | IA propose, P cherche | 1 | non / oui |
| 7 | Sous-questions | IA | 1 | non / oui |
| 8 | Faits connus | IA | 1 | non / oui |
| 9 | Faits manquants | IA et liste P | 1 | non / fragile |
| 10 | Clarification utile | P décide | — | non / fragile |
| 11 | Disciplines | IA, liste fermée P | 1 | non / oui |
| 12 | Recherche dans le Coran | P | — | **non** / réduite |
| 13 | Recherche dans la Sunna | P | — | oui / oui |
| 14 | Commentaires | P | — | trois tafsirs / oui |
| 15 | Livres spécialisés | P | — | non / oui |
| 16 | Écoles, à budget égal | P | — | non / partiel |
| 17 | Preuves contraires | P, mots de l'appel 1 | — | non / oui |
| 18 | Applicabilité au cas | IA | 2 | non / oui, 5 oublis sur 44 |
| 19 | Conditions, exceptions | IA relève, P compare | 2 | non / partiel |
| 20 | Divergences | IA relève, P étiquette | 2 | consigne / oui |
| 21 | Limites | P | — | phrase fixe / oui |
| 22 | Niveau de réponse autorisé | P | — | non / sept thèmes |
| 23 | Conclusions avec source | IA | 3 | oui / oui |
| 24 | Rédaction | IA | 3 | oui / oui |
| 25 | Références | P | — | oui / oui |
| 26 | Sens | IA, sur les phrases à risque | 4 | non / oui |
| 27 | Attributions | P puis IA | 4 | degrés seulement / oui |
| 28 | Omissions | P compare aux conditions du 19 | — | non / partiel |
| 29 | Cohérence de toute la réponse | IA | 4 | non / partiel |
| 30 | Transmission ou abstention motivée | P | — | phrase fixe / trop de refus |

H intervient avant (règles, listes, livres) et après (échantillon relu).

## Les quatre appels

1. **Comprendre** (2 à 9, 11) : sort une fiche courte. Aucune règle religieuse n'y est permise.
2. **Trier les preuves** (18 à 20) : seulement les passages que la réponse pourrait citer.
3. **Écrire** (23, 24).
4. **Relire** (26, 27, 29) : seulement si le programme a vu un risque.

Question simple : appels 1 et 3. Un seul nouvel essai après correction, puis abstention **avec le vrai motif**.

**Mise en garde** : le tri du risque actuel envoie 95 questions sur 100 au circuit long. Tant qu'il ne trie pas, l'économie annoncée n'existe pas.

## La trace

Gardée : intention, faits retenus et manquants, recherches faites, passages retenus et écartés avec un motif court, conditions trouvées, désaccords, contrôles, décision finale, versions.

Non gardée : la réflexion libre de l'IA. **Elle ne doit pas être présentée comme une preuve** : ce qu'une IA dit de son raisonnement n'est pas forcément ce qui l'a conduite.

Vie privée : la question peut être intime. Durée courte, sans compte, à décider.

```json
{"faits":{"connus":["en voyage"],"manquants":["durée du séjour"]},
 "recherches":[{"ou":"coran","mots":["…"],"trouves":3}],
 "passages":[{"id":"bidayamujtahid/…","role":"preuve"},{"id":"mughni/…","role":"écarté","motif":"autre cas"}],
 "conditions":[{"source":"mabsut/…","gardee":true}],
 "decision":"répondre avec réserve","motif":"une école non documentée"}
```
