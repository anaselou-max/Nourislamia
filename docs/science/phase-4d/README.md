# Phase 4D — Pertinence des passages
30/12/2026. **0 $ dépensé.** Rien en ligne. Jugements d'une IA seule, aucune validation humaine.

| | État |
|---|---|
| Développé | tri des passages par sous-question, fonction et contexte |
| Testé automatiquement | 582 tests ; 28 plans réels rejoués |
| Testé avec la véritable IA | **non** |
| Validé humainement | **non** |
| Déployé | **non** |

**En une phrase** : environ un tiers de mauvais passages en moins, presque aucune preuve perdue, mais les objectifs « moins de 5 % » et « aucun trompeur critique » **ne sont pas atteints**.

## Les douze réponses
1. **Part des 53 % simplement inutile ?** 154 passages sur 199, soit 77 % : 152 hors sujet, 2 redondants.
2. **Réellement hors sujet ?** 152 sur 199, soit 76 %. Et 24 (12 %) étaient en fait utiles : le vrai total de mauvais passages était 46 %.
3. **Scientifiquement trompeuse ?** 20 sur 199, soit 10 %.
4. **Combien risquaient de changer une conclusion religieuse ?** 4. Aucun n'a été cité par l'IA.
5. **Ce qui reste après correction ?** 35 % sur les huit questions de la 4C ; 29 % sur les cas de validation (37 % avant).
6. **Preuves indispensables perdues ?** 0 sur 51 au jeu connu, 1 sur 70 en validation. S'y ajoutent 1 condition et 2 divergences.
7. **Meilleurs gains ?** Ne plus ajouter de verset par ressemblance (30 mauvais en moins), contrôler les voisins (30 en moins), ne jamais remplir les places libres.
8. **Une preuve contradictoire est-elle gardée ?** Oui dans 61 cas sur 63.
9. **Plus de contexte, encore utile ?** Oui, si c'est la suite, l'exception ou la réfutation du passage. Non pour les voisins d'office.
10. **Un second modèle de vérification mérite-t-il un essai ?** Oui, pour signaler « mêmes mots, autre cas », pas pour supprimer.
11. **Ce qui demande une relecture humaine ?** Les 6 passages critiques, les 4 preuves perdues, et les notes elles-mêmes (document 13).
12. **Peut-on commencer l'extension documentaire ?** L'inventaire et les droits, oui. Donner de nouveaux livres à l'IA, non, pas encore.

## Documents
1. [Les 378 passages](01_ANALYSE_DES_378_PASSAGES.md)
2. [Origine des 53 %](02_ORIGINE_DES_53_POUR_CENT.md)
3. [Classification](03_CLASSIFICATION_DOCUMENTAIRE.md)
4. [Passages trompeurs](04_PASSAGES_REELLEMENT_TROMPEURS.md)
5. [Sous-questions](05_CONTROLE_DES_SOUS_QUESTIONS.md)
6. [Contexte](06_CONTROLE_DU_CONTEXTE.md)
7. [Conditions et exceptions](07_PROTECTION_DES_CONDITIONS_ET_EXCEPTIONS.md)
8. [Divergences](08_PROTECTION_DES_DIVERGENCES.md)
9. [Comparaison des stratégies](09_COMPARAISON_DES_STRATEGIES.md)
10. [Cas inédits](10_EVALUATION_SUR_CAS_INEDITS.md)
11. [Précision et rappel](11_PERFORMANCE_PRECISION_ET_RAPPEL.md)
12. [Économies et latence](12_ECONOMIES_ET_LATENCE_ESTIMEES.md)
13. [Risques restants](13_RISQUES_SCIENTIFIQUES_RESTANTS.md)
14. [Recommandations](14_RECOMMANDATIONS_PHASE_SUIVANTE.md)

## Refaire les mesures
`node outils/recherche/mesure-4d.mjs dev|validation`, `node outils/recherche/rejeu-4d.mjs`. Données : `docs/qualite/v9/`.
