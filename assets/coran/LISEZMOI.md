# Texte, police et traductions du Coran

- **Texte arabe** : mushaf de Médine, lecture de Hafs, édition numérique du Complexe du Roi Fahd (UthmanicHafs 3.0), repris du paquet npm `@quran.ws/text` 0.1.0 (CC BY 4.0). Aucune lettre et aucun signe n'est modifié.
- **Police** `UthmanicHafs-v-3.0.ttf` : Complexe du Roi Fahd pour l'impression du Saint Coran. Usage et distribution libres ; vente et modification interdites. Le fichier est livré tel quel.
- **Traductions** : QuranEnc.com, reprises sans modification, avec leurs notes. Le nom du traducteur, la source et la version sont dans `index.json` et affichés sous chaque traduction, comme le demande QuranEnc.

| Dossier | Langue | Édition | Clé QuranEnc | Version |
| --- | --- | --- | --- | --- |
| `fr` | français | Rachid Maach | `french_rashid` | 1.0.6 |
| `en` | anglais | Saheeh International (Noor International Center) | `english_saheeh` | 1.1.2 |
| `ar` | arabe | At-Tafsir Al-Muyassar (Complexe du Roi Fahd), une explication simple | `arabic_moyassar` | 1.0.1 |
| `es` | espagnol | Muhammad Isa García | `spanish_garcia` | 1.0.3 |
| `pt` | portugais | Helmi Nasr (Rowwad Translation Center) | `portuguese_nasr` | 1.4.1 |
| `id` | indonésien | Kementerian Agama Republik Indonesia (Rowwad Translation Center) | `indonesian_affairs` | 1.0.1 |
| `ur` | ourdou | Muhammad Ibrahim Junagarhi (Rowwad Translation Center) | `urdu_junagarhi` | 1.1.3 |
| `bn` | bengali | Rowwad Translation Center | `bengali_rwwad` | 1.1.4 |
| `ha` | haoussa | Abubakar Mahmud Gumi (Rowwad Translation Center) | `hausa_gummi` | 1.2.3 |
| `hi` | hindi | Azizul Haq Al-Omari | `hindi_omari` | 1.1.5 |
| `tr` | turc | Ali Özek et al. (Rowwad Translation Center) | `turkish_shahin` | 1.0.1 |
| `fa` | persan | Rowwad Translation Center | `persian_ih` | 1.1.3 |
| `sw` | swahili | Rowwad Translation Center | `swahili_rwwad` | 1.0.6 |
| `nqo` | bambara en écriture n’ko | Baba Mamadi Jani | `ankobambara_dayyan` | 1.0.5 |
| `zh-Hans` | chinois simplifié | Muhammad Makin (Ma Jian), Muhammad Sulaiman et al. | `chinese_suliman` | 1.0.8 |
| `de` | allemand | Abdullah as-Samit (Frank Bubenheim), Nadim Elias | `german_bubenheim` | 1.1.6 |
| `nl` | néerlandais | Nederlands Islamitisch Centrum (Rowwad Translation Center) | `dutch_center` | 2.0.10 |

## Écoute
`voix.json`, écrit par `outils/coran/voix.mjs`, dit quel enregistrement va avec quelle édition et quelle version. Les fichiers restent chez leur éditeur : rien n'est copié. Une édition dont la version change perd son audio jusqu'au prochain contrôle.

| Lecture | Voix | Source | Fichiers trouvés le 25/12/2026 |
| --- | --- | --- | --- |
| Arabe | Mahmoud Khalil Al-Husary, murattal, Hafs (récitation 6 du catalogue) | Quran Foundation | 345 contrôlés sur 6 236 : début et fin de chaque sourate, et un verset sur cinquante |
| `fr`, `pt`, `nl`, `fa`, `zh-Hans` | Lecture publiée par QuranEnc ; lecteur non nommé, voix humaine ou non : non précisé par la source | QuranEnc.com | 6 236 sur 6 236 |
| `ur-jalandhari` | Shamshad Ali Khan | EveryAyah.com | 6 236 sur 6 236 |
| `en` | Ibrahim Walk | EveryAyah.com | 6 235 sur 6 236 ; 82:11 manque |

