# 05 — Recherche hybride adaptative

`api/_recherche.js`. **Cinq étapes, une seule fois chacune** : aucune boucle, aucun appel à l'IA, 24 recherches au plus. Reliée à rien en production.

| Étape | Ce qu'elle fait | Éteinte ou en panne |
|---|---|---|
| 1. Mots | cherche chaque demande du plan, sans seuil | les autres continuent |
| 2. Sens | BGE-M3, sur la question et chaque demande | dite « absente » ou « en panne » |
| 3. Fusion | une seule liste, avec le texte et ses voisins du chapitre | — |
| 4. Conditions | cherche à part les exceptions et l'avis opposé | — |
| 5. Dossier | contrôle, garde, écarte avec la raison, dit ce qui manque | — |

Chaque étape est chronométrée et peut s'éteindre seule.

## Ce que la mesure dit
- La fusion retrouve **199** passages attendus, contre 191 par les mots et 172 par le sens. Elle met le bon passage en tête 80 fois sur 90, contre 75.
- L'écart entre mots et fusion **n'est pas prouvé** : une question gagnée, une perdue dans les dix premiers.
- Étape 4 : elle a ajouté un passage de condition, d'exception ou d'avis opposé pour 54 questions sur 90. Leur utilité n'a pas été notée.
- Étape 5 : pour 40 questions sur 90, le dossier signale une sous-question, une condition ou une exception sans passage. Ces signalements n'ont pas été contrôlés un par un.

## Le dictionnaire et le graphe
Conservés tels quels. Le dictionnaire reste dans le moteur actuel ; le graphe reste une aide à l'étude. Aucun des deux ne sert dans la recherche nouvelle, qui les dépasse sur ce jeu. **Les reclasseurs, qui avaient dégradé les résultats en 3B, n'ont pas été réactivés.**

## Ajouté après la mesure
Si le plan dit le sujet récent, les passages gardés sont rangés comme « analogies », jamais comme preuves, et le dossier dit qu'aucun livre consulté ne répond. Un essai automatique le vérifie. **Non compris dans les tableaux de la phase**, et à éprouver sur des questions neuves.
