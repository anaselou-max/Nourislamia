# Moteur de réponse V2 : essais et résultats (29 décembre 2026)

Tout ce qui suit est **développé et testé localement, sans vraie IA**. Rien n'a été validé par une personne qualifiée. Rien n'est en production.

## Ce que fait la V2
1. L'IA prépare la recherche, puis écrit la réponse. Rien n'est affiché.
2. Le programme découpe la réponse et refuse chaque phrase dont l'attribution n'a pas sa source : parole du Prophète ﷺ, verset, numéro, degré, savant, école, consensus, verdict personnel.
3. Une seconde lecture (autre consigne, sans la conversation) classe chaque affirmation et doit recopier les mots de la source. Le programme vérifie que ces mots y sont : l'accord de deux appels au même modèle ne suffit jamais.
4. Une seule correction, contrôlée de nouveau. Ce qui reste refusé est retiré, ou la réponse dit sa limite.
5. Si le contrôle échoue, rien n'est publié.

Statuts : directement justifiée, partiellement justifiée, interprétation documentée, divergence documentée, preuve insuffisante, contradictoire, non vérifiable.

## Le jeu de 208 questions
- `questions.json` : 156 questions de réglage. `reserve.json` : 52 questions réservées, choisies par leur rang avant tout essai.
- 16 catégories de 13, 20 langues ; chaque question a les champs demandés. `validation_humaine` vaut « aucune » partout.
- Écrites par une IA. Les preuves attendues existent dans nos textes ; aucun savant n'a dit que ce sont les bonnes.
- Le dépôt est public : le jeu réservé est lisible par tous. Il reste « réservé » par discipline, pas par secret.
- Pas de hadith célèbre et faux présenté comme jugé : les cas inventés pour l'essai le sont ouvertement (« fictif d'essai »).

## Résultats, sans vraie IA
| Essai | Avant | Après |
| --- | --- | --- |
| 14 cas trompeurs arrêtés | 0 | 14 |
| 34 variantes, plusieurs langues | non mesuré | 34 |
| 31 réponses justes laissées intactes | non mesuré | 31 |
| 239 fautes glissées dans les 156 questions, affichées | 239 | 0 |
| 80 fautes glissées dans les 52 réservées, affichées | 80 | 0 |
| Preuves attendues affichées (156 / 52) | 125 / 34 | 125 / 34 |

À lire avec prudence :
- Les 239 fautes viennent de cinq modèles de phrase, en trois langues. Le premier passage en laissait 58 ; deux failles ont été corrigées, puis le même jeu repassé. Le zéro prouve la correction, pas l'absence d'autres failles.
- Le jeu réservé a servi une fois, avec les mêmes modèles de phrase : c'est un contrôle de non-régression, pas une preuve indépendante.
- L'IA et le relecteur étaient fictifs. Rien ici ne mesure la justesse religieuse, la clarté, la durée ni le coût réels.

## Refaire les essais
```
node --test
git worktree add --detach ../avant 1174944
node outils/qualite/reference.mjs ../avant avant.json
node outils/qualite/comparer.mjs ../avant . comparaison.json            # gratuit
node outils/qualite/comparer.mjs ../avant . reserve.json --reserve      # gratuit, une seule fois par version
node outils/qualite/questions.mjs                                       # contrôle du jeu
```
Essai payant, seulement avec l'accord du propriétaire : `comparer.mjs --reel <adresse> <sortie.json> [en-tête] --accord-donne`.
Il écrit les réponses et laisse `jugement_humain` vide : une personne qualifiée le remplit.

## Protocole avec la vraie IA
1. 14 questions déjà posées le 26/12/2026, sur la version d'essai. Arrêt si une citation invalide s'affiche.
2. 156 questions de réglage. Corriger, puis ne plus toucher aux consignes.
3. 52 questions réservées, une seule fois.
4. Lecture par une personne qualifiée, sans lui dire quelle version a répondu.

## Coût prévu
Estimation, pas une mesure. Tarif du modèle actuel lu le 28/12/2026 : 2 $ le million de jetons en entrée, 10 $ en sortie. Entrées calculées d'après la longueur des consignes ; sorties supposées, réflexion comprise.

| | Appels | Coût estimé |
| --- | --- | --- |
| Question avant la V2 | 2 | 0,04 à 0,05 $ |
| Question V2 sans correction | 3 | 0,08 à 0,11 $ |
| Question V2 avec correction | 5 | 0,16 à 0,21 $ |
| Essai de 14 questions | | 1 à 3 $ |
| Essai des 208 questions (environ 240 messages) | | 20 à 50 $ |

Limites réglables : 5 appels, 150 000 jetons et 0,60 $ par question ; 60 $ par jour ; 600 $ par mois ; alertes à 50, 80 et 100 %.
**À décider avant la mise en ligne** : à ce coût, 60 $ peuvent être atteints avant les 500 questions du jour, et 600 $ avant la fin du mois. Tant que la migration 011 n'est pas appliquée, chaque serveur compte seul : la protection est partielle.

## Limites connues
- Une école ou un savant cité sans passage reçu est retiré. Les réponses de droit seront plus courtes tant que la phase 2 est éteinte : sur une vraie réponse du 26/12/2026 (les conditions du tayammum), 27 phrases sur 69 l'auraient été.
- L'attente s'allonge : la réponse s'affiche d'un seul coup, une fois contrôlée. Durée réelle inconnue.
- Une paraphrase trompeuse, sans attribution ni citation, dépend du second lecteur.
- Le programme reconnaît les attributions par des mots, dans 20 langues : des tournures lui échapperont, surtout en bengali, hindi, haoussa et chinois.
- Textes d'interface ajoutés dans 20 langues : écrits par IA, sans relecture humaine.
- L'explication des savants et les traductions de passages sont mesurées et plafonnées, mais ne passent pas par le vérificateur : elles gardent leurs contrôles d'avant.
