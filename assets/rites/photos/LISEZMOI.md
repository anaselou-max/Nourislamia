# Photographies des guides Hajj et Omra

Images composées avec Higgsfield (24/12/2026) d'après des photographies des lieux. Ce sont des illustrations réalistes, pas des reportages : les personnes n'existent pas.

- `<lieu>.webp` : image nette, 1500 px de large. `<lieu>-leger.webp` : aperçu de quelques ko, montré pendant le chargement.
- Ces fichiers restent 30 jours dans le navigateur : si une image change, changer aussi son nom.
- `miqat` et `depart` sont des vues aériennes schématiques : les distances ne sont pas à l'échelle.

## Inscriptions de la Kaaba
Un générateur d'images invente les lettres. Les broderies visibles (bandeau, cartouches, rideau de la porte) ont donc été reprises de vraies photographies et recalées sur l'image, sans être réécrites :

| Images | Photographie | Auteur | Licence |
|---|---|---|---|
| `seuil`, `arrivee` | [صحن الطواف خلال إحدى الصلوات في المسجد الحرام](https://commons.wikimedia.org/wiki/File:صحن_الطواف_خلال_إحدى_الصلوات_في_المسجد_الحرام.jpg) | Saudi Press Agency (SPA) | CC BY-SA 4.0 |
| `tawaf`, `maqam`, `ifada`, `adieu-nuit` | [الكعبة المشرفة في مكة](https://commons.wikimedia.org/wiki/File:الكعبة_المشرفة_في_مكة.jpg) | M sh شراونة محمد | CC BY-SA 4.0 |

## Photographies de référence
Elles ont guidé la composition des lieux (Wikimedia Commons, CC BY-SA 4.0 ; 3.0 aussi pour معتز توفيق اغبارية et Aiman titi) :
`Mas'aa2.jpg` (Tahir mq), `جبل الصفا في الحرم المكي.jpg` (M sh شراونة محمد), `Mina saudi.jpg`, `Jamaraat Bridge 2.jpg` et `Great Mosque of Mecca3.jpg` (saudipics), `Door of the Holy Kaaba and Maqam Ibrahim in the Grand Mosque, Makkah (2025).jpg` (Saudi Press Agency), `Maqam Ibrahim, Makkah.jpg` et `Hajr Ismail, Makkah.jpg` (معتز توفيق اغبارية), `AL Jamarat 26.JPG` (Aiman titi), `Ihrams for Ukra and Hajj.jpg` (Ashashyou).

Les images de ce dossier sont modifiées et partagées sous la même licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Les auteurs sont nommés dans l'app, sous « D'où viennent ces textes ? ».

## Relief
`assets/rites/relief/<photo>.webp` est la carte de profondeur de chaque image (clair : près ; sombre : loin), calculée par `outils/rites/relief.py` avec Depth Anything V2 Small (Apache 2.0). Elle reste elle aussi 30 jours dans le navigateur.
