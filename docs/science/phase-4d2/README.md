# Phase 4D.2 — Mieux utiliser ce que l'app possède déjà

30/12/2026. **3,0204 $ sur 4 $, budget clos.** Huit réponses de la vraie IA. Rien en ligne, aucun livre importé, 52 questions réservées non ouvertes. Lecture par une IA seule, **aucune validation humaine**.

## Verdict
**Le tri aide, dans les quatre paires. Le moteur n'est pas prêt pour autant.** Moyenne 74,8 sans tri, 87 avec. Trois réponses réussies sur quatre avec le tri, aucune sans réserve sans lui. Mais quatre paires ne prouvent rien statistiquement, Q14 échoue encore, et le tri laisse passer presque tous les passages trompeurs.

## Les treize réponses
| | Question | Réponse |
|---|---|---|
| 1 | Pourquoi neuf ouvrages annoncés ? | **Une erreur de comptage** : les six recueils de hadiths étaient oubliés. Aucune perte entre deux branches |
| 2 | Combien vraiment accessibles au moteur ? | **15** en version d'essai, tous déjà reçus et cités au moins une fois. 9 sur le site en ligne |
| 3 | Combien de plus, sans rien acquérir ? | **31** par le droit et la technique, dont 20 complets. **5 préparés** en privé, éteints. Les 26 autres ne sont pas étudiés |
| 4 | Erreurs du vérificateur corrigées ? | **16 sur 34 hors ligne**, 5 en partie, 5 non mesurables. Absentes d'une vraie réponse ultérieure : 8, dont trois que le programme ne corrige pas lui-même |
| 5 | Le tri améliore-t-il les vraies réponses ? | **Oui dans les 4 paires** (+5 à +17). Pas une preuve : une réponse par réglage, questions déjà connues |
| 6 | Perd-il des preuves indispensables ? | **Aucune** ici. Il perd deux contextes, un avis divergent et six compléments |
| 7 | Nouveaux taux ? | Hors sujet **29,5 %** (36,2 % sans tri). Trompeurs **13,0 %** (11,3 %) : 19 au lieu de 20, **pas de vrai progrès** |
| 8 | Configuration la plus fiable ? | Tri allumé et contrôle 4C, essayés. Le contrôle 4D.2 devrait faire mieux, **pas encore essayé en vrai** |
| 9 | Ouvrages à ouvrir d'abord en privé ? | **زاد المعاد**, puis **إعلام الموقعين**, puis مجموع الفتاوى |
| 10 | Erreurs malgré les bonnes preuves ? | Réponse directe retirée ou absente, discussion placée sous le mauvais verset, passages trompeurs gardés. Les 13 erreurs de raisonnement n'ont aucune correction |
| 11 | Erreurs demandant vraiment un livre absent ? | **9 sur 93**, plus une du vérificateur (« الصحيح لغيره ») liée au même manque |
| 12 | Problème principal ? | **Technique** d'abord : contrôle, recherche et livres non reliés. Puis raisonnement, puis documents |
| 13 | Prêts pour BIBLIO 01 ? | **Oui pour les droits et les éditions. Non pour importer** : relecture humaine et essai des livres possédés d'abord |

## Ce qui a changé dans le code, éteint en ligne
- Contrôle à quatre niveaux. Retour : `NOUR_CONTROLE=4c`.
- Livres ouverts un par un : `NOUR_LIVRES=zadmaad,ilam`. Vide par défaut.
- Rien de tout cela n'a encore été essayé avec la vraie IA.

## Ce que cette phase contredit
- La 4D.1 disait « 9 livres » et « E085 corrigée » : **deux erreurs**, corrigées.
- Ouvrir un livre ne suffit pas : 5 passages visés sur 19 arrivent.
- Le contrôle à quatre niveaux ne change aucun des 28 anciens textes : aucune régression, **aucun gain démontré**.

## Documents
| | |
|---|---|
| [01](01_AUDIT_DES_47_OUVRAGES.md) | Les 47 ouvrages |
| [02](02_RESOLUTION_INCOHERENCE_9_OUVRAGES.md) | L'écart des neuf ouvrages |
| [03](03_REJEU_DES_ERREURS_DU_VERIFICATEUR.md) | Le vérificateur rejoué |
| [04](04_COMPARAISON_AVEC_ET_SANS_TRI.md) | Avec et sans tri |
| [05](05_ANALYSE_DES_REPONSES_REELLES.md) | Les huit réponses |
| [06](06_CONTROLE_DES_CONDITIONS_ET_EXCEPTIONS.md) | Conditions et exceptions |
| [07](07_CONTROLE_DES_ATTRIBUTIONS.md) | Attributions |
| [08](08_EXPLOITATION_DES_OUVRAGES_EXISTANTS.md) | Livres possédés |
| [09](09_DOSSIER_SPECIAL_R12.md) | R12, boire debout |
| [10](10_ETAT_DES_93_ERREURS.md) | Les 93 erreurs |
| [11](11_COUTS_ET_PERFORMANCES.md) | Coûts et temps |
| [12](12_RISQUES_RESTANTS.md) | Risques |
| [13](13_RECOMMANDATIONS_PHASE_SUIVANTE.md) | Suite |
| [conseil](conseil/etape-1-votre-reponse.md) | Cinq dossiers à relire |

Données et outils : `docs/qualite/v11/` ; `outils/qualite/` (`livres-4d2.mjs`, `rejeu-4d2.mjs`, `bilan-4d2.py`, `ouvrir-4d2.mjs`, `passages-4d2.mjs`, `registre-4d2.py`, `documents-4d2.py`).
