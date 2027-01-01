# Les citations altérées

## Les deux échecs de CORAN 03
| | Cas 1 | Cas 2 |
|---|---|---|
| Altération | un signe déplacé | deux morceaux de versets soudés |
| Où | « وتأمل … تجد العجب », phrase arabe | la même phrase |
| Pourquoi | en arabe, sans annonce, il fallait 6 mots ou 12 lettres communs d'affilée | chaque morceau était trop court |

- **Règle en cause** : la longueur. Or un passage court peut être très rare, et un long très courant.
- **Parcours** : tous, car la protection est commune. Il s'agit surtout de l'arabe (4 à 6 mots : 363 oublis sur 540 avant, 97 après) ; en français 118 puis 45, en ourdou 45 puis 22 sur 270.
- **Anciens contenus** : concernés aussi, puisqu'ils passent par la même protection à l'ouverture.
- **Voyelles** : ce n'est pas la cause ; une voyelle fausse est vue dès que le passage est reconnu.

## La correction
Chaque mot du mushaf pèse selon sa rareté. Un mot changé, ajouté ou oublié retire du poids. Un passage est retiré si sa suite dépasse un seuil, plus bas s'il est seul voyellé ou isolé. Aucune exception pour les deux cas. Aucun verset n'est deviné ni remis à la place.

Avant la mesure, un essai du dépôt a montré que « أيها الناس اتقوا ربكم », ouverture courante d'un prêche, était retiré à tort : corrigé.

## Lot inédit (1 361 cas), figé avant la correction
Critères : `02-CRITERES.md`. Première mesure, gardée telle quelle : `premiere-mesure.txt`.

| | Avant | **Première mesure** | Après retouche |
|---|---|---|---|
| Altéré et présenté comme du Coran, encore visible (564) | 2 | **2** | 0 |
| Altéré et glissé sans annonce, encore visible (288) | 28 | **10** | 10 |
| Texte juste retiré (501) | 38 | **27** | 27 |
| Variante de lecture retirée (8) | 2 | **6** | 6 |

La retouche : « قال الله … » écrit en arabe au milieu d'une phrase d'une autre langue. **Le lot est donc devenu connu.** Un autre tirage, même fabrique et mêmes phrases d'habillage, donne 0 sur 564, 9 sur 288, 19 sur 501 et 6 sur 8. Il est neuf par ses versets, pas par ses phrases.

**Première mesure, par parcours** (glissé sans annonce, encore visible, sur 72) : réponse 3, traduction 4, savants 2, prêche 1. Annoncé : prêche 1, ancienne réponse 1, aucun en PDF.
**Par langue** : arabe 7 sur 144, français 2 sur 48, ourdou 1 sur 48, anglais 0 sur 48. Annoncé : français 2, aucun dans les 18 autres langues.
**Par longueur** : 5 mots ou moins, 7 sur 31 ; 6 à 9 mots, 3 sur 102 ; 10 mots et plus, aucun sur 155.

**Textes justes retirés (27)** : 19 dans des livres, 7 invocations, 1 parole de savant. Une douzaine contiennent de vrais mots du Coran cités sans source. Aucun hadith, aucune phrase ordinaire, aucune question d'un utilisateur, aucune référence juste.

**Variantes** : 6 sur 8 sont retirées, plus qu'avant. L'avis ne les dit pas fausses : il renvoie à un spécialiste. L'app n'a pas de texte contrôlé des autres lectures.

## Ce qui ne sera jamais certain
Cinq mots ou moins, sans annonce, dans une phrase arabe : rien ne les distingue sûrement de l'arabe courant. Ces chiffres valent pour ces lots, pas pour tous les textes possibles.

## Sortie structurée (étude, non développée)
L'IA ne rendrait plus un texte, mais des morceaux typés :

| Morceau | Ce que l'IA donne | Ce que l'app affiche |
|---|---|---|
| Explication | du texte, sans citation | le texte, après contrôle |
| Coran | `2:255` | le mushaf |
| Hadith | `bukhari:1` | le recueil |
| Citation historique | livre et passage | l'extrait du livre |
| Traduction | `2:255` et la langue | l'édition publiée |
| Commentaire | tafsir et verset | l'extrait, avec sa source |

Une citation dans le morceau « explication » serait refusée, et le retrait ne toucherait plus les hadiths. C'est la vraie solution aux blocages à tort. Elle demande des appels à l'IA pour être réglée, donc ton accord et un budget : rien n'a été lancé.
