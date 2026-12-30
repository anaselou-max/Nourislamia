# 03 — Les 34 erreurs du vérificateur, rejouées
> 0 $. Les anciennes réponses de l'IA repassent dans le contrôle d'aujourd'hui, avec les mêmes sources. Lecture par une IA seule.

| Résultat | Erreurs |
|---|---|
| Corrigée hors ligne | 16 |
| Corrigée en partie | 5 |
| Pas corrigée | 6 |
| Pas corrigée par le programme, absente quand la vraie IA a répondu de nouveau | 2 |
| Non mesurable, trace trop ancienne | 5 |

**16 sur 34, soit 47 %** (16 sur 29 mesurables, 55 %). Ce n'est pas « 37 % des erreurs de l'app corrigées » : c'est 16 erreurs connues sur 93, soit 17 %.

## Laisse-t-il passer des fautes ?
- 58 refus notés en 4A. Les 35 injustes : 30 gardés aujourd'hui. Les 23 justes ou défendables : **les 23 restent refusés**.
- 2D, 3A et 3B : 23 phrases autrefois refusées sont gardées, 20 restent refusées, aucune n'a fait le chemin inverse.
- Phrases pièges écrites en 4C : une fausse passait encore, « ne permet pas d'ignorer l'avis majoritaire ». **Elle est refusée depuis la 4D.2.** Il reste deux défauts, dans l'autre sens : deux phrases justes refusées.
- Limite : ces phrases sont connues. Une faute d'une forme nouvelle peut passer. Garder plus de phrases n'est pas, en soi, un progrès.
- E085 : la 4D.1 la disait corrigée. **C'était faux**, elle reste refusée au rejeu ; la vraie IA l'a écrite autrement en 4D.2 et la distinction a été gardée.

## Le contrôle à quatre niveaux, écrit après les essais
| Niveau | Ce qu'il fait |
|---|---|
| 1. Preuve suffisante | garde la phrase et sa référence |
| 2. Information incomplète | nomme les mots à chercher, ne présente jamais la phrase comme définitive |
| 3. Incertitude | garde ce qui est sûr, dit la limite, propose une précision à demander |
| 4. Erreur démontrée | retire la partie fausse, garde les phrases indépendantes |

- `api/_quatre.js` classe ; **il ne lève aucun refus**. Les protections contre les citations inventées sont inchangées.
- Rejeu des 28 réponses de la 4A et de la 4C : textes **identiques** avec et sans. Donc aucune régression, mais **aucun gain démontré** non plus.
- En 4D.2, quatre avertissements de limite ont été affichés, dont trois inutiles : ces trois-là disparaissent avec le nouveau réglage.
- Une règle dont la condition a été retirée reçoit maintenant un avertissement : elle ne devient plus absolue en silence.
- Le programme ne sait pas couper une phrase en deux. Au niveau 3, sans correction de l'IA, la phrase entière part.
- La recherche complémentaire du niveau 2 est préparée, pas lancée : elle demanderait un appel de plus.
- **Jamais essayé avec la vraie IA.** Retour en arrière : `NOUR_CONTROLE=4c`.

## Erreur par erreur
Phrases, preuves, ancienne et nouvelle décision : `docs/qualite/v11/rejeu-phrases.json`.

