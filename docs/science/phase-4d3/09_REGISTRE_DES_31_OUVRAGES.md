# 09 — Le registre des 31 ouvrages

**47 livres = 15 donnés à l'IA en essai + 31 possibles + 1 bloqué par son droit.** Le dernier est al-Mukhtasar : l'app l'affiche, mais son droit d'être donné à une IA reste « à confirmer ».

Zad al-Ma'ad et I'lam al-Muwaqqi'in restent dans les 31 : ils ne s'ouvrent qu'en essai privé.

| Groupe | Nombre |
|---|---|
| A hadith expliqué ou recueil de hadiths | 7 |
| B tafsir et sciences coraniques | 4 |
| C fiqh | 2 |
| D fondements du fiqh | 3 |
| F biographies | 1 |
| G histoire et sira | 5 |
| H éthique | 3 |
| I autres : croyance | 6 |

Éditions imprimées : **aucune identifiée** pour ces livres. Le classement, l'utilité, les risques et l'ordre sont l'avis d'une IA seule. Édition du fichier, licence et nombre de passages : `docs/qualite/v12/ouvrages-31.csv`.

| Priorité | Ouvrage | Auteur | Groupe | Complétude | Droit | Utilité | Risque | Questions |
|---|---|---|---|---|---|---|---|---|
| 1 | زاد المعاد في هدي خير العباد (`zadmaad`) | Ibn al-Qayyim | G | complet | oui | explique des récits qui semblent opposés, avec leur contexte | avis d’un auteur pris pour un consensus | R12, Q15 |
| 2 | الموافقات في أصول الشريعة (`muwafaqat`) | Ash-Shatibi | D | complet | oui | énonce la règle qui manque à Q14 : relier la fin du propos à son début (3:413) | finalité invoquée hors de ses conditions | Q14 |
| 3 | الرسالة (`risalashafii`) | Ash-Shafi'i | D | complet | oui | un chapitre entier sur le mot que son contexte éclaire (11:1, 11:2) | très technique ; exemple pris pour la règle | Q06, Q14 |
| 4 | إعلام الموقعين عن رب العالمين (`ilam`) | Ibn al-Qayyim | D | complet | oui | analyse de la vente de ce qu’on ne possède pas | raisonnement d’un auteur pris pour la règle de son école | Q15 |
| 5 | تفسير الطبري (`tabari`) | Muhammad ibn Jarir at-Tabari | B | incomplet : preface: 1 | oui | avis anciens sur le sens d’un verset et sur les circonstances | récits non jugés ; longs passages | Q14, Q06 |
| 6 | تفسير البغوي (`baghawi`) | Al-Husayn ibn Mas'ud al-Baghawi | B | incomplet : coupes: 4, preface: 1 | oui | circonstances et sens, passages courts | récits non jugés ; quatre passages coupés | Q14 |
| 7 | المحلى بالآثار (`muhalla`) | Ibn Hazm | C | complet | oui | avis hors des quatre écoles et leurs preuves | avis zahirite pris pour celui de la majorité | Q01, Q04, R12 |
| 8 | مجموع الفتاوى (`fatawa`) | Ibn Taymiyya | C | complet | oui | longues analyses de cas | 22 761 passages : fort risque de bruit ; avis d’un auteur | Q14, Q15 |
| 9 | المصنف (`abdrazzaq`) | Abd ar-Razzaq as-San'ani | A | incomplet : numeros: 6, fin: 1 | oui | avis anciens avec chaîne | chaîne non jugée ; fin absente | R12, Q04 |
| 10 | تقريب التهذيب (`taqrib`) | Ibn Hajar al-Asqalani | F | complet | oui | degré d’un narrateur, par un savant nommé | homonymes ; juger un hadith d’après un seul narrateur | questions sur une chaîne |
| après : demande un jugement par récit | مسند الإمام أحمد بن حنبل (`ahmad`) | Imam Ahmad ibn Hanbal | A | incomplet : numeros: 25 | oui | récits absents des six livres | authentique et faible mêlés, sans jugement | aucune |
| après : numérotation à autoriser | بلوغ المرام (`bulugh`) | Ibn Hajar al-'Asqalani | A | incomplet : numeros: 41 | oui | degré donné par Ibn Hajar pour une partie | 41 numéros absents ; notes à distinguer du texte | R12 |
| après | سنن الدارمي (`darimi`) | Ad-Darimi | A | complet | oui | récits et avis anciens | degré absent | aucune |
| après | صحيح ابن حبان (`ibnhibban`) | Ibn Hibban | A | incomplet : tomes: 53 | oui | titres qui concilient des récits | même risque ; 53 parties manquantes | R12 |
| après | صحيح ابن خزيمة (`ibnkhuzayma`) | Ibn Khuzayma | A | incomplet : numeros: 3, fin: 1 | oui | titres qui concilient des récits | figurer dans le livre pris pour un jugement unanime ; fin absente | R12 |
| inutile pour l’instant | الأربعون النووية (`nawawi`) | Yahya ibn Sharaf an-Nawawi | A | complet | oui | court et connu | déjà dans les six livres pour l’essentiel | aucune |
| bloqué par le droit | المختصر في التفسير (`mukhtasar`) | Centre Tafsir pour les études coraniques | B | complet | à confirmer | déjà affiché dans l’app | droit de le donner à une IA à confirmer | Q14 |
| après : apport faible | التفسير الميسر (`muyassar`) | Complexe du Roi Fahd | B | complet | oui | sens court et moderne | trop court pour une divergence | Q14 |
| après, quand il sera complet | الجامع لأحكام القرآن (`qurtubi`) | Al-Qurtubi | B | incomplet : tomes: 109 | oui | lien entre verset et fiqh | 109 parties manquantes : absence prise pour un silence | Q14 |
| après | البداية والنهاية (`bidaya`) | Ibn Kathir | G | complet | oui | faits et dates | récits faibles rapportés avec les autres | aucune |
| après | قصص الأنبياء (`qisas`) | Ibn Kathir | G | complet | oui | faits rapportés | récits d’origine biblique | aucune |
| après | الشمائل المحمدية (`shamail`) | Muhammad ibn 'Isa at-Tirmidhi | G | complet | oui | manière de boire, de manger, de se vêtir | description prise pour une obligation | R12 |
| non : risque de santé et double emploi | الطب النبوي (`tibb`) | Ibn al-Qayyim | G | complet | oui | partie de Zad al-Ma‘ad | pris pour un conseil médical | R12 |
| après | الأدب المفرد (`adab`) | Muhammad ibn Isma'il al-Bukhari | H | complet | oui | récits sur le comportement | degré absent | aucune |
| non sans contrôle des récits | إحياء علوم الدين (`ihya`) | Imam al-Ghazali | H | incomplet : tomes: 12 | oui | vocabulaire du cœur | récits faibles ; 12 parties manquantes | aucune |
| après | رياض الصالحين (`riyad`) | Yahya ibn Sharaf an-Nawawi | H | incomplet : preface: 1 | oui | sélection et versets par thème | choix d’un auteur pris pour une règle | aucune |
| non sans relecture | شرح السنة (`barbahari`) | Al-Barbahari | I | complet | oui | position d’un auteur | jugement appliqué à une personne | aucune |
| non sans relecture | شرح أصول اعتقاد أهل السنة والجماعة (`lalikai`) | Al-Lalika'i | I | incomplet : numeros: 34, fin: 1 | oui | avis anciens | récits non jugés ; 34 numéros et la fin absents | aucune |
| après, avec relecture | لمعة الاعتقاد (`luma`) | Ibn Qudama | I | complet | oui | formules de base | phrase sans explication | aucune |
| après, avec relecture | العقيدة الطحاوية (`tahawiyya`) | Imam at-Tahawi | I | complet | oui | formules de base | phrase sans explication | aucune |
| non sans relecture | كتاب التوحيد (`tawhid`) | Muhammad ibn Abd al-Wahhab | I | complet | oui | versets et récits par sujet | jugement appliqué à une personne | aucune |
| après, avec relecture | العقيدة الواسطية (`wasitiyya`) | Ibn Taymiyya | I | complet | oui | formules de base | phrase sans explication | aucune |
