# 05 — Les 27 preuves écartées, une par une

*Mesuré* : 27 pages attendues sur 88 passent sous le seuil de pertinence (.42) dans le jeu de contrôle. Liste refaite par `node outils/qualite/ecartees.mjs`.
*Évalué par IA* : l'importance et les risques ci-dessous. *En attente d'une validation humaine* : tout ce qui touche au sens d'un texte. Les pages « attendues » ont elles-mêmes été choisies par une IA.

## Ce que l'on voit

- **13 pages sont de vrais manques**, 5 sont utiles, 9 sont de simples compléments : une autre page gardée dit déjà l'essentiel.
- **6 pages sont décisives.** Sans elles, la réponse peut être fausse par omission.
- **Deux questions perdent toutes leurs pages** : p12 (chaîne authentique et texte) et p32 (toucher une femme et ablutions). Pour p32, les bonnes pages étaient deuxième et troisième du classement : le seuil les a retirées, pas la recherche.
- Une seule question concentre près du tiers des pertes : p26, la distance du raccourcissement, 8 pages.

## Pourquoi elles tombent

| Cause | Pages |
|---|---|
| Le livre dit la chose autrement (« quatre barid » pour « distance », « zakat » pour « aumône », « nuits » pour « jours ») | 13 |
| Une particule collée n'est pas séparée : « بلمس » n'est pas ramené à « لمس » (défaut du programme) | 4 |
| Page très courte, ou définition noyée dans un passage long | 5 |
| Autre mot de la question absent du passage | 5 |

## Le tableau

« Exception », « Divergence » : la page en porte une que la réponse ignorerait. « Conclusion » : risque d'une conclusion fausse ou trop sûre sans cette page.

