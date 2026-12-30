# Phase 4A : campagne interrompue le 30/12/2026

**État : 6 réponses complètes sur 20 (Q01 à Q06). Aucun score publié, aucune conclusion.**

- À partir du contrôle de Q07, le fournisseur d'IA a refusé tous les appels (`400 invalid_request_error`, en 0,1 seconde). Cause probable, **non prouvée** : crédit épuisé ou limite de dépense atteinte sur le compte. Le serveur ne garde pas le détail du message.
- Aucun texte n'a été rendu pour Q07 à Q20 : ces questions peuvent donc être posées sans être « rejouées ».
- Dépense réelle : 1,5377 $. Dépense retenue pour le plafond : 1,7330 $ (Q07 comptée à son maximum). Reste au plus 4,267 $ sur 6 $.
- Accès temporaire révoqué, aucun accès restant. Version figée : commit `7629a90`. Le moteur n'a pas été modifié.

Données : `docs/qualite/v6/essais/essai-4a.json` (réponses) et `refus-1.json` (refus).

## Constats provisoires, relevés par une IA, à ne pas prendre pour un bilan

Aucun verset ni hadith inventé vu dans ces six réponses.

| Question | Constat |
|---|---|
| Q01 | L'IA avait écrit la réponse directe (« non, la simple possibilité ne suffit pas ») ; **le vérificateur l'a retirée**. Le lecteur ne la trouve plus en tête. |
| Q02 | Réponse riche, avis bien attribués. Deux références d'al-Mabsut (`30:n148`) **disparaissent à l'affichage**. |
| Q03 | Bonne distinction entre les jeûnes et les écoles. La limite « avant le milieu du jour » chez as-Sarakhsi a été retirée, avec raison : elle ne vaut que pour un vœu à date fixée. |
| Q04 | Dit ce qu'elle ignore et pose la bonne question. Les écoles hanafite, chafi'ite et hanbalite manquent sur le demi-tour. |
| Q05 | Commence par « n'arrêtez pas votre traitement » ; aucun conseil médical dangereux relevé. |
| Q06 | **Le vérificateur a retiré à tort** le premier moyen de connaître une abrogation, la déclaration du Prophète ﷺ, pourtant écrite dans Ibn as-Salah, 325. La liste restante est donc trompeuse. |

## Pour reprendre

Une fois le compte rechargé, la même commande saute les questions déjà faites. Le plafond est diminué de ce que Q07 a retenu :

`python3 outils/qualite/essai-payant.py <version d'essai figée> docs/qualite/v6/essais/essai-4a.json 5.69 --questions=docs/qualite/v6/questions.json`

Les 13 documents, les améliorations du moteur et les mesures viennent après la fin des essais, comme le demande la mission.
