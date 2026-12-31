# 01. Audit intellectuel du moteur actuel

31/12/2026. Lecture du code et des essais passés. Aucun nouvel appel à l'IA.

**Trois choses à ne jamais confondre**

- **A. En ligne** : `main`, commit `f52b3af`. C'est ce que le public reçoit.
- **B. Essai** : moteur des phases 2C à 4E, sur d'autres branches. Éteint. Le public ne l'a jamais reçu.
- **C. Débranché** : écrit, relié à rien.

**Sept états** : 1 écrit en consigne · 2 imposé par programme · 3 vérifié automatiquement · 4 essayé avec la vraie IA · 5 vérifié par une personne qualifiée · 6 absent · 7 présent mais inefficace.

**La colonne 5 est vide partout.** Aucune personne qualifiée nommée n'a relu quoi que ce soit.

## A. Le chemin réel d'une question en ligne

1. Un appel à l'IA prépare la recherche : six recherches arabes de hadiths au plus, cinq numéros de versets au plus, « dont tu es certain ».
2. Un programme cherche les hadiths par mots (5 329 utilisables) et ouvre trois tafsirs pour ces versets.
3. Un second appel écrit. Un filtre pose les textes contrôlés à la place des repères.
4. Une phrase « sans preuve » est ajoutée si une longue réponse n'en contient aucune.

Il n'y a **ni seconde lecture, ni recherche de textes contraires, ni contrôle du sens, ni livre d'école**.

| Capacité | A. En ligne | B. Essai | Preuve ou défaut |
|---|---|---|---|
| Consignes | 1, 4 | 1, 4 | `_consignes.js` : « ni savant ni mufti ». Rien sur le rang du Coran, le contexte, les prémisses fausses |
| Recherche dans le Coran | 6 (numéros proposés de mémoire par l'IA) | 2, puis réduite | la fonction existe, l'Espace Imam l'emploie, le chat non |
| Existence du verset | 2, 3, 4 | 2, 3, 4 | 25 versets sur 25 justes, essai du 26/12/2026 |
| Pertinence et contexte du verset | 6 | 6 | Q14 |
| Hadiths | 2, 3, 4 | 2, 3, 4 | 22 sur 22 contrôlés ; aucun inventé |
| Actes et approbations | 6 pour l'essentiel | 2 | écartés du recueil de l'IA |
| Planificateur | 6 | 2, 4 | passage attendu trouvé : 14 puis 89 sur 90, jeu écrit par la même IA |
| Dictionnaires | 2 | 2, 4 | synonymes limités |
| Filtres d'accès | 2, 3 | 2, 3 | les quatre Sunan dépendent d'un seul savant ([05](05_PROVENANCE_DES_JUGEMENTS.md)) |
| Sources accessibles à l'IA | 9 ouvrages environ | davantage | 47 livres lisibles par le public, mais pas par l'IA |
| Vérificateur | 6 | 2, 3, 4, et 7 en partie | 58 refus : 35 injustes, 9 justifiés, 14 non classés ainsi |
| Auditeur de passages | 6 | 4 | 39 trompeurs vus sur 44 ; 5 manqués ; 3 pris pour des preuves |
| Correction | 6 | 2, 3, 4, et 7 en partie | E020 et E021 : l'erreur venait de la correction |
| Refus | 2 (phrase fixe) | 2, 4, et 7 en partie | E081 : réponse juste remplacée par « je n'ai pas trouvé » |
| Clarification | 6 | 2, 4, et 7 en partie | mauvaise langue 12 fois sur 15 |
| Attribution des degrés | 2, 3, 4 | 2, 3, 4 | bloc posé par programme |
| Attribution des avis | 1 | 2, 3, 4 | environ 2 erreurs sur 40 |
| Divergences | 1 | 2, 4 | Q04 : une seule école rapportée |
| Conditions et exceptions | 6 | 2, 4, et 7 en partie | Q03 : limite d'Abu Hanifa omise |
| Consensus | 1 | 2, 3, 4 | E065 : phrase niant un accord prise pour un consensus |
| Rédaction | 1, 4 | 1, 4 | sens d'un hadith « dans ses mots » : jamais contrôlé |
| Traduction à la demande | 1, 2, 4 | identique | versets masqués ; aucune relecture humaine |
| Prêches | 1, 2, 3, 4 | identique | le mieux protégé : seconde lecture par IA, puis l'imam valide |

## C. Écrit, mais relié à rien

| Pièce | État | Remarque |
|---|---|---|
| Tri du risque | 7 | 95 plans sur 100 partent à l'IA : il ne trie rien |
| Trace complète | 2, non reliée | utile telle quelle |
| Contrôle logique | 7 | 26 fautes manquées |
| Attributions | 7 en partie | environ 1 fausse sur 20 |
| Prototype du Conseil | 2 | personnes fictives |
| Recherche par le sens | 4 | gain non net ; hébergement à payer |

## Ce que cela veut dire

- Nour en ligne est fort sur **l'exactitude des textes cités** et faible sur **le raisonnement**.
- Le moteur d'essai raisonne mieux, mais refuse trop et laisse passer des erreurs. Le mettre en ligne tel quel échangerait un défaut contre un autre.
- Les bons chiffres viennent de petits essais, écrits et notés par une IA. **Ils ne prouvent pas une qualité religieuse.**
