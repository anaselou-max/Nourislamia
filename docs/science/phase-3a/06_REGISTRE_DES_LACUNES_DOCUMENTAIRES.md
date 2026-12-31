# 06 — Registre des lacunes

`api/_lacunes.js` (règles) et `docs/qualite/v4/lacunes.json` (données). Relié à aucune base : rien n'est enregistré quand quelqu'un pose une question.

| Code | Nombre |
|---|---|
| SOURCE_ABSENTE | 28 |
| SOURCE_INCOMPLETE | 15 |
| PASSAGE_NON_RETROUVE | 15 |
| CONCEPT_INCONNU | 23 |
| TRADUCTION_INSUFFISANTE | 0 |
| ATTRIBUTION_INCERTAINE | 3 |
| DIVERGENCE_NON_DOCUMENTEE | 1 |
| EDITION_NON_IDENTIFIEE | 9 |
| DROITS_NON_CONFIRMES | 9 |
| VALIDATION_HUMAINE_REQUISE | 30 |
| CONTEXTE_UTILISATEUR_INSUFFISANT | repéré pendant une question, rien n’est enregistré |

## Protection
Une lacune contient un code, un identifiant de sujet, une discipline, une langue. Le programme refuse une phrase, un email, une question ou tout champ en plus. Une conversation n'ajoute jamais rien au corpus.

## Priorités
1. **23 sujets absents du dictionnaire** : prêt d'objet, dépôt, garant, gage, mandat, bail de verger, transfert de dette, accord amiable, tutelle, usurpation, récompense, enfant trouvé, partage, serment d'abstinence, zihar, li'an, meurtrier inconnu, brigandage, juge, trêve, surnoms, homonymes, fautes d'écriture des noms.
2. **Attribution** : al-Mabsut, al-Umm et al-Mughni exposent aussi l'avis d'autrui.
3. **École hanbalite** : al-Mughni n'a pas ses chapitres sur la prière.
4. Neuf livres donnés à l'IA sans édition imprimée identifiée.

## Défaut trouvé
« Nous avons trouvé un bébé abandonné » (malais) mène au chapitre des **objets trouvés**. Le moteur était figé pour la mesure : à corriger en premier ensuite.

## Fermer une lacune
Source identifiée, droits établis, texte contrôlé, puis relecture humaine. Jamais avant.
