# Préparer CORAN 04

## De 1 759 à 2 422
Même bibliothèque, mêmes 183 709 passages entre ﴿ ﴾ ou { }. Seul le choix du verset voisin change : l'ancien calcul en prenait un au hasard quand plusieurs étaient à égalité.

| | Nombre |
|---|---|
| Couverture nouvelle (livres, fichiers) | 0 |
| Toujours vus par l'ancien calcul | 1 373 |
| Vus une fois sur plusieurs | 1 049 |
| Ce que l'ancien calcul devait donc donner | environ 1 721, à 25 près ; relances : 1 716, 1 731, 1 801 |
| Répétitions du même texte, gardées car à des places différentes | 310 |
| Rapprochements très fragiles (un tiers des mots au moins diffère) | 938 |
| Écarts d'un mot au plus, à lire en premier | 998 |

Les 663 de plus viennent donc de la stabilité du calcul, pas de nouvelles fautes. Le chiffre 1 759 était un tirage parmi d'autres ; 1 801 est un peu au-dessus de ce que ce modèle explique, sans raison trouvée. **Combien sont de vrais écarts : inconnu** tant qu'une personne ne les a pas lus.

## Registre
`registre-passages.csv` : les mêmes 2 422 lignes, avec un identifiant permanent (`CP-…`), tiré du livre et du passage. Ajouter ou retirer un livre ne le change pas.

## Les fautes déjà trouvées chez les fournisseurs
| Identifiant | Livre | Verset voisin |
|---|---|---|
| `CP-959009e03f72` | Riyad as-Salihin | 23:51 |
| `CP-388a057c70c7`, `CP-013cf6bdf6d4` | at-Tabari | 7:204 |
| `CP-89d6f9c3d20d` | at-Tabari | 34:27 |

**Mesure préparée, non appliquée** : le texte du livre reste tel quel. Sous le passage, une ligne et un bouton :
> « Ce passage du livre diffère du mushaf (Hafs). Cela peut venir de la saisie, de l'imprimé ou d'une autre lecture. » — **Lire le verset dans le Coran**

Jamais le mot « faute ». Il faut ton accord, et la phrase dans les 20 langues. En attendant, ces passages ne partent pas vers l'IA.

## Méthode pour un spécialiste du Coran et des lectures
1. Il reçoit, hors du dépôt public : identifiant, livre, image de la page imprimée si elle existe, passage, verset Hafs.
2. Ordre : les 4 passages ci-dessus, 52:37, puis les 998 écarts d'un mot au plus, puis le reste.
3. Il choisit une seule réponse : identique · citation partielle · graphie · voyelles · **lecture reconnue (laquelle, source)** · commentaire mêlé · saisie · imprimé · faux rapprochement · je ne sais pas.
4. Une seconde personne relit sans voir la première réponse. En cas de désaccord : « à trancher », rien n'est changé.
5. Chaque décision porte un nom, une date et une source, gardés hors du dépôt. « Lecture reconnue » interdit toute correction.
