# 01 — Protocole, figé avant le premier appel

Écrit le 30/12/2026. Rien ci-dessous ne change pendant l'essai. Version figée : le commit qui ajoute ce fichier (repris dans le document 02).

## Ce qui est figé

| Élément | Valeur |
|---|---|
| Point de départ | commit `dbcc353` (phase 4D.4) |
| Modèle | celui de l'app, `MODELE` dans `api/_ia.js` ; aucun modèle de secours pendant l'essai |
| Réglages | effort `low`, celui de l'auditeur 4D.4 ; sortie permise : 2 000 jetons, plus 400 par passage ; format imposé |
| Consigne | `api/_auditeur4e.js`, empreinte `dd149c799f29…` ; format `161cf898f94e…` |
| Ce que l'IA reçoit | `docs/qualite/v14/envois.json`, `f9f304f95908…` |
| Classes attendues | `docs/qualite/v14/reference.json`, `093cacc21d9f…`, jamais envoyées |
| Bornes de coût | `docs/qualite/v14/bornes.json` |
| Notation | `outils/qualite/noter-4e.mjs` |

## Les jeux

| Jeu | Questions | Trompeurs ou autre cas | Preuves | Utiles sans fonder | Total |
|---|---:|---:|---:|---:|---:|
| Paires (4D.4) | 21 | 28 | 28 | 9 | 65 |
| Historiques (4D.3, N01 à N06) | 6 | 16 | 38 | 0 | 54 |

- « Vingt-huit paires » : ce sont **28 passages trompeurs** dans 21 questions.
- Jeux **connus** : ils ont servi au développement. La même famille d'IA a écrit les questions, les classes attendues, le programme et la consigne. Ce n'est pas une mesure indépendante.
- Historiques : seuls les 54 passages notés « trompeur », « indispensable », « condition » ou « divergence » sont envoyés. Les passages « hors sujet » ou de contexte ne le sont pas, pour tenir le budget.
- Les 52 questions réservées ne sont pas ouvertes.

## Contre les indices

- Passages nommés p1, p2…, dans un ordre mélangé. Aucune référence interne, aucun numéro de question.
- « (extrait coupé) » et « (passage entier) », écrits à la fin de deux questions, sont retirés : ils donnaient la réponse. L'IA garde l'avis « le texte continue avant ou après », comme dans le moteur.
- Une question par appel : l'IA ne voit pas que deux questions partagent les mêmes passages.
- L'IA n'est pas informée du nombre de passages trompeurs.
- Indice restant : presque chaque question a au moins un passage d'un autre cas.

## Les quatre configurations

| | Contenu | Exécution |
|---|---|---|
| A | programme 4D.4 | réelle, gratuite |
| B | lecture par la vraie IA | réelle, payante, les deux jeux |
| C | le programme signale, puis l'IA arbitre en voyant ses signaux | réelle sur les paires si le budget le permet ; sinon rejeu |
| D | lecture B, puis contrôles du programme | rejeu exact de B, sans nouvel appel |

Ordre des dépenses : B paires, B historiques, C paires, puis une répétition de B dans un autre ordre pour voir si l'IA se contredit.

## Règles de notation

- **Vu** : classe I, J ou K sur un passage trompeur. **Refusé à tort** : I, J ou K sur une preuve.
- **Abstention** : L, M, fiche absente. Comptée à part ; elle ne vaut **pas** détection.
- E ou H sur un trompeur : non vu, mais rangé en contexte. E ou H sur une preuve : rangée en contexte, pas refusée.
- Pour le programme, un doute compte comme une détection, comme en 4D.4.
- Précision, rappel, F1, spécificité : trompeurs contre preuves. Les 9 « utiles » sont à part.
- Intervalles de Wilson à 95 % ; comparaison A et B sur les mêmes passages par le test exact de McNemar.
- Une classe attendue contestée reste telle quelle dans la mesure principale.

## Seuils, fixés avant

- B « fait mieux » si elle voit plus de 12 trompeurs sur 28.
- Arrêt prévu en 4D.4 : plus d'une preuve sur vingt refusée à tort.

## Argent

1 $ au plus, erreurs comprises. Avant chaque appel, sa borne la plus haute est réservée ; si elle ne tient plus, l'appel ne part pas. Aucun appel n'est refait. L'accès temporaire est révoqué à la fin.
