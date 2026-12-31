# 09 — Recherche multilingue

La recherche se fait dans l'arabe classique, quelle que soit la langue. Mesures sans IA : en réel, l'IA propose aussi des recherches en arabe.

## Le chiffre à retenir : 40 questions neuves

Écrites après le dictionnaire, mesurées une fois, sans retouche en les lisant.

| Langue | Questions | Avant | Après |
|---|---|---|---|
| Français | 12 | 2 | 5 |
| Darija | 6 | 0 | 4 |
| Anglais | 8 | 2 | 5 |
| Malais | 4 | 1 | 3 |
| Indonésien | 4 | 1 | 4 |
| Ourdou | 4 | 2 | 3 |
| Arabe | 2 | 0 | 1 |
| **Total** | **40** | **8** | **25** |

Hors sujet : 1 question sur 10 reçoit un passage, avant comme après.
La page attendue d'une question (n07, testament) avait été mal notée ; la bonne page est trouvée. Le total compté reste 25. Trop peu de questions par langue pour comparer les langues entre elles.

## Questions connues

| Jeu | Avant | Après |
|---|---|---|
| 45 questions de robustesse | 8 | 43 |
| 72 questions, six langues | 0 | 71 |

Le dictionnaire a été écrit en connaissant ces questions. **Ces chiffres montrent une réparation, pas une qualité générale.** Au premier passage sur les 72 : 70.

## Huit stratégies

Trouvée : page attendue. Précision : part minimale de pages attendues parmi celles données.

| Stratégie | 45 connues | Précision | 72 en six langues | Précision | Hors sujet avec passage (26) |
|---|---|---|---|---|---|
| 1. Mots seuls (V3) | 8 | 0,18 | 0 | 0 | 1 |
| 2. Concepts | 41 | 0,45 | 71 | 0,71 | 0 |
| 3. Concepts, racines seules | 41 | **0,48** | 71 | 0,70 | 0 |
| 4. Expressions exactes | 28 | 0,45 | 65 | 0,69 | 0 |
| 5. Fusion 1 et 2 | **43** | 0,34 | 71 | 0,66 | 1 |
| 6. Concepts, sinon mots | 41 | 0,45 | 71 | 0,71 | 1 |
| 7. La 6, avec complément | 41 | 0,45 | 71 | 0,71 | 1 |
| 8. La 6, avec avis contraires | 41 | 0,45 | 71 | 0,69 | 1 |

**Retenu dans le moteur :** les concepts d'abord, et chaque sujet reconnu par les mots gardé à côté. Cette version trouve 43 sur 45.
Ajouter des recherches n'améliore plus rien ici : la stratégie 7 ne fait pas mieux que la 6. Le rappel gagné par la 5 coûte un quart de la précision.

## Limites

- Aucun locuteur natif n'a relu les questions.
- Une question hors des 135 sujets revient à la recherche par mots.
- La recherche par le sens, avec un modèle, n'a pas été installée : elle demanderait un service ou un hébergement.
