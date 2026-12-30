# 08 — Prototype de graphe

`outils/graphe/` : un fichier JSON et un programme. Local, gratuit, **relié à rien dans l'app**.

## Contenu

31 nœuds (ouvrages, savants, Compagnons, récits, formulation, avis, exception, école) et 25 relations, pour R04, R07, R10 et R12.

Chaque relation porte un passage et les mots arabes qui la fondent. Le programme vérifie que ces mots sont dans le passage : 23 sur 23. Les deux autres (auteur d'un livre) viennent de la notice.

**Ce contrôle prouve la présence des mots, pas la bonne lecture.** Toutes les relations restent « à valider ». Aucune chaîne n'est ajoutée : un maillon absent des textes reste absent.

## Ce qu'il change

28 phrases écrites avant la mesure, par la même IA que le graphe :

| | Contrôle actuel seul | Avec le graphe |
|---|---|---|
| Fausses attributions vues | 2 / 16 | 16 / 16 |
| Phrases justes refusées | 0 / 12 | 0 / 12 |

La vraie IA fait en plus une seconde lecture, que cette mesure ne compte pas. L'épreuve sur les vraies réponses est plus bas.

## Ce qu'il ne sait pas faire

- Il ne reconnaît que les récits et les avis qu'on y a écrits.
- Il reconnaît un récit à quelques mots français.
- L'étendre demande une personne qualifiée pour lire chaque relation : c'est le vrai coût.

## Épreuve sur les vraies réponses

R04, R07, R10 et R12, phases 2C et 2D.

| | Premier passage | Après retouches |
|---|---|---|
| Fausses alertes | 5 | 0 |
| Faute critique de R10 (phase 2C) | **non vue** | vue |
| Phrases reconnues | 1 à 3 par réponse | 1 à 3 par réponse |

Le 16 sur 16 du premier tableau venait donc de phrases trop proches du graphe. Les retouches ont été faites en lisant ces réponses : elles ne prouvent rien sur les prochaines.

## Avis

Utile comme filet sur quelques récits très discutés. **Pas prêt à être relié à l'app** : il voit trop peu de phrases. À reprendre si une personne qualifiée accepte de valider les relations.
