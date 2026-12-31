# 01 — Les 47 ouvrages, un par un
> Lu dans le code et dans les traces des essais, par programme (`outils/qualite/livres-4d2.mjs`). Aucune édition imprimée n'a été comparée. Aucun livre ouvert avant la campagne payante.

| | Nombre |
|---|---|
| Livres avec un texte dans l'app | 47 |
| Complets / partiels | 32 / 15 |
| Indexés dans le moteur | 7 |
| Aux droits « oui » pour l'IA | 46 (al-Mukhtasar est « à confirmer ») |
| **Que le moteur peut donner à l'IA, en version d'essai** | **15** |
| Que le site en ligne peut donner à l'IA | 9 |
| Possédés, autorisés, jamais reliés | 31, dont 20 complets |

« Reçu » et « Cité » comptent des réponses, sur tous les essais enregistrés, les huit de la 4D.2 comprises. Édition, campagne par campagne, parties absentes : `docs/qualite/v11/livres.csv`.

- Les six recueils de hadiths ne sont pas cherchés en entier : l'IA reçoit un **choix contrôlé** (Bukhari 1 106 hadiths, Muslim 1 226, Abu Dawud 602, Tirmidhi 642, an-Nasa'i 991, Ibn Majah 854).
- As-Sa'di et Ibn Kathir s'ouvrent par le verset, jamais par une recherche de mots.
- Al-Mughni, al-Mabsut et al-Umm s'ouvrent si la question compare des avis ou si le plan les nomme.

| Livre | Texte | Index du moteur | Le plan peut le nommer | Droit IA | Donné à l’IA en essai | Reçu | Cité | Ce qui bloque |
|---|---|---|---|---|---|---|---|---|
| صحيح البخاري (`bukhari`) | complet | choix contrôlé | non | oui | oui | 74 | 21 | partiel : 1106 textes transmissibles seulement |
| صحيح مسلم (`muslim`) | complet | choix contrôlé | non | oui | oui | 72 | 33 | partiel : 1226 textes transmissibles seulement |
| سنن أبي داود (`abudawud`) | complet | choix contrôlé | non | oui | oui | 49 | 10 | partiel : 602 textes transmissibles seulement |
| جامع الترمذي (`tirmidhi`) | partiel | choix contrôlé | non | oui | oui | 54 | 8 | partiel : 642 textes transmissibles seulement |
| سنن النسائي (`nasai`) | complet | choix contrôlé | non | oui | oui | 60 | 7 | partiel : 991 textes transmissibles seulement |
| سنن ابن ماجه (`ibnmajah`) | complet | choix contrôlé | non | oui | oui | 60 | 6 | partiel : 854 textes transmissibles seulement |
| موطأ مالك (`malik`) | complet | oui | oui | oui | oui | 41 | 16 | aucun en version d’essai |
| رياض الصالحين (`riyad`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الأدب المفرد (`adab`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الشمائل المحمدية (`shamail`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الأربعون النووية (`nawawi`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| بلوغ المرام (`bulugh`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| المختصر في التفسير (`mukhtasar`) | complet | non | non | à confirmer | non | 3 | 3 | juridique : droit de transmission à confirmer |
| التفسير الميسر (`muyassar`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| تفسير السعدي (`sadi`) | partiel | non | non | oui | oui | 59 | 29 | aucun en version d’essai |
| تفسير ابن كثير (`ibnkathir`) | partiel | non | non | oui | oui | 58 | 16 | aucun en version d’essai |
| تفسير الطبري (`tabari`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| تفسير البغوي (`baghawi`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| نخبة الفكر في مصطلح أهل الأثر (`nukhba`) | complet | oui | oui | oui | oui | 18 | 11 | aucun en version d’essai |
| معرفة أنواع علوم الحديث (`ibnsalah`) | complet | oui | oui | oui | oui | 32 | 16 | aucun en version d’essai |
| العقيدة الطحاوية (`tahawiyya`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| العقيدة الواسطية (`wasitiyya`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الطب النبوي (`tibb`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| المغني (`mughni`) | partiel | oui | oui | oui | oui | 25 | 17 | aucun en version d’essai |
| المبسوط (`mabsut`) | complet | oui | oui | oui | oui | 23 | 14 | aucun en version d’essai |
| الأم (`umm`) | complet | oui | oui | oui | oui | 25 | 19 | aucun en version d’essai |
| بداية المجتهد ونهاية المقتصد (`bidayamujtahid`) | complet | oui | oui | oui | oui | 57 | 47 | aucun en version d’essai |
| المحلى بالآثار (`muhalla`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| إعلام الموقعين عن رب العالمين (`ilam`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| زاد المعاد في هدي خير العباد (`zadmaad`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| مجموع الفتاوى (`fatawa`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| مسند الإمام أحمد بن حنبل (`ahmad`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| البداية والنهاية (`bidaya`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الجامع لأحكام القرآن (`qurtubi`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| إحياء علوم الدين (`ihya`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| تقريب التهذيب (`taqrib`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| سنن الدارمي (`darimi`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| صحيح ابن خزيمة (`ibnkhuzayma`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| صحيح ابن حبان (`ibnhibban`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| المصنف (`abdrazzaq`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| قصص الأنبياء (`qisas`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الرسالة (`risalashafii`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| الموافقات في أصول الشريعة (`muwafaqat`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| كتاب التوحيد (`tawhid`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| لمعة الاعتقاد (`luma`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| شرح أصول اعتقاد أهل السنة والجماعة (`lalikai`) | partiel | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
| شرح السنة (`barbahari`) | complet | non | non | oui | non | 0 | 0 | technique : jamais relié au moteur, sans interdit de droit |
