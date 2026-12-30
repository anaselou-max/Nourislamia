# 07 — L'état des 34 erreurs du vérificateur

**13 persistent**, dont 5 en partie. Parmi elles, 3 n'étaient plus là dans une vraie réponse, sans que le programme y soit pour quelque chose.

| Statut | Nombre |
|---|---|
| correction confirmée par rejeu | 10 |
| correction confirmée par essai réel | 6 |
| toujours présente | 13 |
| trace insuffisante | 5 |
| impossible à reproduire | 0 |
| validation humaine nécessaire | 0 |
| **Total** | **34** |

« Confirmée par essai réel » veut dire : la faute n'est pas revenue sur la même question. Cela ne prouve pas qu'elle ne reviendra jamais. Les 34 avis sont d'une IA ; aucun n'a de validation humaine. Cinq demandent en plus qu'une personne lise le texte religieux : E026, E037, E064, E065, E081.

| | Question | Erreur | Gravité | Statut | Preuve |
|---|---|---|---|---|---|
| E001 | R01, R04, R06, R09, R13 | « pas de référence » collé sous des phrases qui n'en avaient pas besoin | mineure | trace insuffisante | la trace de la V2 ne dit pas quelle source prouvait chaque phrase |
| E008 | R05 | réponse entière effacée | majeure | trace insuffisante | trace incomplète ; le programme garde maintenant l'aveu de limite au lieu de vider la réponse, mais retire la liste des livres conseillés |
| E010 | R07 | réponse entière effacée | majeure | trace insuffisante | trace incomplète ; au mieux, la réponse entière revient |
| E015 | R11 | réponse entière effacée | majeure | trace insuffisante | trace incomplète ; dans ce rejeu, la réponse sort encore vide |
| E019 | R14 | verset 16:43 mal placé | mineure | trace insuffisante | trace incomplète |
| E020 | R10 | le degré d'un hadith passe à un autre après un retrait | critique | correction confirmée par essai réel | absente en 2D et 3A |
| E021 | R12 | « je ne l'ai pas trouvé » s'applique au mauvais récit après un retrait | critique | correction confirmée par essai réel | absente en 3A, puis deux fois en 4D.3 (R12) |
| E024 | R04 | résumé final retiré ou abîmé | partielle | toujours présente | en partie : l'avis de Malik sur le rattrapage revient ; « lever le péché » et « devoir rattraper », distingués à la fin, reste refusé |
| E026 | R05 | définition juste retirée | partielle | toujours présente | « الصحيح لغيره » n'est écrit dans aucun de nos livres : le refus tient |
| E030 | R03 | nuance perdue | partielle | toujours présente | en partie : la nuance sur celui qui retarde volontairement revient ; l'autre reste refusée, ce qui se défend |
| E032 | R10 | nom d'al-Bukhari perdu | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E035 | R04 | avis d'ash-Shafi'i et d'Abu Hanifa retiré à tort | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E037 | R10 | phrase d'Ibn Rushd perdue | partielle | toujours présente | « mots introuvables dans la source citée » : le refus reste |
| E038 | R12 | récits pourtant signalés refusés à tort | partielle | correction confirmée par essai réel | 4D.3 : les deux réponses R12 gardent « d’autres récits existent dans al-Bukhari… » |
| E044 | B3 | argument chaféite retiré | partielle | toujours présente | en partie : le titre de l'argument revient ; son explication reste refusée |
| E048 | Q01 | réponse directe retirée | partielle | correction confirmée par essai réel | 4D.2 : réponse directe présente deux fois (Q01) |
| E050 | Q01 | réserve sur l'école malikite retirée | partielle | correction confirmée par essai réel | 4D.2 : réserve gardée (Q01) |
| E053 | Q02 | avertissement utile retiré | partielle | toujours présente | l'avertissement reste refusé, ce qui se défend |
| E060 | Q04 | réponse directe retirée | partielle | toujours présente | en partie : la phrase chaféite de l'autre brouillon est remise en tête ; la phrase hanafite et chaféite reste refusée |
| E064 | Q06 | déclaration du Prophète ﷺ retirée des moyens de connaître une abrogation | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E065 | Q06 | phrase niant un accord prise pour un consensus | mineure | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E067 | Q07 | règle pratique et réponse directe retirées | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E070 | Q08 | déduction finale et titre retirés | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E071 | Q09 | trois citations exactes et le modèle demandé retirés | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E075 | Q11 | phrase juste sur le nouvel avis retirée | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E076 | Q12 | réponse directe et déclaration du Prophète ﷺ retirées | partielle | toujours présente | le programme ne la corrige pas ; absente en 4C |
| E078 | Q13 | « non », exemple et question utile retirés | partielle | toujours présente | le programme ne la corrige pas ; absente en 4C |
| E080 | Q13 | avertissement inutile sur une phrase exacte | mineure | toujours présente | l'avertissement sur une limite est encore ajouté à une phrase exacte |
| E081 | Q14 | réponse directe retirée ou remplacée par « je n'ai pas trouvé » | partielle | toujours présente | 4D.3 : encore vue dans une des deux réponses Q14, et une réponse seulement prudente dans l’autre |
| E082 | Q15 | six avis d'écoles supprimés d'un coup | partielle | correction confirmée par essai réel | 4C, 4D.2 et 4D.3 : avis des écoles gardés (Q15) |
| E085 | Q15 | distinction d'ash-Shafi'i retirée | partielle | toujours présente | le programme ne la corrige pas ; absente en 4D.2 et 4D.3 : la distinction d’ash-Shafi‘i est gardée |
| E087 | Q16 | cas des sœurs retiré | partielle | correction confirmée par rejeu | rejeu sans IA, mêmes textes |
| E090 | Q18 | noms des deux livres, exemples et réserve retirés | partielle | toujours présente | en partie : les exemples et la réserve reviennent ; le titre d'un livre avec la date de mort de l'auteur reste refusé |
| E091 | Q19 | titre et constat honnête retirés | mineure | correction confirmée par rejeu | rejeu sans IA, mêmes textes |

## Erreurs nouvelles, vues pendant la 4D.3
| | Question | Erreur | État |
|---|---|---|---|
| N1 | Q15 B | sept questions au lecteur supprimées avec une phrase refusée ailleurs | corrigée, prouvée par un test seulement : la trace ne garde pas les liens donnés par la seconde lecture, le rejeu ne peut donc pas le montrer |
| N2 | Q15 B | la réponse directe, qui refusait seulement de généraliser, refusée | corrigée au rejeu, test écrit |
| N3 | Q14 A, R12 A | « Pour savoir si… : je n'ai pas trouvé… » à la place d'une phrase | consigne changée, **jamais essayée** |
| N4 | Q15 B | dix passages reçus des deux livres, aucun cité | ouverte |
| N5 | R12 | le récit où le Prophète ﷺ a bu debout n'est pas montré ; al-Bukhari 5615, 5617 et 1637 sont hors du choix contrôlé | ouverte |
| N6 | Q15 B | le contrôle a noté « réponse essentielle gardée » alors qu'elle était partie | ouverte ; sans effet dans ce cas depuis N2 |