- La voix et le texte ont été comparés par un programme de transcription, sur 17 versets par langue (dont 1:1, 2:1, 9:1, 15:9 et 114:6). Français, anglais, portugais et néerlandais : même texte. Persan et chinois : concordants, mais le programme les entend moins bien ; 2:1 en persan n'a pas pu être comparé. Aucune personne n'a encore tout écouté.
- En chinois, le premier verset d'une sourate commence par une courte présentation de la sourate et la basmala. L'enregistrement anglais n'indique pas sa révision du texte.
- Ourdou : aucun enregistrement de Junagarhi, l'édition d'office. Ajout, à la demande du propriétaire, d'un second choix : la traduction de Fateh Muhammad Jalandhari (Quran Foundation, traduction 234), celle que lit Shamshad Ali Khan ; 20 versets comparés par le même programme : c'est bien ce texte, sauf en 1:1, où la voix dit la basmala avec une formule un peu différente (« شروع اللہ کے نام سے ») ; 2:1 et 20:1, trop courts, n'ont pas pu être comparés. Son texte n'est pas dans le dépôt, les conditions l'interdisent : l'app le demande page par page et ne l'enregistre pas. L'adresse sans compte utilisée ici (`api.quran.com`) est annoncée comme abandonnée ; avant ou peu après la mise en ligne, il faudra un compte développeur gratuit et un passage par notre serveur. Ce texte n'a pas de numéro de version et n'est jamais utilisé pour les citations et les PDF.
- Quran Foundation : écoute directe, récitateur et source nommés, jamais de copie sur un serveur plus d'une semaine.
- Sans enregistrement de l'édition affichée : es, id, ur (Junagarhi), bn, ha, hi, tr, sw, de, nqo. Le livre audio allemand d'IslamHouse (Nail ibn Radhan) est découpé par sourate, pas par verset, et sa révision n'est pas donnée. Une voix de synthèse demanderait un service vocal, sa clé, et l'écoute d'une personne compétente avant publication.

## Droits
QuranEnc autorise la reprise gratuite de ces éditions, à l'écran, au partage et dans un document, à cinq conditions que le site respecte : ne rien modifier, nommer le traducteur et QuranEnc.com, écrire le numéro de version, suivre les nouvelles versions, ne rien vendre autour du texte. Seules les éditions que QuranEnc propose elle-même au téléchargement sont reprises.

- **Consultation seulement** (éditions lisibles sur QuranEnc sans téléchargement proposé, donc droits non établis) : russe `russian_rwwad` et `russian_aboadel`, italien `italian_rwwad`. Le lecteur l'explique, donne le lien et laisse choisir une autre édition.
- **Malais** : aucune édition sur QuranEnc. La traduction officielle de Malaisie demande un accord écrit du ministère de l'Intérieur (KDN).
- **N'ko** : l'édition de Baba Mamadi Jani reste proposée, seulement si le lecteur la choisit. Bambara et soninké ne font plus partie des langues du site.
- **Chinois traditionnel** : aucune édition. Une conversion automatique de l'édition simplifiée ne serait pas une édition : elle n'est jamais proposée.

À l'écran seulement : le numéro que l'édition espagnole écrit devant chaque verset passe dans le médaillon, et un commentaire arabe commun à plusieurs versets est écrit une seule fois, avec tous leurs numéros. Un signe comme « ! » ou « : » ne passe jamais seul à la ligne. L'édition ourdoue écrit certaines lettres sous leur forme déjà liée (« ﻻ », « ﻇ ») : elles sont affichées avec les lettres ordinaires, pour être lues, copiées et cherchées comme les autres. Les mots, eux, ne changent pas.

## Contrôles
- 114 sourates, 6 236 versets, 604 pages de 15 lignes, 30 parties ; chaque page commence et finit avec un verset.
- Texte arabe comparé, verset par verset, à deux autres éditions. quran.com : 322 604 lettres identiques, une seule graphie de signe diffère (17:7). QuranEnc : aucune lettre et aucun signe de différence ; ce contrôle est refait à chaque reprise d'une traduction, qui est refusée si un seul verset diffère.
- Chaque traduction a ses 6 236 versets, sans vide ni caractère abîmé.
- `index.json` contient l'empreinte SHA-256 de chaque bloc. Le lecteur refuse d'afficher un bloc dont l'empreinte ne correspond pas.
- `node --test tests/coran.test.mjs` refait les contrôles qui ne demandent pas Internet.

Fabrication : `outils/coran/construire.mjs` (texte) et `outils/coran/traductions.mjs` (traductions).

## Mots suivis pendant la récitation

- Les minutages viennent de l'API publique de Quran Foundation (`api.quran.com`, récitation 6, Al-Husary), demandés verset par verset au moment de l'écoute. Ils ne sont jamais copiés dans ce dépôt.
- Contrôle du 26/12/2026 sur les 6 236 versets : pour 6 230, le compte des mots est celui de notre mushaf. Pour les six autres (2:181, 8:6, 12:1, 13:37, 15:1, 15:7), l'app n'éclaire aucun mot, seulement le verset entier. De même sans réseau ou si la réponse est mal formée, et sur le livre à plat (animations réduites, « Affichage léger »).
- L'exactitude du moment, mot par mot, dépend de cette source : seul le compte des mots a été contrôlé, aucune personne ne l'a écoutée.
