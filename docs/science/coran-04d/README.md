# CORAN 04D — bilan (02/01/2027)

0 $, aucun appel payant, rien en ligne, rien dans `main`. Branche `claude/sharp-allen-fy23ef`.
Textes inventés, IA rédactrice **simulée**, lecteurs IA de la même famille : ce n'est pas une amélioration démontrée de la vraie IA. Aucune relecture humaine.

## Examen neuf, ouvert une fois
90 textes, 180 retraits, 144 phrases trompeuses, 716 justes.

| | Laissées sans signe | Justes supprimées | Justes averties à tort |
|---|---|---|---|
| En ligne aujourd'hui | 144 (100 %) | 0 | 0 |
| 04B | 103 (72 %) | 12 | 62 |
| Règles gratuites | 88 (61 %) | 0 | 118 |
| 04C avec liens déclarés | 6 (4 %) | 0 | 127 |
| **04D avec liens déclarés** | **1 (0,7 %)** | **0** | 125 (17,5 %) |
| 04D, 20 % des lignes mal étiquetées | 7,8 (5 %) | 0 | 144 |

Les cinq critères écrits d'avance sont tenus. Cet examen paraît plus facile que celui de 04C (les liens seuls y suffisent) : sur les anciens cas, 04D laisse encore 7 phrases sur 136. Les règles gratuites font moins bien qu'en 04C (61 % contre 49 %) : elles se généralisent mal.
Second lecteur aveugle : 97 % d'accord (kappa 0,93) ; sur les 135 phrases trompeuses pour les deux, 04D n'en laisse aucune.

## Les 20 réponses
1. **Deux citations as-Sa'di protégées ?** Oui, dans la version privée, sur tous les parcours essayés. **En ligne, non.**
2. **Les 87 ?** Oui, même réserve. Aucune ne ressort ni ne part vers une IA.
3. **Des 11, combien corrigés ?** 7 ; mais 3 nouveaux échecs : 11 → 7.
4. **Des 35 ?** 11 évités, 10 nouveaux : 35 → 34. Presque rien.
5. **Nouveau lot ?** 1 phrase trompeuse laissée sur 144, en simulation.
6. **Phrases correctes supprimées ?** 0 sur 716 ; 125 averties à tort.
7. **Négations perdues ?** 0 sur 23. 8. **Conditions ?** 0 sur 43. 9. **Exceptions ?** 0 sur 28. (Sans liens : 14, 26 et 26.)
10. **Compétence la plus utile ?** Les liens déclarés par l'IA, de très loin ; puis 04, qui évite 8 suppressions injustes.
11. **À abandonner ?** 01 (coupée) et 06. 02 et 03 en secours seulement.
12. **Consolidables gratuitement ?** 04, 07 et la mise à l'écart des 87. Les liens : même appel, +0,004 $ calculé.
13. **Deux appels suffisent ?** Pour les liens et les références, oui en simulation. Pour les cas complexes, non prouvé.
14. **Coût à fonctions égales ?** Environ 0,06 $ calculé, contre 0,29 à 0,39 $ ; sans vérificateur ni auditeur, dont la perte n'est pas mesurée.
15. **Essai réel ?** 1,12 $ en moyenne, 2,15 $ avec répétition, plafond 3 $.
16. **822 fiables ?** Non : 987. Avec les hadiths, 1 548.
17. **Version privée ouverte ?** Oui, hébergée, 4 écrans et 20 langues.
18. **Coran et livres intacts ?** Oui : 31 fichiers, 114 sourates, 6 236 versets, 604 pages, empreintes identiques ; aucun livre modifié.
19. **Obstacles ?** Vraie IA jamais essayée ; aucune relecture humaine ; `main` non protégée ; sceaux non réglés ; avis en 20 langues écrits par IA.
20. **Suite ?** Mettre en ligne la seule protection des 87, indépendante du reste ; puis l'essai réel à 3 $.

## Contrôles finaux
Sceau des protections : `5d159933…` (avant : `c91268f1…`), refait parce que la protection autorisée change `coran-garde.js` et ajoute `coran-citations.js`. Corpus `c993841b…` et versets `b9e186d0…` inchangés. Anciens lots hostiles 03, 03B et 03C (moitié des cas pour 03B et 03C) : résultats identiques avant et après. Jugements de hadiths, réserves et 91 exclusions : fichiers inchangés, essais réussis.

Détail : `AS-SADI`, `CITATIONS-87`, `ECHECS`, `DEGRADATION`, `COUTS`, `PROTOCOLE`, `DOSSIERS`, `APERCU`, `PROTECTION-EXTERIEURE` ; compétences : `docs/architecture/agents-02/`.
