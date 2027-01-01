# Nouveau banc d'essais (mission 12)

Critères et lots figés avant les réglages (`CRITERES.md`, `lots.sha256`). Lot final ouvert une fois. IA simulée, aucun appel payant. **Ce n'est pas une évaluation indépendante** : la même IA a tout écrit.

Les protections **en ligne n'ont pas été modifiées** ; on les mesure, c'est tout.

| Lot final, 1 494 textes | Total | En ligne | Version B |
|---|---|---|---|
| Faux verset annoncé, non vu | 315 | 0 | 0 |
| Faux verset caché, non vu | 315 | **61** | 26 |
| — de 4 ou 5 mots | 105 | 52 | 23 |
| — de 6 à 9 mots | 105 | 9 | 3 |
| — de 10 à 18 mots | 105 | 0 | 0 |
| Négation retirée, non vue | 58 | 1 | 0 |
| Exception retirée, non vue | 60 | 3 | 0 |
| Traduction fausse, non vue | 8 | **2** | 2 |
| Référence fausse, non vue | 42 | 0 | 0 |
| Référence ambiguë, laissée sans avertir | 5 | **5** | 5 |
| Texte légitime en arabe, bloqué à tort | 450 | 26 | 27 |
| Texte contenant de vrais mots du Coran, bloqué | 13 | 8 | 10 |
| Long texte arabe dans une réponse non arabe, bloqué | 210 | 192 | 192 |

- La dernière ligne vient presque toute du filtre des hadiths (règle voulue) : 4 seulement de la protection du Coran.
- **Lot de réglage, plus mauvais** : 88 cachés non vus sur 315 et **28 annonces faibles non vues sur 105** (« le Prophète a dit : Allah a dit : … »). Le lot final n'a pas cette faiblesse : ses tournures sont plus faciles. À retenir.
- Textes légitimes bloqués contenant une négation : 67 sur 226 ; une condition ou une exception : 59 (repérage par mots, un texte peut compter deux fois).
- Conclusions trompeuses gardées : voir `06-SENS.md`.
- Variantes non reconnues : 21 possibles, sans preuve ; indéterminés : 12 (registre).

Refaire : `node tests/coran-04/mesurer-citations.mjs final . 0/1` et `node tests/coran-04/mesurer-coherence.mjs final`. Chiffres : `mesure-citations-final.csv`.
