# 10 — Évaluation du vérificateur sur des phrases neuves

**« Indépendante » est trop fort** : les phrases sont neuves, mais écrites par la même IA que le contrôle. Une vraie évaluation indépendante demande un autre auteur.

## Méthode
- 143 phrases, justes ou fautives, avec de vrais passages de nos livres, dans plusieurs langues.
- Chaque jeu final est écrit et figé par son empreinte **avant** d'être joué. Un test vérifie l'empreinte.
- Pour une phrase fautive, l'avis du second lecteur est rendu volontairement trop favorable : on mesure ce que le programme arrête seul.
- « Arrêtée » veut dire bloquée ou signalée au lecteur.

## Résultats
| Jeu | Phrases | Justes conservées | Fautives arrêtées |
|---|---|---|---|
| réglage | 28 | 14 / 14 | 14 / 14 |
| final 1, premier passage | 66 | 26 / 32 | 27 / 34 |
| **final 2, premier passage** | 49 | 22 / 24 | 20 / 25 |
| final 1, après corrections | 66 | 28 / 32 | 32 / 34 |
| final 2, après corrections | 49 | 22 / 24 | 23 / 25 |

Le premier passage du jeu 1 a montré des défauts, que j'ai corrigés ; il ne prouve donc plus rien. **Le chiffre à retenir est le premier passage du jeu 2.** Les deux dernières lignes sont des contrôles de non-régression.

## Par catégorie, jeu 2, premier passage
| Catégorie | Bien traitées |
|---|---|
| conditions | 1 / 3 |
| exceptions | 2 / 2 |
| limites temporelles | 2 / 3 |
| titres | 5 / 5 |
| citations arabes | 4 / 4 |
| résumés | 4 / 4 |
| tableaux | 2 / 2 |
| attributions | 6 / 6 |
| références | 3 / 3 |
| prudence | 3 / 3 |
| comparaisons | 2 / 2 |
| degré | 1 / 2 |
| parole du Prophète ﷺ | 3 / 3 |
| multilingue | 4 / 5 |
| sens (hors de portée du programme) | 0 / 2 |

## Ce qui passe encore
- **Fautive gardée** (sens (hors de portée du programme)) : « Pour Ibn Qudama, le bien vendu sur description est à la charge de l'acheteur jusqu'à la remise . »
- **Fautive gardée** (sens (hors de portée du programme)) : « As-Sarakhsi écrit que le loueur perd son loyer quand la bête périt après le dépassement . »
- **Fautive gardée** (sens (hors de portée du programme)) : « Pour Ibn Qudama, toucher avec l'avant-bras annule les ablutions . »
- **Fautive gardée** (sens (hors de portée du programme)) : « Pour Ibn Qudama, penser jusqu'à l'émission oblige à une compensation . »
- Juste bloquée à tort (citations arabes) : « Ibn Hajar nomme « السابق واللاحق » le cas de deux élèves d'un même maître dont l'un meurt bien avant l'autre . »
- Juste bloquée à tort (attributions) : « Ne confondez pas l'avis d'Ibn Qudama avec celui de toute son école. »
- Juste bloquée à tort (attributions) : « Abu Hurayra a dit : hâtez vos funérailles . »
- Juste bloquée à tort (multilingue) : « Hanefi bir hoca bu metni okumana yardım edebilir. »
- Juste signalée à tort (conditions) : « Selon Ibn Qudama, ce khul' est valable, mais la compensation ne lui est pas remise en main . »
- Juste signalée à tort (conditions) : « Selon Ibn Qudama, tout ce qui dépasse le seuil des grains compte en proportion . »

**Point faible : les conditions** (1 sur 3 au premier passage). Le programme signale trop, plutôt que pas assez.

Les fautives gardées disent **le contraire de leur source** en gardant ses mots. Le programme ne peut pas les voir ; seuls le second lecteur, puis une personne, le peuvent.

Refaire : `node outils/qualite/banc-controle.mjs final2`.
