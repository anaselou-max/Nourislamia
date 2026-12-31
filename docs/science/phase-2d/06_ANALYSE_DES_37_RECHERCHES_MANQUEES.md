# 06 — Les 37 recherches manquées

Avant : 8 questions sur 45 trouvaient seules leur page. Chacune des 37 autres a été relue ; rang et score sont mesurés par `outils/qualite/manquees.mjs`.

**Après le dictionnaire : 43 sur 45.** Ces questions étaient connues en l'écrivant : ce chiffre montre que les causes sont réparées, pas la qualité sur une question nouvelle. Celle-ci est dans `09_RECHERCHE_MULTILINGUE.md`.

## Causes

| Cause | Questions |
|---|---|
| Autre cause | 7 |
| Synonymes manquants | 6 |
| Vocabulaire différent | 5 |
| Mauvais découpage | 5 |
| Question trop longue | 4 |
| Terme religieux spécialisé | 2 |
| Question indirecte | 2 |
| Passage mal classé | 2 |
| Racine arabe | 2 |
| Seuil et place | 1 |
| Seuil trop restrictif | 1 |

Causes proposées dans la demande et **non rencontrées** : traduction incorrecte (aucune traduction n'est faite sans IA), absence réelle de la preuve, livre indisponible, erreur dans la référence attendue. Pour 20 questions, la cause première est la même : aucun sujet reconnu, donc aucune recherche lancée.

## Une par une

« Rang » : meilleure place de la page attendue avec les anciennes recherches, score entre parenthèses (seuil : 0,42).

| N° | Question | Cause | Explication | Rang avant | Avant → après |
|---|---|---|---|---|---|
| t01 | Est-ce que le contact physique avec mon épouse invalide mes ablutions ? | Synonymes manquants | « contact physique », « épouse » et « invalide » inconnus ; seul « ablutions » restait, trop général | 7 (1) | 0/1 → 1/1 |
| t02 | À partir de combien de kilomètres ai-je le droit de diminuer mes prières ? | Vocabulaire différent | « kilomètres » et « diminuer » ne sont pas dans les livres, qui parlent de « barid » et de jours de marche | jamais | 0/1 → 1/1 |
| t03 | Une femme peut-elle se marier sans l'accord de son père ? | Vocabulaire différent | « accord de son père » pour le tuteur (wali) | jamais | 0/1 → 1/1 |
| t04 | Les invocations debout pendant la prière de l'aube, qu'en disent les savants ? | Terme religieux spécialisé | « invocations debout » pour le qunut | jamais | 0/1 → 1/1 |
| t05 | Qu'est-ce qu'un hadith qui a un défaut dissimulé ? | Terme religieux spécialisé | « défaut dissimulé » pour la 'illa | jamais | 0/1 → 1/1 |
| t06 | Jouer au backgammon, est-ce permis ? | Synonymes manquants | aucun sujet « backgammon » (nard) | jamais | 0/1 → 1/1 |
| t07 | jai manger sans faire exprè pendant le ramadan dois je refer mon jeune | Mauvais découpage | « sans faire exprè » non lu comme un oubli ; page au 8e rang | 8 (0,78) | 0/1 → 1/1 |
| t08 | le massh sur les chossettes sa dure combien de tps | Autre cause : faute de frappe | « massh sur les chossettes » | jamais | 0/1 → 1/1 |
| t10 | la prosternassion de l'oubli cest avant ou apres le salame | Autre cause : faute de frappe | « prosternassion » ; l'apostrophe de « l'oubli » cachait aussi le mot | jamais | 0/1 → 0/1 |
| t11 | fo il croisé les main dans la priere | Autre cause : faute de frappe | « fo il croisé les main » | jamais | 0/1 → 1/1 |
| t12 | divorse pendant les regle de la femme cest valable ? | Mauvais découpage | divorce reconnu, règles perdues par la faute ; page au 28e rang | 28 (1) | 0/1 → 1/1 |
| t13 | Je suis dans un train toute l'après-midi et je n'aurai pas de place pour prier, comment … | Question indirecte | le lecteur décrit un train sans place, sans nommer le regroupement des prières | jamais | 0/1 → 0/1 |
| t14 | Mon fils de 15 ans a bu un verre d'eau ce matin puis s'est rappelé qu'on était en Ramadan. | Question indirecte | « s'est rappelé » dit l'oubli sans le mot ; page au 8e rang | 8 (0,78) | 0/1 → 1/1 |
| t16 | Ma mère a des bracelets en or qu'elle porte tous les jours, doit-elle payer quelque chos… | Vocabulaire différent | « bracelets en or » et « payer » pour la zakat des bijoux | jamais | 0/1 → 1/1 |
| t17 | Mon chat a bu dans le seau que je réserve à mes ablutions. | Synonymes manquants | « chat » et « seau » inconnus | jamais | 0/1 → 1/1 |
| t18 | On m'envoie un hadith sur WhatsApp, on me dit qu'il est inventé mais que le message est … | Vocabulaire différent | « inventé » et « partager » pour un hadith forgé et sa transmission | jamais | 0/1 → 1/1 |
| t19 | Bonjour, je voudrais savoir une chose qui me préoccupe depuis longtemps. Je travaille da… | Question trop longue | raccourcir et séjour reconnus, mais la question du nombre de jours au 12e rang | 12 (0,93) | 0/1 → 1/1 |
| t20 | Salam, je m'assois souvent dans la mosquée avant la prière et comme je travaille de nuit… | Question trop longue | « m'assoupir » inconnu, noyé dans un récit | 8 (1) | 0/1 → 1/1 |
| t21 | Dans ma mosquée l'imam récite à voix haute la nuit et à voix basse à midi. Un frère m'a … | Question trop longue | « récitais pendant que l'imam » pour la lecture derrière l'imam | jamais | 0/1 → 1/1 |
| t22 | Ma tante m'a allaité quand j'étais bébé, d'après ma mère deux ou trois fois seulement, e… | Question trop longue | « m'a allaité » inconnu | jamais | 0/1 → 1/1 |
| t24 | dormir ablutions | Mauvais découpage | « dormir » ignoré parce que la phrase n'a pas de verbe ; page au 8e rang | 8 (1) | 0/1 → 1/1 |
| t26 | divorce règles | Mauvais découpage | « règles » ignoré sans « menstruelles » ; page au 28e rang | 28 (1) | 0/1 → 1/1 |
| t27 | mutawatir | Passage mal classé | page au 1er rang dans la Nukhba pour une des recherches, puis devancée par l'autre livre | 1 (1) | 0/1 → 1/1 |
| t28 | chien vaisselle | Synonymes manquants | « chien » et « vaisselle » inconnus | jamais | 0/1 → 1/1 |
| t30 | ziyadat ath-thiqa, elle est acceptée ? | Autre cause : translittération | « ziyadat ath-thiqa » | jamais | 0/1 → 1/1 |
| t31 | Que veut dire hadith mudtarib ? | Autre cause : translittération | « mudtarib » | jamais | 0/1 → 1/1 |
| t33 | al mash 3ala lkhoffayn ch7al dyal liyam | Autre cause : translittération | darija en chiffres : « 3ala lkhoffayn ch7al » | jamais | 0/1 → 1/1 |
| t34 | nikah al mut'a, halal ou haram ? | Autre cause : translittération | « nikah al mut'a », apostrophe comprise | jamais | 0/1 → 1/1 |
| t35 | Je pars à 200 km ce vendredi : est-ce que je raccourcis mes prières, et suis-je obligé d… | Seuil et place | la page de la distance était 3e ; deux places données à des pages voisines | 3 (0,93) ; 1 (1) | 1/2 → 2/2 |
| t36 | J'ai embrassé ma femme puis je me suis endormi, mes ablutions sont-elles encore valables ? | Seuil trop restrictif | « embrassé » reconnu, sommeil trop bas (0,47, 8e rang) | 3 (0,8) ; 8 (0,47) | 1/2 → 2/2 |
| t37 | Le sacrifice de l'Aïd est-il obligatoire et que se passe-t-il si on oublie de dire bismi… | Mauvais découpage | le bismillah du sacrifice n'avait pas de recherche | 1 (1) ; jamais | 1/2 → 2/2 |
| t39 | À partir de combien d'or je dois la zakat, et combien donner pour la zakat al-fitr ? | Synonymes manquants | « d'or » ignoré ; page au 12e rang | 12 (0,79) ; 1 (1) | 1/2 → 2/2 |
| t40 | هل مصافحة الزوجة أو مسها يبطل الطهارة | Racine arabe | « مصافحة » et « مس » au lieu de « لمس » | jamais | 0/1 → 1/1 |
| t41 | كم كيلومترا حتى يجوز لي قصر الصلاة | Vocabulaire différent | « كيلومتر » n'existe pas dans ces livres | 3 (0,93) | 0/1 → 1/1 |
| t42 | تزوجت بغير إذن أبيها فهل يصح الزواج | Racine arabe | « تزوجت بغير إذن أبيها » au lieu de « نكاح » et « ولي » | jamais | 0/1 → 1/1 |
| t43 | إذا كان السند صحيحا فهل يلزم أن يكون المتن صحيحا | Passage mal classé | sujet reconnu, page au 4e rang, juste après les places retenues | 4 (1) | 0/1 → 1/1 |
| t45 | شربت القطة من إناء الوضوء | Synonymes manquants | « القطة » au lieu de « الهرة » | jamais | 0/1 → 1/1 |

## Ce qui résiste

- **t10.** Encore manquée : les bonnes pages sont dans le même chapitre, mais d'autres pages de ce chapitre passent devant.
- **t13.** Encore manquée : le sujet est reconnu, la recherche arrive au début du chapitre du voyage, pas à la page du regroupement.