| Erreur | Question | Ce qui n’allait pas | Aujourd’hui | Constat | Effet sur le sens | Risque restant |
|---|---|---|---|---|---|---|
| E001 | R01, R04, R06, R09, R13 | « pas de référence » collé sous des phrases qui n'en avaient pas besoin | **non mesurable** | la trace de la V2 ne dit pas quelle source prouvait chaque phrase | inconnu | à revoir sur une nouvelle réponse |
| E008 | R05 | réponse entière effacée | **non mesurable** | trace incomplète ; le programme garde maintenant l'aveu de limite au lieu de vider la réponse, mais retire la liste des livres conseillés | la définition demandée reste absente | réponse pauvre |
| E010 | R07 | réponse entière effacée | **non mesurable** | trace incomplète ; au mieux, la réponse entière revient | favorable si les phrases sont prouvées | non démontré |
| E015 | R11 | réponse entière effacée | **non mesurable** | trace incomplète ; dans ce rejeu, la réponse sort encore vide | aucun gain vu | réponse vide possible |
| E019 | R14 | verset 16:43 mal placé | **non mesurable** | trace incomplète | inconnu | faible |
| E020 | R10 | le degré d'un hadith passe à un autre après un retrait | **corrigée hors ligne** | la phrase qui dépendait de la phrase retirée part avec elle | le jugement ne passe plus à un autre récit | un lien entre deux phrases peut ne pas être vu |
| E021 | R12 | « je ne l'ai pas trouvé » s'applique au mauvais récit après un retrait | **corrigée hors ligne** | la phrase qui dépendait de la phrase retirée part avec elle | le jugement ne passe plus à un autre récit | un lien entre deux phrases peut ne pas être vu |
| E024 | R04 | résumé final retiré ou abîmé | **corrigée en partie hors ligne** | l'avis de Malik sur le rattrapage revient ; « lever le péché » et « devoir rattraper », distingués à la fin, reste refusé | la divergence est de nouveau dite | résumé encore incomplet |
| E026 | R05 | définition juste retirée | **pas corrigée** | « الصحيح لغيره » n'est écrit dans aucun de nos livres : le refus tient | définition absente | demande une source |
| E030 | R03 | nuance perdue | **corrigée en partie hors ligne** | la nuance sur celui qui retarde volontairement revient ; l'autre reste refusée, ce qui se défend | nuance rétablie | faible |
| E032 | R10 | nom d'al-Bukhari perdu | **corrigée hors ligne** | le nom d'al-Bukhari est dans le passage montré d'Ibn Kathir : la phrase est gardée | attribution rétablie | faible |
| E035 | R04 | avis d'ash-Shafi'i et d'Abu Hanifa retiré à tort | **corrigée hors ligne** | l'avis de Malik et la discussion d'Ibn Rushd reviennent avec leur titre | divergence rétablie | faible |
| E037 | R10 | phrase d'Ibn Rushd perdue | **pas corrigée** | « mots introuvables dans la source citée » : le refus reste | une précision utile manque | identique |
| E038 | R12 | récits pourtant signalés refusés à tort | **corrigée hors ligne** | les récits signalés par le programme sont reconnus | limite honnête rétablie | le texte des récits reste fermé |
| E044 | B3 | argument chaféite retiré | **corrigée en partie hors ligne** | le titre de l'argument revient ; son explication reste refusée | argument encore incomplet | identique |
| E048 | Q01 | réponse directe retirée | **corrigée hors ligne** | la réponse directe de 4C revient ; en 4A, trois phrases justes restent refusées | réponse directe rétablie | dépend de la façon dont elle est écrite |
| E050 | Q01 | réserve sur l'école malikite retirée | **corrigée hors ligne** | « ne suffit pas à établir la position » est lue comme une prudence | réserve rétablie | la phrase piège est refusée depuis la 4D.2 |
| E053 | Q02 | avertissement utile retiré | **pas corrigée** | l'avertissement reste refusé, ce qui se défend | nuance absente | faible |
| E060 | Q04 | réponse directe retirée | **corrigée en partie hors ligne** | la phrase chaféite de l'autre brouillon est remise en tête ; la phrase hanafite et chaféite reste refusée | réponse directe pour une seule école | le lecteur peut croire que cet avis est le seul |
| E064 | Q06 | déclaration du Prophète ﷺ retirée des moyens de connaître une abrogation | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E065 | Q06 | phrase niant un accord prise pour un consensus | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E067 | Q07 | règle pratique et réponse directe retirées | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E070 | Q08 | déduction finale et titre retirés | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E071 | Q09 | trois citations exactes et le modèle demandé retirés | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E075 | Q11 | phrase juste sur le nouvel avis retirée | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E076 | Q12 | réponse directe et déclaration du Prophète ﷺ retirées | **pas corrigée par le programme, absente avec la vraie IA en 4C** | le même texte serait encore refusé ; l'IA a écrit autrement en 4C | aucun gain dû au programme | peut revenir |
| E078 | Q13 | « non », exemple et question utile retirés | **pas corrigée par le programme, absente avec la vraie IA en 4C** | le même texte serait encore refusé ; l'IA a écrit autrement en 4C | aucun gain dû au programme | peut revenir |
| E080 | Q13 | avertissement inutile sur une phrase exacte | **pas corrigée** | l'avertissement sur une limite est encore ajouté à une phrase exacte | prudence inutile | avertissements répétés |
| E081 | Q14 | réponse directe retirée ou remplacée par « je n'ai pas trouvé » | **pas corrigée** | la réponse directe reste « je n'ai pas trouvé de règle » | réponse directe absente | identique |
| E082 | Q15 | six avis d'écoles supprimés d'un coup | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E085 | Q15 | distinction d'ash-Shafi'i retirée | **pas corrigée** | la distinction d'ash-Shafi'i reste refusée ; la 4D.1 la disait corrigée : c'était faux | distinction absente | identique |
| E087 | Q16 | cas des sœurs retiré | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
| E090 | Q18 | noms des deux livres, exemples et réserve retirés | **corrigée en partie hors ligne** | les exemples et la réserve reviennent ; le titre d'un livre avec la date de mort de l'auteur reste refusé | presque rétabli | faible |
| E091 | Q19 | titre et constat honnête retirés | **corrigée hors ligne** | les phrases retirées à tort reviennent ; celles retirées à raison restent refusées | sens rétabli | lecture par une IA seulement |
