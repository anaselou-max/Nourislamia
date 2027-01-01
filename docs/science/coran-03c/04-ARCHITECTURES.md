# Réponse structurée : ce qu'elle apporte, ce qu'elle n'empêche pas

Prototype isolé : `outils/coran-protection/reponse-structuree.js`. Il n'est branché à aucune IA. L'IA rendrait une liste de morceaux de huit sortes (texte, Coran, hadith, savant, traduction, avertissement…). Pour le Coran, seulement sourate, verset et plage : un champ « arabe » fait refuser le morceau.

**Aucun vrai modèle n'a été appelé.** Les réponses sont fabriquées ; une vraie IA peut se comporter autrement.

| Lot « mesure », jamais vu avant | A. production | B. 03B | C. structuré seul | D. structuré + contrôle du texte | E. D + relecture finale |
|---|---|---|---|---|---|
| Altéré et annoncé, visible (420) | 158 | 0 | 158 | 0 | 0 |
| Annonce ambiguë, visible (210) | 128 | 0 | 209 | 2 | 2 |
| Altéré caché, visible (630) | 418 | 59 | 325 | 40 | 40 |
| dont en arabe (252) | 252 | 39 | 251 | 35 | 35 |
| Texte arabe juste bloqué (813) | 55 | 94 | 0 | 37 | 37 |
| Texte juste bloqué, autres langues (404) | 363 | 363 | 376 | 376 | 376 |
| Fausse référence affichée (42) | 42 | 0 | 0 | 0 | 0 |
| Référence juste perdue (18) | 0 | 0 | 0 | 0 | 0 |
| Temps par texte | 0,7 ms | 5,3 ms | 0,2 ms | 5,1 ms | 9,5 ms |
| Un signe change **après** l'assemblage (520) | non mesuré | non mesuré | non mesuré | 520 visibles | **0 visible** |

Ces colonnes A à E sont des **architectures**, à ne pas confondre avec les versions A et B à publier.

- Le format seul ne protège pas : l'IA écrit le faux verset dans le morceau « texte ».
- Le contrôle du texte libre reste indispensable. La relecture finale ajoute une vraie sécurité, pour une panne de l'app.
- 363 à 376 sur 404 hors arabe : règle **déjà en production** qui retire tout long texte arabe inconnu, pas la protection du Coran. Avec la protection du Coran seule : 17 à 19.
- Complexité : consigne de l'IA à réécrire, 20 langues et quatre parcours à revoir, anciennes réponses à garder lisibles.
- Coût projeté : un peu plus de texte écrit par réponse. **Non chiffré**, faute d'essai réel.

**Une IA qui respecte le format** ne peut pas donner son propre arabe comme verset officiel : le cadre vient toujours du mushaf. **Une IA qui désobéit** peut encore glisser quelques mots dans le texte libre : 40 sur 630 ici.

Conseil : garder E comme but, après un essai réel payant que tu aurais accepté.
