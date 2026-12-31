# 04. Architecture de recherche

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

Cinq portes, sans IA : **mots exacts** du mushaf, **mots** du verset (racines comprises), **tafsirs** (al-Muyassar et as-Sa‘di), **traduction** dans la langue de la question, **notions**. Un verset sort avec les portes qui l'ont trouvé.

| Méthode (note nDCG, 1 = parfait) | Travail | Validation | Final |
|---|---|---|---|
| Question seule, toutes portes | 0,45 | 0,35 | 0,37 |
| Mots arabes : exact | 0,81 | 0,70 | 0,66 |
| Mots arabes : mots du mushaf | 0,78 | 0,64 | 0,65 |
| Mots arabes : tafsirs | 0,77 | 0,73 | 0,71 |
| **Mots arabes : mots et tafsirs** | **0,87** | **0,80** | **0,79** |
| Question et mots arabes, tout | 0,86 | 0,73 | 0,80 |

## Ce que cela apprend
- **Les mots arabes comptent plus que la méthode.** Traduire la question en termes du Coran est l'étape décisive.
- Joindre les tafsirs au texte aide sur les trois lots.
- **Recherche par le sens, sur place** (e5-small, 118 Mo) : aucun gain clair, plus de bruit. Écartée, comme en 3C.
- Les racines rapprochent parfois des mots sans lien. Une demande d'un seul mot exige donc ce mot.

## Tri
Une note minimale, plus haute si aucun mot exact n'est trouvé ; au moins la moitié de la meilleure note ; cinq versets au plus. **Une place vide reste vide.**

Après l'essai des vrais plans, une règle a été ajoutée : si le commentaire d'un verset contient tous les mots d'une demande, il est gardé comme « applicabilité incertaine ». De 10 à 18 versets retrouvés sur 115.

## Défaut ancien trouvé
Le dictionnaire de notions (`_concepts.js`) lit « القرآن » comme « القران », une forme du hajj. 4F.1 l'évite pour lui-même. Le dictionnaire n'a pas été changé : à corriger à part.

Détail : `resultats/methodes.csv`.