| N° | Question | Page | Score | Rang | Motif | Ce que dit la page | Importance | Exception | Divergence | Conclusion | Bilan |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | تعريف الحديث الشاذ عند الشافعي | nukhba/4 | 0.38 | 35 | passage court ou mot isolé : تعريف الحديث الشافعي absent | définit le hadith isolé (shadh) comme l’opposé du retenu ; ne parle pas d’ash-Shafi’i | moyenne | non | non | faible | complément |
| 2 | حد الحديث الحسن | nukhba/3 | 0.35 | 151 | passage court ou mot isolé : حد الحديث absent | donne la définition la plus courte du bon par lui-même ; le mot est vers la fin d’un passage long | forte | non | non | moyen | utile |
| 3 | الصحيح لغيره والصحيح لذاته | ibnsalah/33 | 0.15 | 98 | passage court ou mot isolé : لغيره لذاته absent | dit comment le bon monte à l’authentique par plusieurs voies : c’est la moitié de la question | forte | non | non | moyen | manque réel |
| 4 | هل صحة الإسناد تقتضي صحة المتن | ibnsalah/37 | 0.39 | 27 | mots absents : تقتضي المتن | dit qu’une chaîne peut être authentique sans que le hadith le soit (isolé ou défectueux) : seule page attendue, aucune autre gardée | décisive | oui | non | élevé | manque réel |
| 5 | الحديث المعلول والعلة القادحة | nukhba/11 | 0.13 | 81 | passage court ou mot isolé : الحديث والعلة القادحة absent | définition en une ligne du hadith défectueux ; deux pages plus complètes sont gardées | moyenne | non | non | faible | complément |
| 6 | المسافة التي تقصر فيها الصلاة | bidayamujtahid/2:135 | 0.37 | 12 | « مسافة » absent : le texte parle de barid ou de jours | avis d’Abu Hanifa (trois jours) et des littéralistes, et cause du désaccord : sans elle, la réponse ne montre qu’une partie des écoles | décisive | oui | oui | élevé | manque réel |
| 7 | المسافة التي تقصر فيها الصلاة | bidayamujtahid/2:136 | 0.28 | 72 | « مسافة » absent : le texte parle de barid ou de jours | cause du désaccord entre ceux qui retiennent la peine, et type de voyage permis | forte | oui | oui | moyen | manque réel |
| 8 | المسافة التي تقصر فيها الصلاة | malik/340 | 0.31 | 26 | « مسافة » absent : le texte parle de barid ou de jours | un acte d’Ibn ‘Umar vers Rim | faible | non | non | faible | complément |
| 9 | المسافة التي تقصر فيها الصلاة | malik/341 | 0.31 | 28 | « مسافة » absent : le texte parle de barid ou de jours | un acte d’Ibn ‘Umar vers Dhat an-Nusub | faible | non | non | faible | complément |
| 10 | المسافة التي تقصر فيها الصلاة | malik/342 | 0.31 | 21 | « مسافة » absent : le texte parle de barid ou de jours | un acte d’Ibn ‘Umar vers Khaybar | faible | non | non | faible | complément |
| 11 | المسافة التي تقصر فيها الصلاة | malik/343 | 0.31 | 27 | « مسافة » absent : le texte parle de barid ou de jours | Ibn ‘Umar raccourcit pour une journée entière de marche | moyenne | non | non | faible | complément |
| 12 | المسافة التي تقصر فيها الصلاة | malik/344 | 0.31 | 22 | « مسافة » absent : le texte parle de barid ou de jours | Ibn ‘Umar ne raccourcit pas pour un barid : c’est la limite basse | moyenne | oui | non | moyen | utile |
| 13 | المسافة التي تقصر فيها الصلاة | malik/345 | 0.40 | 9 | « مسافة » absent : le texte parle de barid ou de jours | la parole même de Malik : quatre barid. Écartée à .40 pour un seuil de .42 | décisive | non | oui | élevé | manque réel |
| 14 | المسافر ينوي الإقامة أربعة أيام | malik/348 | 0.36 | 8 | « ينوي » et « أيام » absents : le texte dit « أجمع » et « ليال » | Sa‘id ibn al-Musayyib : quatre nuits décidées, prière complète ; base du chiffre demandé | forte | non | oui | moyen | manque réel |
| 15 | المسافر ينوي الإقامة أربعة أيام | bidayamujtahid/2:138 | 0.26 | 16 | « ينوي » et « أيام » absents : le texte dit « أجمع » et « ليال » | dit que le texte ne fixe rien et pourquoi les savants divergent ; sans elle, « quatre jours » paraît certain | forte | non | oui | élevé | manque réel |
| 16 | نقض الوضوء بلمس المرأة | bidayamujtahid/1:58 | 0.38 | 2 | particule collée (بلمس n’est pas ramené à لمس) | la page principale sur le toucher et les ablutions, avec les écoles. Deuxième du classement, mais sous le seuil | décisive | oui | oui | élevé | manque réel |
| 17 | نقض الوضوء بلمس المرأة | bidayamujtahid/1:59 | 0.36 | 3 | particule collée (بلمس n’est pas ramené à لمس) | cause du désaccord : le sens du mot « toucher » dans le verset | décisive | oui | oui | élevé | manque réel |
| 18 | نقض الوضوء بلمس المرأة | malik/96 | 0.23 | 28 | particule collée, et « جسها » non relié | parole d’Ibn ‘Umar : le baiser et le toucher demandent l’ablution | forte | non | oui | moyen | manque réel |
| 19 | نقض الوضوء بلمس المرأة | bidayamujtahid/1:60 | 0.33 | 15 | particule collée (بلمس n’est pas ramené à لمس) | position personnelle d’Ibn Rushd, à ne pas confondre avec celle d’une école | forte | non | oui | moyen | utile |
| 20 | الوضوء من النوم | malik/41 | 0.22 | 113 | mots absents : النوم | Ibn ‘Umar dormait assis sans refaire l’ablution : un cas particulier | moyenne | oui | non | moyen | utile |
| 21 | مقدار نصاب الذهب في الزكاة | malik/587 | 0.39 | 53 | mots absents : مقدار نصاب | parole de Malik : vingt dinars au poids insuffisant | moyenne | oui | non | moyen | utile |
| 22 | مقدار صدقة الفطر | malik/629 | 0.36 | 48 | « صدقة » cherché, « زكاة » écrit | le récit d’Ibn ‘Umar qui fixe un sa‘ : c’est la preuve même de la mesure | décisive | non | non | élevé | manque réel |
| 23 | مقدار صدقة الفطر | malik/630 | 0.36 | 54 | « صدقة » cherché, « زكاة » écrit | le récit d’Abu Sa‘id, avec d’autres aliments | forte | non | oui | moyen | manque réel |
| 24 | مقدار صدقة الفطر | bidayamujtahid/4:63 | 0.36 | 19 | « صدقة » cherché, « زكاة » écrit | statut de cette aumône et désaccord ; cite le récit du sa‘ en passant | moyenne | non | oui | moyen | complément |
| 25 | كيفية التيمم وعدد الضربات | malik/123 | 0.41 | 3 | mots absents : كيفية وعدد | avis de Malik : deux frappes, jusqu’aux coudes. Écartée à .41 | forte | non | oui | moyen | manque réel |
| 26 | هل يشترط الولي في عقد الزواج | malik/1098 | 0.25 | 66 | mots absents : يشترط عقد | parole de ‘Umar sur la permission du tuteur ; deux pages du même sujet sont gardées | moyenne | oui | non | faible | complément |
| 27 | اللعب بالنرد والشطرنج | malik/1757 | 0.19 | 7 | passage court ou mot isolé : اللعب والشطرنج absent | ‘A’isha et le jeu de nard ; deux récits plus directs sont gardés | faible | non | non | faible | complément |

Une 28e page, `hors liste`, n'est jamais remontée du tout : elle n'entre pas dans les 60 premières de son livre.

## Ce qui les ramène

Comparé gratuitement avec `node outils/qualite/strategies.mjs`. Seuils choisis sur le jeu de réglage. **Limite** : ces 27 pages ont été lues avant d'écrire les stratégies 6 à 8 ; leur gain sur le jeu de contrôle n'est donc plus une preuve indépendante.

