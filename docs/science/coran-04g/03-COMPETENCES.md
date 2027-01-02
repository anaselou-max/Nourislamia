# Les dix compétences (agents de développement seulement)

Aucune ne s'ajoute au coût d'une question : ce sont des relectures faites une fois. Ce qui est « transférable » devient une règle du programme, sans appel d'IA.

| N° | Règles et méthode | Erreurs constatées | Apport mesurable | Limites | Transférable | Verdict |
|---|---|---|---|---|---|---|
| 01 Intégrité du corpus | comparer 31 fichiers, 6 236 versets, 604 pages à l'archive officielle ; ne rien corriger | aucune | 0 écart confirmé | dépend d'une référence gardée hors du dépôt | déjà fait par `controle.py` | **redondant** : un programme suffit |
| 02 Références | relire chaque numéro sans voir la réponse | aucune sur 87 ; un numéro incertain (14:352) | 87 sur 87 | 17 par le contexte | sans certitude, pas de numéro | **à fondre dans 04** |
| 03 Lectures | comparer à sept lectures avant de dire « faute » | aucune lecture accusée | 370 passages mis hors de cause | lectures numériques, pas d'avis de savant | comparaison avant tout ajout au registre | **à fondre dans 04** |
| 04 Sources | chercher partout, même sans accolades ; lire le contexte | 160 fautes nouvelles, 111 suspicions | 14 protégées | aucun imprimé | la recherche, à rejouer après chaque import | **utile** |
| 05 Traductions | suivre chaque copie, base et appareil | 8 cas coupés par un repère, 2 sur appareil | 8 fautes sur 10 visibles, puis 0 | pas de vrai téléphone | changer la clé quand le registre change | **utile** |
| 06 Fragments | couper chaque faute en chaque point, puis rassembler | 9 à 86 fautes sur 87 passaient selon le cas | 87 sur 87 | balise dans un mot, réponses séparées | lire deux lignes à la fois | **utile** |
| 07 Imam et PDF | fabriquer de vrais PDF et prêches | titre et paragraphes ; affichage avant validation ; question imprimée | trois chemins fermés | aucun imam n'a relu | même contrôle que 06 | **à fondre dans 06** |
| 08 Faux positifs | répéter, abréger, changer la graphie | 9 citations sur 87 accusaient du texte juste ; 2 imposaient un mauvais numéro | 0 sur 646 712 | tri en partie automatique | n'accuser que des mots impossibles ailleurs | **utile** |
| 09 Cohérence | lire ce qui reste après un retrait | 43 réponses pièges sur 140 changent de sens ; une traduction cassée | 10:91 corrigé | jugement d'une IA, cas écrits exprès | règle et exception sur la même ligne | **utile, le risque reste ouvert** |
| 10 Audit critique | attaquer par exécution, sans ménagement | 7 défauts dans la minimale, 5 dans l'expérimentale | 5 corrigés et 2 écrits comme limites ; l'expérimentale écartée | échantillon pour la traduction | comparer les mots, pas le détecteur à lui-même | **le plus utile** |

**À garder pour la suite : quatre** — sources (avec références et lectures), fragments (avec prêches et PDF), faux positifs, audit critique.
