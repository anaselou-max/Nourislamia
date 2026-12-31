# Phase 3C — BGE-M3 et planificateur, mesurés sur 100 questions

**1,0302 $ dépensés sur 1,50 $. Accès temporaires révoqués. Rien en production, aucune donnée ni interface publique modifiée, aucun abonnement.**

100 questions neuves, analysées par la vraie IA, puis sept façons de chercher comparées. Aucune réponse religieuse n'a été écrite ni jugée.

## Les dix réponses
1. **Le planificateur améliore-t-il réellement la recherche ?** Oui, nettement : avec la même recherche par mots, 89 questions sur 90 retrouvées, contre 14.
2. **BGE-M3 aide-t-il encore quand l'IA écrit déjà les recherches en arabe ?** Aucun gain prouvé. Dans les dix premiers : une question gagnée, une perdue. Avec al-Umm en plus : une gagnée, deux perdues. Il reste utile **sans** plan : 60 % contre 16 % par les mots.
3. **Meilleure architecture sur ces questions ?** La fusion (F) met le bon passage en tête 80 fois sur 90, contre 75 pour le plan et les mots (D). Dans les dix premiers, elles sont à égalité. D est plus simple et suffit.
4. **Laquelle produit le moins de hors-sujet ?** La fusion contrôlée (G), 12 % ; mais elle perd neuf bons résultats. Sans cette perte : D, 18 %.
5. **Laquelle reconnaît les questions sans réponse ?** Aucune recherche. Le plan, lui, reconnaît les dix sujets modernes sans une erreur. Pour un sujet ancien absent de nos livres : **pas mesuré**.
6. **Coût réel d'une recherche ?** 0,0103 $, entièrement pour le plan. La recherche elle-même coûte moins d'un centième de centime. Une réponse entière : environ 0,22 $.
7. **Meilleur compromis ?** Plan, puis mots. Aucun modèle à héberger ; la question part seulement chez le fournisseur d'IA déjà utilisé.
8. **À intégrer définitivement ?** Le planificateur, après un essai sur des réponses entières.
9. **À abandonner ?** Le contrôle G comme filtre, et le silence décidé par un score de ressemblance.
10. **Principal obstacle avant de présenter l'app à des savants ?** **Aucune personne qualifiée n'a encore relu quoi que ce soit.** L'IA écrit les questions, les plans et les notes : elle ne peut pas s'évaluer seule.

## Résultats négatifs
- BGE-M3 seul ne retrouve que 60 % des questions.
- Le contrôle des fausses preuves dégrade la recherche.
- Aucun seuil ne reconnaît une question sans réponse.
- Environ une attribution sur vingt reste fausse.
- Le plan pose sa question de précision en français à 12 lecteurs non francophones sur 15.
- Le coût annoncé, 0,80 $, était faux : 1,03 $.
- Le jeu est trop facile pour départager les deux meilleures méthodes.

## Documents
| | |
|---|---|
| [01](01_RESULTATS_100_QUESTIONS.md) | Résultats, question par question |
| [02](02_PERFORMANCE_REELLE_PLANIFICATEUR.md) | Planificateur |
| [03](03_COMPARAISON_DES_SEPT_ARCHITECTURES.md) | Sept architectures |
| [04](04_INTEGRATION_EXPERIMENTALE_BGE_M3.md) | BGE-M3 |
| [05](05_RECHERCHE_HYBRIDE.md) | Recherche en cinq étapes |
| [06](06_CONTROLE_DES_FAUSSES_PREUVES.md) | Fausses preuves |
| [07](07_GENERALISATION_MULTILINGUE.md) | Langues et disciplines |
| [08](08_ANALYSE_DES_26_ERREURS_LOGIQUES.md) | 26 erreurs logiques |
| [09](09_CONTROLE_DES_ATTRIBUTIONS.md) | Attributions |
| [10](10_PROTOTYPE_CONSEIL_SCIENTIFIQUE.md) | Prototype du Conseil |
| [11](11_HEBERGEMENT_ET_COUTS.md) | Hébergement et coûts |
| [12](12_PROTOCOLE_EVALUATION_INDEPENDANTE.md) | Évaluation indépendante |
| [13](13_ARCHITECTURE_RECOMMANDEE_NOURISLAMIA_V5.md) | Architecture recommandée |

Données : `docs/qualite/v5/`. Outils : `outils/recherche/`, `outils/conseil/`, `outils/logique/`.
