# 06 — Contrôle des fausses preuves

**Résultat mitigé : moins de hors-sujet, mais de bons passages perdus, et il ne sait pas se taire.** Un score de ressemblance n'est jamais une preuve religieuse.

## Cinq niveaux (`api/_pertinence.js`)
1. **Retrouvé** : une recherche l'a rendu.
2. **Proche du sujet** : il ressemble à la question.
3. **Pertinent** : il nomme le sujet et répond à une recherche précise.
4. **Soutien possible** d'une affirmation donnée, à relire.
5. **Permet une conclusion** : seule une personne qualifiée le dit. Le programme ne l'attribue jamais.

Neuf points sont relus par programme : provenance, sujet, recherche précise, condition, exception, avis opposé, divergence, formulation citée, suite à lire.

## Mesuré, avec les réglages figés d'avance
| | Fusion (F) | Fusion contrôlée (G) |
|---|---|---|
| Passages hors sujet | 25 % | **12 %** |
| Questions avec un passage attendu dans les dix premiers | **89 sur 90** | 80 sur 90 |
| Questions sans réponse : silence | 0 sur 10 | 1 sur 10 |

Le contrôle perd neuf questions et n'en gagne aucune (test des signes : p = 0,004).

**Pourquoi il perd.** Dans presque tous les cas, le passage est juste mais ne nomme pas le sujet. Le plan cherche « répondre à l'éternueur » ; le hadith dit seulement « quand l'un de vous éternue ». Le contrôle lit des mots, pas le sens.

**Pourquoi il ne se tait pas.** Pour le tawaf avec un casque de réalité virtuelle, les livres parlent bien du tawaf. Le passage nomme le sujet, mais ne répond pas. C'est exactement la fausse preuve à craindre.

## Ce qui reconnaît une question sans réponse
| Méthode | Silences justes, sur 10 | Silences à tort, sur 90 |
|---|---|---|
| Moteur actuel | 6 | 55 |
| Mots sans plan | 6 | 49 |
| BGE-M3, seuil 0,48 choisi en 3B | 4 | 3 |
| Contrôle G | 1 | 3 |
| **Plan : « sujet récent »** | **10** | **0** |

- Les deux premières ne reconnaissent rien : elles se taisent presque partout.
- Aucun seuil de ressemblance ne convient : à 0,52, 8 silences justes mais 19 à tort. Ces seuils ont été essayés après coup.
- **Le plan réussit, mais sur un cas facile** : les dix questions sans réponse portent toutes sur un sujet moderne. Une question ancienne, absente de nos livres, ne serait pas reconnue ainsi. **Ce cas n'a pas été mesuré.**

## La phrase dite au lecteur
« Aucun passage des livres consultés ne répond à cette question. Cela ne veut pas dire qu'il n'en existe pas ailleurs. » L'app ne dit jamais que la religion n'en parle pas.
