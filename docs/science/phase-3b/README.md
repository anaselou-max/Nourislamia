# Phase 3B — Rapport principal

30/12/2026. **Rien n'est en ligne. Aucune validation humaine.** Dépense : 0,8779 $ sur 1,50 $.

## À savoir d'abord
1. Quatre vrais essais : **trois réussis, un partiel**. Aucun hadith inventé, à ma lecture.
2. **Notre moteur ne se généralise pas** : 10 % sur 91 questions neuves, contre 47 % sur les questions connues.
3. La recherche par le sens, avec BGE-M3, modèle libre essayé ici sans service extérieur : **59 %** sur les mêmes questions, et 13 sujets inconnus sur 23 contre 1. Elle manque donc encore quatre questions sur dix, et répond même quand il n'y a rien à trouver.
4. **C'est l'IA qui rend la recherche possible** : elle nomme en arabe ce que le dictionnaire ignore. Notre seuil jetait ensuite de bons passages.
5. Sans ce seuil : 7 → 12 passages attendus sur 14, sur les quatre questions du diagnostic. Avec plus de hors sujet.
6. Contrôle logique structuré : bon sur des fautes fabriquées, **0 sur 26** en raisonnement neuf. Débranché.
7. Tout ce qui a été développé après les essais **n'a jamais tourné avec la vraie IA**.

## Où en est chaque partie
| Partie | Développé | Testé par programme | Vraie IA | Validé humainement | Déployé |
|---|---|---|---|---|---|
| Moteur des quatre essais (phase 3A) | oui | oui | **oui** | non | non |
| Planificateur `NOUR_PLAN=1` | oui, éteint | oui | non | non | non |
| Recherche fondue `NOUR_HYBRIDE=1` | oui, éteinte | oui, mesurée | non | non | non |
| Recherche par le sens | essai local, pas d'hébergement | mesurée | non | non | non |
| Contrôle structuré | oui, relié à rien | oui, **insuffisant** | non | non | non |
| Positions et statuts | oui, relié à rien | oui, défauts connus | non | non | non |
| Graphe V3 | oui, relié à rien | oui | non | non | non |
| Registre des questions non résolues | oui, relié à rien | oui | non | non | non |

**@@TESTS@@ tests automatiques**, tous réussis.

## Documents
1. [Quatre essais](01_QUATRE_ESSAIS_INEDITS.md), [textes complets](01_ANNEXE_TEXTES_COMPLETS.md)
2. [Contribution réelle de l'IA](02_CONTRIBUTION_REELLE_DU_LLM.md)
3. [Généraliser hors du dictionnaire](03_GENERALISATION_HORS_DICTIONNAIRE.md)
4. [Comparaison des moteurs](04_COMPARAISON_MOTEURS_RECHERCHE.md)
5. [Modèles de sens](05_BENCHMARK_EMBEDDINGS.md)
6. [Recherche hybride](06_RECHERCHE_HYBRIDE.md)
7. [Contrôle logique](07_CONTROLE_LOGIQUE_STRUCTURE.md)
8. [Raisonnement contradictoire](08_RAISONNEMENT_CONTRADICTOIRE.md)
9. [Graphe V3](09_GRAPHE_CONNAISSANCES_V3.md)
10. [Référentiel malikite](10_REFERENTIEL_MALIKITE.md)
11. [Registre scientifique](11_REGISTRE_SCIENTIFIQUE.md)
12. [Coûts et performances](12_COUTS_ET_PERFORMANCES.md)
13. [Architecture V5 et sept réponses](13_ARCHITECTURE_RECOMMANDEE_V5.md)

## Revenir en arrière
Sans `NOUR_PLAN=1` ni `NOUR_HYBRIDE=1`, le moteur est celui de la phase 3A. Les deux sont ignorés en production. Version figée des essais : commit `2e88612`.