| Façon de chercher | Réglage : preuves gardées | Réglage : hors sujet | Contrôle : rappel@10 | précision@5 | MRR | preuves gardées | hors sujet | sans résultat à tort |
|---|---|---|---|---|---|---|---|---|
| 0. V3 figée, seuil .42 | 67/86 | 0/13 | 0,665 | 0,408 | 0,705 | 61/89 | 1/12 | 1/32 |
| 1. sans seuil | 82/86 | 13/13 | 0,720 | 0,325 | 0,722 | 88/89 | 12/12 | 0/32 |
| 2. seuil .36 partout | 72/86 | 1/13 | 0,692 | 0,365 | 0,722 | 71/89 | 1/12 | 0/32 |
| 3. seuil par discipline (.34 hadith, .42 droit) | 67/86 | 0/13 | 0,665 | 0,361 | 0,707 | 64/89 | 1/12 | 1/32 |
| 4. pages voisines d’une page sûre (≥ .28 si une page ≥ .55 dans le chapitre) | 70/86 | 0/13 | 0,672 | 0,379 | 0,705 | 64/89 | 1/12 | 1/32 |
| 5. seconde recherche si rien (≥ .34, 3 pages, dites « faibles ») | 67/86 | 1/13 | 0,680 | 0,429 | 0,721 | 63/89 | 1/12 | 0/32 |
| 6. particules collées (بلمس → لمس) | 67/86 | 0/13 | 0,704 | 0,420 | 0,737 | 65/89 | 1/12 | 0/32 |
| 7. = 6 + familles de mots | 70/86 | 0/13 | 0,735 | 0,438 | 0,734 | 76/89 | 1/12 | 0/32 |
| 8. = 7 + pages voisines | 73/86 | 0/13 | 0,745 | 0,403 | 0,734 | 79/89 | 1/12 | 0/32 |
| e5-small, sans seuil | 56/86 | 13/13 | 0,316 | 0,188 | 0,392 | 54/89 | 12/12 | 0/32 |
| e5-small, seuil 0.870 choisi sur le réglage | 14/86 | 0/13 | 0,129 | 0,198 | 0,230 | 16/89 | 1/12 | 11/32 |
| mots + e5-small (RRF), sans seuil | 82/86 | 13/13 | 0,549 | 0,319 | 0,610 | 89/89 | 12/12 | 0/32 |
| mots + e5-small (RRF), gardé si mots ≥ .42 ou sens ≥ 0.870 | 67/86 | 0/13 | 0,585 | 0,394 | 0,643 | 63/89 | 2/12 | 0/32 |
| stratégie 6 + e5-small (RRF), même filtre | 67/86 | 0/13 | 0,616 | 0,399 | 0,640 | 66/89 | 2/12 | 0/32 |
| e5-base, sans seuil | 49/86 | 13/13 | 0,376 | 0,169 | 0,430 | 52/89 | 12/12 | 0/32 |
| e5-base, seuil 0.845 choisi sur le réglage | 12/86 | 0/13 | 0,090 | 0,119 | 0,180 | 13/89 | 1/12 | 17/32 |
| mots + e5-base (RRF), sans seuil | 83/86 | 13/13 | 0,671 | 0,300 | 0,663 | 89/89 | 12/12 | 0/32 |
| mots + e5-base (RRF), gardé si mots ≥ .42 ou sens ≥ 0.845 | 67/86 | 0/13 | 0,634 | 0,344 | 0,649 | 62/89 | 2/12 | 1/32 |
| stratégie 6 + e5-base (RRF), même filtre | 67/86 | 0/13 | 0,673 | 0,380 | 0,672 | 66/89 | 2/12 | 0/32 |

*Mesuré.* Les lignes « e5 » sont de petits modèles de recherche par le sens, essayés sur cette machine (document 07).

## Ce que j'en conclus

- **Baisser ou retirer le seuil** ramène presque tout, mais aussi du hors sujet : sans seuil, les 12 questions hors sujet sur 12 reçoivent des pages.
- **Séparer les particules collées** (ligne 6) corrige un défaut du programme, pas un cas particulier, et n'ajoute aucun hors sujet. **C'est la seule stratégie mise en place**, après la campagne. Version retenue, un peu plus prudente que la ligne 6 : les mots dont la première lettre fait partie du mot sont protégés. Mesure refaite : 24 pages écartées au lieu de 27, rappel@10 de 0,665 à 0,688, précision@5 de 0,408 à 0,440, plus aucune question sans résultat à tort, hors sujet inchangé (1 sur 12).
- **Les familles de mots** (ligne 7) donnent le meilleur résultat, mais je les ai écrites après avoir lu les pages manquées : le gain est peut-être appris par cœur. **Non activées.** À mesurer sur des questions écrites par quelqu'un d'autre.
- **Les pages voisines** (ligne 8) ramènent encore 3 pages et baissent la précision. **Non activées.**

**Une limite que ce travail ne lève pas** : aucune de ces façons ne retrouve « distance » quand le livre dit « quatre barid », sauf si quelqu'un écrit ce lien. Il faut une liste de mots relue par un spécialiste.

