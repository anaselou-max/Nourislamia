# BIBLIO 01B.1 — attributions des jugements et version privée isolée

> **Corrigé par la [01B.2](../biblio-01b2/README.md)** : « documentées » était trop favorable (23 358, pas 24 677) ; les notes d'az-Zawa'id sur quatre des 34 cas ne sont pas d'al-Albani ; la colonne des jugements recopiés de Shamela est retirée du registre, mais reste dans l'historique du dépôt.

31/12/2026. **0 $**. Rien en ligne, base intacte, `reserve.json` jamais ouvert, personne contacté.
**Aucun livre imprimé n'a été ouvert. Aucune personne n'a relu.** « Démontré » veut dire : montré par les fichiers numériques.

## Les quinze réponses

1. **Fausses attributions démontrées ?** 20 339, ligne par ligne. S'y ajoutent 233 déduites du lot et 560 sans preuve dans un sens ou dans l'autre. Les « 20 942 » de la 01B mêlaient les trois premières sortes.
2. **Jugements distincts ?** 46 808 couples « savant, hadith », pour 65 482 degrés affichés. 560 d'entre eux n'ont pas d'auteur établi.
3. **Sans provenance suffisante ?** 5 281 (dont 5 224 de Zubair Ali Zai chez Abu Dawud), plus les 560 ci-dessus.
4. **Réserves conservées intégralement ?** Dans l'app, aucune n'est montrée mot pour mot : 499 sont signalées par une mention. Le texte arabe des 628 est gardé dans `donnees/reserves.csv`.
5. **En quarantaine ?** 129 jugements d'al-Albani sur ces 628 : 94 où l'écran disait le contraire, 35 où il s'est tu. En tout, 27 220 degrés sur 65 482 ne s'affichent plus.
6. **Les 11 hadiths sont-ils protégés ?** Oui, en version corrigée. **Ils étaient 15, pas 11.** En ligne, ils ne le sont pas.
7. **Un faux nom peut-il encore s'afficher ?** Les cinq noms démontrés, non : tout le corpus a été essayé. Une erreur isolée reste possible dans les 13 585 « attributions probables ».
8. **Peut-il atteindre l'IA ?** Non pour ces noms ; elle ne les recevait déjà pas. Ce qui l'atteignait, c'est un hadith dont la réserve était perdue.
9. **Un faux consensus est-il encore possible ?** Les formules trouvées sont retirées. L'IA peut toujours se tromper en écrivant : aucune garantie totale.
10. **Autre partie touchée ?** Oui : réponses de Nour, Espace Imam, PDF, descriptions de livres. Pas les guides Hajj et Omra. Restent « {n} sources authentiques » et la liste de 35 hadiths : [04](04_CONSENSUS_MENTIONS_LANGUES.md).
11. **Branche isolée ?** Oui, partie du commit exact en ligne ; aucun fichier expérimental : [01](01_ISOLATION.md).
12. **Reste en production ?** Tout : aucune correction n'est en ligne. Al-Mukhtasar y est toujours lu par l'IA.
13. **Correction minimale urgente ?** Oui, possible : degrés et 15 hadiths seulement : [08](08_PLAN_DE_PUBLICATION.md).
14. **À vérifier par une personne qualifiée ?** 408 dossiers, dont 15 prioritaires, et 1 235 traductions. Voir `conseil/`.
15. **Je recommande la publication ?** Oui, de cette seule branche. Preuves : 637 degrés sur 671 où l'éditeur et al-Albani différaient suivent en fait al-Albani, contre 7 ; 242 essais réussis sur 242. Le risque de laisser les faux noms est plus grand que celui de les cacher.

## Les chiffres de la 01B, refaits par une autre méthode

| Annoncé | Trouvé | Pourquoi |
|---|---|---|
| 65 482 degrés | 65 482 | identique |
| 20 942 fausses attributions | 20 339 démontrées, 233 par le lot, 560 non établies | preuve exigée à chaque ligne |
| 5 428 mal documentées | 5 281 | des pages retrouvées en plus |
| 797 contradictoires | 807 | silences ajoutés, 7 faux conflits écartés |
| 463 réserves perdues | **628** | la 01B en avait manqué 166 et compté une en trop |
| 11 hadiths donnés à l'IA | **15** | même raison |
| 654 tests | non refait ici | ils concernent l'autre branche ; ici, 242 |

## Limites

- Même IA pour la méthode, les essais et les corrections. Le jeu hostile était figé avant, mais n'est pas indépendant.
- Tout repose surtout sur une copie numérique (Shamela), qui peut se tromper.
- Al-Albani a parfois changé d'avis entre ses livres : non étudié.
- Les hadiths proches d'un même texte peuvent être mal appariés.

[01](01_ISOLATION.md) isolation · [02](02_CONTRE_AUDIT.md) contre-audit, cinq personnes · [03](03_RESERVES_ET_15_HADITHS.md) réserves · [04](04_CONSENSUS_MENTIONS_LANGUES.md) consensus, mentions, langues · [05](05_TRACABILITE.md) traçabilité · [06](06_AL_MUKHTASAR.md) al-Mukhtasar · [07](07_ESSAIS.md) essais · [08](08_PLAN_DE_PUBLICATION.md) publication
