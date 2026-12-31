# 05 — Les preuves

> Évaluation préliminaire réalisée par une IA. **Aucune validation humaine.**

## Contrôle par programme, sur les 20 réponses finales
| | Contrôlés | Faux |
|---|---|---|
| Hadiths : le numéro existe dans le recueil | 26 | **0** |
| Hadiths : texte arabe identique au recueil | 26 | **0** |
| Versets affichés par repère (l'app met elle-même le texte) | 18 | **0** |
| Renvois à un livre : le passage avait bien été reçu | 210 | **0** |
| Références perdues à l'affichage | – | **2** (Q02) |

Programme : `node outils/qualite/preuves-4a.mjs`.

Ce contrôle prouve que rien n'est inventé. Il ne prouve pas que le sens est bien rendu : cela a été lu phrase par phrase, voir plus bas.

## Références perdues
**Q02, al-Mabsut 30, passage n148.** L'app sait envoyer ce passage à l'IA, mais son affichage n'accepte pas un numéro qui commence par une lettre. La référence disparaît, la phrase reste **sans source visible**. Cela peut toucher **478 passages d'al-Mabsut sur 6 577**.

**Q01 et Q12** : la référence est collée dans la phrase (« malgré cette sensation Sunan Abi Dawud, n° 177 »). Rien n'est faux, mais la phrase devient bancale.

## Conditions juridiques supprimées ou absentes
| | Condition | État | Gravité |
|---|---|---|---|
| **Q03** | chez les hanafites, intention avant le milieu du jour (**al-Mabsut 3:62 : « والثاني إذا نوى قبل انتصاف النهار وهو الأصح »**) | passage non envoyé, et seule allusion retirée | **critique** |
| Q04 | demi-tour avant trois jours de route : résident aussitôt (al-Mabsut 1:238) ; avant la distance : prière entière (al-Umm 3:320) | non envoyés | élevée |
| Q15 | paiement du salam : dans la séance (Abu Hanifa), deux ou trois jours (Malik) | supprimée | élevée |
| Q15 | revente avant possession, quatre écoles | supprimée ; il reste un hadith sur la nourriture seulement | élevée |
| Q06, Q12 | l'abrogation se connaît d'abord par la déclaration du Prophète ﷺ | supprimée deux fois | moyenne |
| Q16 | les sœurs avec les filles | supprimée avec une phrase inexacte | moyenne |
| Q18 | réserve d'Ibn as-Salah sur les époques tardives | supprimée à la réécriture | faible |

Après presque chaque retrait, l'app écrit « ce qui précède est peut-être incomplet ». C'est honnête, mais le lecteur ne sait pas **ce qui** manque.

## Sens des sources
| | Écart | Jugement |
|---|---|---|
| Q03 | fidèle à Ibn Rushd, qui ne donne pas la limite ; faux si l'on s'en tient là | condition oubliée |
| Q07 | « Ibn as-Salah admet » au lieu de « permis chez les gens du hadith et d'autres » | nuance perdue |
| Q09 | une formule citée sans sa suite | nuance perdue, phrase finalement retirée |
| Q20 | zakat al-fitr : avis de Malik et ash-Shafi'i, sans celui d'Abu Hanifa écrit dans le même passage | présentation incomplète |
| autres | aucune déformation vue | |

Les écarts que le contrôle a **bien** attrapés : « un petit-enfant », trop large (Q16) ; le sens d'un hadith simplifié (Q12) ; le disparu « en terre d'islam » (Q19) ; deux phrases trop affirmatives (Q11).
