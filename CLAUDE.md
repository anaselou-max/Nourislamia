# Mémoire du projet Nour Islamia

Lis ce fichier et `README.md` avant d'agir : la personne ne doit pas avoir à réexpliquer le projet.
Ce dépôt est **public** : n'écris jamais ici un secret, un email, une donnée personnelle ou un projet commercial non annoncé.

## Façon de travailler attendue
- Réponds en français, avec « tu », très court et sans jargon. Une seule question au maximum, seulement si c'est vraiment ambigu.
- Sois autonome : cherche dans le code et l'historique git avant de demander. Fais tous les tests toi-même.
- Pour un changement visible : montre un aperçu en image et une version d'essai privée de l'app, à ouvrir sur son téléphone, puis attends l'accord avant de fusionner et de mettre en ligne.
- Demande aussi l'accord avant de modifier la base en ligne ou de supprimer des données.
- Préserve à la lettre les textes, les diacritiques arabes, les références et les parcours existants.
- Les clés passent uniquement par un formulaire sécurisé, jamais par la conversation.
- Le résultat doit être professionnel et très simple pour le client : actions visibles, écrites en toutes lettres.

## État du projet
- En ligne : https://nimax-eight.vercel.app (projet Vercel `nimax`, non relié à GitHub : fusionner ne publie pas).
- Base : projet Supabase `nour-islamia`. Migrations 001 à 010 appliquées (006, prêches, 007, limites, et 008, mémorisation, le 26/12/2026 ; 009, livres, et 010, traductions, le 27/12/2026).
- Fait : comptes gratuits avec code par email, 40 questions par mois, icônes en céramique, logo officiel, PDF sous chaque réponse, dossiers et sous-dossiers, lecteur du Coran, guides de la Omra et du Hajj.
- Le compte garde les questions, pas les réponses. Une réponse reste sur l'appareil, avec sa langue : rouvrir la recherche la montre sans nouvel appel à l'IA. Une recherche ancienne, sans réponse gardée, remet la question dans le champ.
- Recherches récentes : une corbeille par recherche avec « Annuler » pendant 8 secondes, et « Tout supprimer » avec confirmation. Les recherches rangées dans un dossier y restent.
- Mis en ligne le 27/12/2026, avec son accord : erreurs fréquentes et écoles du Hajj, visite à 360°, QR, import, formation, rappels personnels, grammaire, racines, micro, confiance de la Qibla.
- Un sous-dossier ne contient que des recherches : un seul niveau, par choix de simplicité.
- Les fichiers SVG du logo sont des tracés refaits d'après des images ; les originaux n'ont pas été reçus. Celui de l'en-tête est écrit dans `index.html` pour s'afficher même si le réseau coupe. Polices et logo restent 30 jours dans le navigateur : si un de ces fichiers change, change aussi son nom.

## Réponses de Nour, sécurité, sans connexion
- Demande du 26/12/2026 : viser l'excellence, chaque progrès prouvé par un essai, sans rien retirer. Ne jamais prétendre dépasser une autre app ni se donner la note maximale sans preuve. Mis en ligne le 26/12/2026, avec son accord.
- Règle absolue, comme pour l'Espace Imam : dans une réponse, l'IA n'écrit ni hadith, ni chaîne, ni degré, ni référence. Elle pose `[[h:bukhari:1]]` et le serveur met le texte du recueil (`api/_preuves.js`). Le lien `sunnah.com` n'apparaît que sur un texte contrôlé : c'est le signe donné au lecteur. Un hadith absent du recueil n'est pas affiché, et la réponse le dit.
- Essai mesuré du 26/12/2026 : 14 questions, 22 hadiths et 25 versets affichés, aucun inventé ; bilan et limites dans `docs/qualite/`. Pour le refaire : `outils/qualite/essai.mjs`, avec une clé d'accès temporaire à la version d'essai, créée avec son accord puis supprimée.
- Un texte arabe long écrit par l'IA est retiré s'il n'est pas dans nos textes. Les paroles rituelles que tout le monde écrit sont dans `RITUELLES` : elles servent à reconnaître, jamais à afficher.
- Lien reçu par email : accepté seulement dans le navigateur qui l'a demandé (`lienRecu`, `account.js`), pour qu'un lien envoyé par un inconnu n'ouvre pas son compte à lui. Ne pas remettre `detectSessionInUrl`.
- Règles de sécurité du navigateur dans `vercel.json` ; leurs empreintes sont calculées par `construire.mjs`, à relancer après tout changement d'un script de `index.html`.
- `sw.js` : réseau d'abord, copie sinon. L'app s'installe ; le Coran (avec la traduction choisie) et les guides s'ouvrent sans connexion après une première ouverture. Jamais les réponses, le compte ni les voix.
- « Taille du texte » dans la colonne : trois tailles, gardées sur l'appareil. Une nouvelle taille de texte à lire s'écrit en `rem`, jamais en `px`.
- Clavier et lecteur d'écran : `fond()` (`index.html`) rend inactif ce qui est derrière une fiche ou la colonne, Échap recule d'un pas, l'arrivée d'une réponse est annoncée (`#annonce`). Aucun essai avec un vrai lecteur d'écran.
- `supabase/007_limites.sql` : place maximale par compte (2 000 recherches, 500 dossiers, 5 000 rangements, 300 prêches).

## Moteur de réponse V2 (branche `claude/amazing-albattani-0we3cs`, pas en ligne)
- Demande du 29/12/2026 : contrôler chaque affirmation religieuse avant de l'afficher. Aucune relecture qualifiée. Tout est dans `docs/qualite/v2/` : essais, coûts, données et droits, retour en arrière, phase 2.
- `api/_verifier.js` : le programme refuse une attribution sans source, un second lecteur doit recopier les mots de la source, une seule correction, sinon la phrase est retirée. Contrôle impossible : rien n'est publié. L'accord de deux appels au même modèle ne valide jamais seul. Commun à Nour et à l'Espace Imam.
- La réponse s'affiche d'un coup, une fois contrôlée ; l'attente ne montre que des étapes réelles.
- Mission scientifique (29/12/2026) : dix documents et le registre des 75 ouvrages dans `docs/science/` (`ouvrages.py` refait le registre). Souhait : une rigueur que des savants puissent examiner. Aucune validation humaine ; aucune université n'approuve l'app.
- 14 questions posées à la vraie IA, avec son accord (3 $ au plus, 2,84 $ comptés) : 6 réussies, 5 partielles, 3 effacées par un défaut du contrôle, corrigé depuis mais pas réessayé. Aucun hadith inventé. Pour 8 questions, la preuve était dans un livre que l'IA ne lit pas : la V3 les ouvre. `essai-payant.py` rend les livres lisibles à la version d'essai ; sans cela, l'essai se fait sans tafsir.
- V3 (29/12/2026, à sa demande, sans aucune dépense) : `NOUR_PHASE2=1`, en version d'essai seulement. L'IA y reçoit quatre livres de plus (Nukhba, Ibn as-Salah, Muwatta', Bidayat al-Mujtahid), par `api/_moteur.js`, `_question.js`, `_corpus.js`. Mesures, limites et retour en arrière : `docs/qualite/v3/README.md`.
- Phase 2C (30/12/2026, avec son accord, 2,67 $ dépensés) : 14 questions à la vraie V3, deux fautes critiques (R10, R12), car retirer une phrase changeait le sens de la suivante. Bilan : `docs/science/phase-2c/`.
- Phase 2D (30/12/2026, avec son accord, 1,3639 $ sur 2 $, budget clos) : six essais sur la version figée de la 2C. Les deux fautes critiques ne se sont pas reproduites ; R04 et R05 encore abîmées par le contrôle, dont 12 refus sur 24 étaient des erreurs. Corrigé ensuite ; ne pas mettre en ligne ni dire prêt. Bilan : `docs/science/phase-2d/README.md`.
- Ajouté en 2D, derrière `NOUR_PHASE2=1` : phrases liées entre elles et contrôle final (`_integrite.js`), dictionnaire de concepts (`_concepts.js` ; mots dans `outils/corpus/concepts/`, puis `node outils/corpus/concepts.mjs`). Correction ciblée au niveau 2 : `NOUR_CORRECTION=1`, éteinte, interdite en production sans son accord. Le contrôle corrigé est commun à Nour et à l'Espace Imam.
- Phase 3A (30/12/2026, avec son accord, 0,9229 $ sur 1,50 $, budget clos) : R05 et R10 réussies, R04 et R12 partielles, aucun hadith inventé. Ensuite, gratuitement et **jamais essayé avec la vraie IA** : 309 notions, situations racontées (`_situations.js`), affirmations du lecteur (`_logique.js`), al-Mabsut, al-Umm et al-Mughni donnés à l'IA quand on compare des avis. Bilan : `docs/science/phase-3a/README.md`.
- Mesure 3A sur 72 questions neuves : 34 trouvées contre 9, mais 1 sur 24 pour les sujets absents du dictionnaire, et deux fois plus de faux résultats. Le jeu est maintenant connu : ne plus le présenter comme indépendant.
- Reliés à rien : dictionnaire complet (`node outils/corpus/dictionnaire.mjs`, définitions découpées dans les livres), graphe V2 (`outils/graphe/v2.mjs`), registre des lacunes (`_lacunes.js`, `outils/corpus/lacunes.mjs`), gestes du Conseil. Contrôle logique par mots : 3 fautes vues sur 29 en phrases neuves, ne pas le relier.
- « تيسير مصطلح الحديث » d'at-Tahhan : candidat seulement, aucun droit de reprise.
- À décider : essai réel du moteur 3A (environ 0,25 $ par question) ; remettre les cinq dossiers de `phase-2d/conseil/` à une personne qualifiée (étape 1 avant l'étape 2 ; un formulaire rempli ne va jamais dans le dépôt).
- Un livre n'est donné à l'IA que si `assets/corpus/registre.json` dit « oui » pour ses droits. Après un changement de livre : `outils/corpus/registre.mjs`, `indexer.mjs`, `recits.mjs`. Avant un essai payant : `outils/qualite/prealable.mjs`.
- Conseil scientifique (`api/_conseil.js`, migration 012) : préparé, relié à rien. Seule une personne nommée et qualifiée valide.
- Interdit sans son accord : essai payant, migrations 011 et 012, mise en ligne, phase 2, hausse des quotas, nouveau fournisseur d'IA.
- Jeu de 208 questions, dont 52 réservées : ne jamais ouvrir `reserve.json` pour régler une consigne ou un filtre. `outils/qualite/comparer.mjs` compare deux versions, gratuitement.
- À décider : budget du jour et du mois, `NOUR_EXCLURE_IA`, phrase disant que la question part chez le fournisseur d'IA.

## Les langues
- Souhait : 19 langues (20 choix avec les deux écritures chinoises) de qualité éditoriale, liste et ordre dans `langues.js`. État à jour dans `docs/langues/etat.md`.
- Vingt choix de lecture sont en ligne (24/12/2026), dont quinze sur décision du propriétaire, sans relecture humaine : c'est noté dans `docs/langues/relectures.json`. Bambara et soninké ont été retirés partout à sa demande (25/12/2026) ; textes gardés dans `docs/langues/retirees/`, la base accepte encore leurs codes. Ne jamais dire qu'une personne a relu sans preuve.
- Audit complet du 24/12/2026 (agent `audit-langues-nour`) : bilan dans `docs/langues/audit-2026-12-24.md`, ce qui reste à décider dans `points-a-trancher.md`. C'était une relecture par IA : elle ne lève aucun statut.
- Crowdin : connecté, aucun projet créé. Réglages prêts (`crowdin.yml`, `docs/langues/crowdin.md`). Créer le projet et envoyer des textes demandent l'accord ; aucune clé dans le dépôt.
- Relire : `python3 outils/langues/classeurs.py <dossier>` fabrique un classeur par langue pour les relecteurs. Un classeur rempli ne va jamais dans le dépôt, il peut nommer quelqu'un.
- Espagnol d'Amérique latine (« ustedes »), portugais du Brésil, néerlandais standard.
- Aucun nombre annoncé n'est écrit dans un texte : `{n}` est compté dans le catalogue (82 sources, 6 tafsirs, 35 hadiths…) ou lu dans les réglages du serveur (40 questions).
- Un verset ne s'affiche qu'avec une édition publiée et autorisée, son traducteur et sa version. S'il n'y en a pas, le dire et proposer une autre édition ; ne jamais convertir ni traduire soi-même.
- L'IA pose seulement un repère `[[2:255]]` ; la page le remplace par le mushaf et l'édition.
- Citations de hadiths à trancher avec une personne compétente : `docs/langues/verification-citations.md`. Ne rien corriger en silence.
- « La divergence de ma communauté est une miséricorde » est retirée de la fiche Bidayat al-Mujtahid (26/12/2026, avec son accord), en attendant l'avis d'un savant : ne pas la remettre.
- Un seul modèle pour l'aperçu et le PDF : `export.js` et `export.css`.

## Le Coran
- Souhait : un livre qui donne envie de lire, qui s'ouvre et se tourne en 3D, sobre et élégant ; à chaque page « Traduire la page », à chaque sourate « Explication des savants ». Entrée du menu à côté de Qibla.
- Texte : mushaf de Médine (Hafs), 604 pages, contrôlé lettre par lettre. Ne jamais modifier `assets/coran/` à la main.
- Traductions : QuranEnc.com, éditions et versions dans `assets/coran/LISEZMOI.md`. Le site n'offre plus celle de Hamidullah : le français est de Rachid Maach. Relancer `node outils/coran/traductions.mjs` de temps en temps, c'est demandé par QuranEnc.
- Explication des savants : l'IA ne travaille que si le lecteur la demande, ne rapporte que les tafsirs reçus et cite chaque passage. Elle est gardée dans `nour_savants` : écrite et payée une fois par sourate et par langue. La clé de l'IA n'existe que chez Vercel : un vrai essai se fait sur le site en ligne.
- Une page se tourne en glissant de gauche à droite, comme un livre arabe. Le bord se soulève dès le contact et suit le doigt ; geste lent de moins d'un tiers de page : elle revient, sans rebond. « Page suivante » et « Page précédente » restent écrites sous le livre sur téléphone.
- Refonte du 24/12/2026 : « l'impression qu'un véritable mushaf relié a été posé devant moi ». Le livre se juge à trois moments : posé, le coin de page à mi-course, le texte une fois la page retombée. Cuir vert bouteille, or chaud pressé dans la peau, filets à froid, papier `#F8F4E9`, encre `#211F1B`, fenêtre à gauche, ombre courte et dense, ouverture en moins de 900 ms. Ces couleurs ne valent que pour `#coran` ; les guides Hajj et Omra gardent les leurs.
- Le coin de la feuille part en premier et s'enroule, puis la page suit. Ramenée avant de relâcher, elle revient à sa place.
- Le titre de la couverture est exactement « القرآن الكريم », dans les lettres d'Uthman Taha (la police contrôlée du mushaf), jamais dans une image ; un test le vérifie. Sur téléphone, le revers d'une feuille est un papier nu ; en double page, c'est la vraie page suivante.
- Le livre lui-même est validé (« parfait ») : ne plus y toucher sans demande. Il est posé sur une dalle de travertin ivoire mat, fixe, à l'échelle du livre ; lumière en haut à gauche, ombre dense au contact puis diffuse vers la droite, calculée d'après la couverture et la feuille en l'air.
- `assets/livre/` : peau du plat, travertin (un aperçu léger d'abord, la version nette ensuite), or et tranche, photographies Higgsfield sans inscription. Le livre s'ouvre aussi sans elles.
- Écoute (demande du 25/12/2026, en ligne depuis le 26/12/2026) : « Écouter ce verset », mini-lecteur, trois lectures (arabe, traduction, arabe puis traduction), « Pause après chaque verset ». L'arabe est toujours Al-Husary seul (confirmé le 26/12/2026 : aucun autre récitateur), enregistrement authentique : aucune synthèse ni imitation. La traduction entendue est celle affichée, même édition et même version, sinon le lecteur le dit. L'ourdou a deux choix : Junagarhi, sans voix, et Jalandhari avec voix, ajouté et gardé à sa demande ; son texte est lu en direct, jamais copié dans ce dépôt. La traduction suit toujours la langue de l'app ; un autre choix ne vaut que tant que cette langue ne change pas (demande du 26/12/2026). Sources, manques et contrôles : partie « Écoute » de `assets/coran/LISEZMOI.md`. Aucun essai sur un vrai téléphone n'a été rapporté.
- Mots suivis (26/12/2026) : pendant Al-Husary, le mot entendu s'éclaire, ici et dans « Mémoriser » (`creerSuiveur`, `coran-voix.js`). Si le compte des mots ne correspond pas, tout le verset reste éclairé. Détails : `assets/coran/LISEZMOI.md`.
- Mode nuit du Coran (26/12/2026) : « Mode nuit » sous le livre fermé et dans « Sourates ». Couleurs dans `coran-page.js` (`NUIT`), `coran.css` et `nuit()` de `scene/livre.js` ; de jour, rien ne change.

## La bibliothèque
- Demande du 27/12/2026 : bibliothèque 3D marocaine contemporaine ; sous une affirmation de Nour, « Lire dans le livre » ouvre le bon livre au bon passage, et « Retour à ma question » ramène au même endroit. Mise en ligne le 27/12/2026, avec son accord.
- En ligne depuis le 27/12/2026, avec son accord : mission « quatre écoles », 47 livres lisibles (al-Lalika'i compris), dont 32 complets, 4 sans la préface, 11 incomplets dont les manques sont nommés ; 28 fiches sans texte ; liens vers la source des livres incomplets. « Lire en entier » seulement si le texte est complet. Ne jamais combler un manque de mémoire.
- Mission « quatre écoles » (27/12/2026) : bilan, tableau des 50 fiches et suite dans `docs/bibliotheque/bilan-2026-12-27.md`. Filtre par école, tomes présents et absents, « Lire à la source » (hdith.com), « En vérification ». Grands livres : `telecharger.py`, `grands.py`, puis `importer.py` (`--simuler` d'abord) et `inventaire.py`. Un passage s'écrit `tome:page` si les pages imprimées sont connues, sinon `tome:passage`.
- Demande du 27/12/2026 : « que tt les ouvrages soit rempli ». Wikisource et Hindawi ont été fouillés par phrases : seul al-Lalika'i restait à prendre. Le reste demande des accords écrits ; messages prêts, non envoyés, dans `docs/bibliotheque/demandes-accord.md`. hdith.com et Quran.com : lien seulement, jamais de copie. IslamHouse : aucune reprise par un robot. Al-Baghawi 4:43, 17:4, 18:10 et 33:9 : fins reprises de Quran.com retirées le 27/12/2026, avec son accord ; l'app dit que le passage est incomplet. Le propriétaire veut régler cela plus tard : même édition, copie autorisée, jamais Quran.com.
- Dans le registre, `u` est l'épaisseur du livre en relief : un lien s'appelle `voir`.
- Shamela Link demande un compte et ne possède aucun droit sur ses textes : vérifier, jamais publier. L'app ne dépend d'aucun connecteur. Nour ne puise pas encore dans les nouveaux livres.
- Demande du 27/12/2026 (avec une vidéo) : la 3D directement, sans image plate avant ; dans « Liste », chaque livre pivote doucement comme le Coran de sa fiche ; textes terminés ; traductions dans toutes les langues. Icône du menu en céramique, comme les autres (`bibliotheque.webp`).
- Images d'attente (`assets/livres/vues/`) tirées de la 3D elle-même par `outils/bibliotheque/vues.mjs` : à refaire après tout changement de `scene/rayons.js` ou du catalogue.
- Wikisource en arabe (accès accordé le 27/12/2026, CC BY-SA 4.0) : cinq livres et l'introduction de Muslim. Avant d'accepter un texte, comparer ses versets au mushaf : al-Ibana (une dizaine de versets mal recopiés) et la préface de Riyad (fautes de saisie) ont été refusées. La « Risala » du catalogue est celle d'Ibn Abi Zayd, pas celle d'ash-Shafi'i.
- Traduction à la demande (`api/_traduire.js`) : si aucune traduction publiée n'existe, « Traduire ce passage », écrit par l'IA et dit comme tel. Les versets n'y partent jamais : ils restent en arabe et ouvrent le Coran. Al-Mukhtasar (QuranEnc) ne se traduit pas autrement. Essayée avec la vraie IA le 27/12/2026 (français, ourdou, swahili : 10 à 20 secondes) ; aucune relecture humaine. Gardée dans `nour_traductions` : écrite et payée une fois par passage et par langue.
- Règle absolue : l'IA cite un tafsir par un repère `[[p:sadi:14:7]]`, jamais par un lien écrit elle-même. Longue réponse sans preuve : la phrase exacte `livre.sansPreuve` est ajoutée par le serveur.
- L'avis d'une école n'est donné que si un texte fourni le rapporte : les livres des quatre écoles manquent, ces réponses sont donc plus courtes.
- Reliures dessinées par NourIslamia, l'app le dit ; aucune fausse couverture d'éditeur. Couleurs de la demande : ivoire, tadelakt, vert, noyer, or pour les détails.
- Refonte du 27/12/2026 : « reconnaître la même main d'artisan » que le Coran vert. Chaque livre est un vrai volume (plats, mors, dos rond, nervures, coiffes, tranchefiles, feuillets) sur du noyer, dans une niche de tadelakt. Le livre avance d'abord dans l'axe du rayon, tourne une fois dégagé, se pose sur le travertin, s'ouvre à sa charnière et revient exactement à sa place. Médaillon et titre du Coran réservés au Coran ; un motif géométrique par collection.
- Ouverture d'un livre refaite le 27/12/2026 après sa seconde vidéo : « 1 seule page, doucement », « rentrer directement dans le livre et lire ». La couverture s'ouvre, une seule feuille tourne, la caméra avance sans jamais reculer jusqu'à la page. Le texte vu sur le papier est la vraie page de lecture (`jeterPont`, `scene/rayons.js` ; `entrerDans`, `livres.js`), posée dans la même perspective : ni page blanche, ni fondu. Un appui presse le mouvement. Aucune bande de cuir au milieu. L'éventail de pages et le recul ont été refusés : ne pas les remettre. Mise en ligne le 27/12/2026, avec son accord.
- `scene/rayons.js` : l'ombre de contact est calculée d'après la position réelle des livres (`ABRI`) ; jamais d'ombre ni de reflet peints. Les images Higgsfield ne servent que de référence et de matières (`assets/rayons-matieres/LISEZMOI.md`), jamais de décor collé.
- Chiffres, droits, traductions et contrôles : `docs/bibliotheque/`. Les compteurs de l'app (82 sources) n'ont pas été changés : 82 lignes, 71 œuvres.
- À décider : accord de sunnah.com pour la numérotation, relecteurs. Aucune relecture humaine.
- Écartés : la base Shamela (usage personnel seulement) et deux dépôts GitHub dont l'accès a été refusé.

## Mémoriser
- Demande du 26/12/2026 : rubrique « Mémoriser », sous le Coran dans la colonne : « apprendre des versets et ne plus les oublier ». Parcours et choix : `docs/superpowers/specs/2026-12-26-memoriser-design.md`. Mise en ligne le 26/12/2026, avec son accord.
- Écouter Al-Husary, réciter avec des mots cachés, réciter de mémoire, enchaîner avec le verset d'avant, se juger. Révisions à 1, 3, 7, 14, 30 puis 60 jours. Ni IA, ni chronomètre, ni points, ni série. L'app n'écoute pas la récitation, et le dit.
- La progression reste sur l'appareil ; elle ne va dans le compte que si la personne l'active, car l'accord du compte ne parle que des recherches, dossiers et réglages. La migration `008_memoire.sql` est appliquée. Le propriétaire a confirmé le 26/12/2026 que le son et la sauvegarde dans le compte marchent.
- Textes des 20 langues écrits par IA, sans relecture humaine.

## Apprendre l'arabe
- Demande du 25/12/2026 : rubrique « Apprendre » dans la colonne, pour l'enfant accompagné, l'adulte débutant et le lecteur qui cherche un mot. Alphabet à toucher et à écouter, leçons courtes sans chronomètre, dictionnaire multilingue. En ligne depuis le 26/12/2026.
- `arabe.js`, `arabe.css`, `assets/arabe/` ; sources, licences et contrôle des voix dans `assets/arabe/LISEZMOI.md`. Dictionnaire écrit par `outils/arabe/dictionnaire.py`, sous CC BY-SA 4.0 : ne jamais le corriger à la main, ni inventer une entrée, une traduction ou une racine.
- Exigence essentielle : seul l'arabe a une voix. Jamais la voix du téléphone. Une prise non confirmée n'est pas publiée, la fiche le dit.
- Les voix sont synthétiques et contrôlées par programme seulement, huit sons et quatre noms de lettres restant douteux (`LISEZMOI.md`) : une écoute par une personne compétente reste à faire. La demande préférait des enregistrements humains ; aucun ensemble complet, homogène et libre n'a été trouvé.
- Une fiche affiche la traduction dans la langue choisie, retenue ; si elle manque, l'app le dit et propose les langues disponibles. Pas de définition arabe-arabe.
- Grammaire (12 règles, exercices, révision espacée), familles de mots et micro (26/12/2026) : l'enregistrement reste sur l'appareil, se compare au modèle à l'oreille, n'est ni noté ni envoyé. Ne pas annoncer de « correction de la prononciation ».
- « Réviser mes lettres » (26/12/2026) : chaque lettre apprise revient à 1, 3, 7, 14, 30 puis 60 jours, avec les règles de « Mémoriser ». Sur l'appareil seulement.

## Qibla et horaires
- Demande du 24/12/2026 : « une boussole de poche de haute horlogerie ». La seconde demande fixe le modèle : l'image Higgsfield choisie par le propriétaire. Anneau de suspension gravé, toujours visible en entier ; col ; boîtier épais en laiton champagne ; couronne émeraude ; longue aiguille émeraude à pointe d'or. Validée (« parfait ») et mise en ligne le 24/12/2026.
- Demande du 27/12/2026 : travertin retiré, la boussole, inchangée, est posée à même le tadelakt de l'écran ; l'ombre s'y éteint, sans bord. Une ville connue : l'écran s'ouvre sur la boussole, la recherche de ville passe dessous. Dès que la 3D est là, la photographie s'efface (sinon deux ombres). Mis en ligne le 27/12/2026, avec son accord.
- La goutte dorée, gardée de l'image à sa demande, marque la Qibla : elle suit l'aiguille et encadre sa pointe. Un point cardinal qu'elle couvrirait n'est pas écrit.
- Le haut du téléphone est l'anneau. Les informations restent sous la scène. Aucun chiffre ni mot n'est repris de l'image de référence, qui en contient de faux : tout est écrit par le code (« القبلة » et les quatre points cardinaux).
- La version photographique (`outils/boussole/photo.mjs`) s'affiche d'abord et reste seule sans 3D : à refaire après chaque changement de `scene/boussole.js`. La prise de vue est réglée une seule fois, dans `VUE` de `boussole.js`.
- La boussole passe avant les horaires. Le bouton d'activation se voit sans défiler à 360 px ; pendant le guidage, la consigne passe avant le bouton d'arrêt.
- Les capteurs donnent le nord magnétique : toujours ajouter la déclinaison. Un angle sans nord connu est refusé (« Orientation manuelle »). Aligné à 2°, perdu à 5°. Demande du 25/12/2026 : à chaque fois qu'on tombe exactement sur la Qibla, vibration franche (deux coups, « parfaite ») et seul le petit point sous l'anneau s'allume en vert, jamais toute la boussole (essayé, refusé). L'iPhone ne laisse pas un site vibrer : le point et le message suffisent.
- Hors guidage, le doigt fait tourner l'objet de quelques degrés et la vue revient ; pendant le guidage, elle est fixe. La direction ne dépend jamais du doigt ni d'une animation.
- Dans ce bloc, le français dit « vous », texte demandé mot pour mot. Le reste de l'app dit « tu ».
- Niveau de confiance (26/12/2026) : bon, moyen ou faible, d'après la précision annoncée par le téléphone et la stabilité ; dit quoi faire pour l'améliorer.
- Nos essais portent sur des capteurs simulés seulement : aucun essai sur un vrai iPhone ou un vrai Android n'a été rapporté.

## Hajj et Omra
- Souhait : dans la colonne du Coran, deux guides expliqués (la Omra, le Hajj), « simple, classe, élégant et glamour », avec une photographie de chaque lieu : quoi faire, où, quand, comment et quoi dire, selon la Sunna la plus authentique.
- Chaque geste porte sa source : Coran, Bukhari, Muslim, ou un hadith jugé authentique ou bon par un savant nommé. Sans texte direct, écrire « Avis des savants » ou « Conseil pratique ». Ne jamais présenter un avis comme une preuve.
- Les textes arabes des hadiths sont découpés par un outil, jamais tapés. Leur sens et les explications ont été rédigés pour le site : une relecture par une personne de science reste souhaitable.
- Refonte visuelle du 24/12/2026 : la maquette 3D est remplacée par des photographies composées avec Higgsfield (`assets/rites/photos/LISEZMOI.md`). Seul le visuel a changé : textes, étapes, compteurs et navigation restent mot pour mot.
- Le bon lieu apparaît en même temps que le titre, dans les deux sens. Pas de voyage de caméra. Vue aérienne seulement pour les miqats et le départ du Hajj.
- Effets demandés le 24/12/2026, « plus prononcés, comme la première version », en vert et non en jaune : le tawaf est une spirale de sept tours, « comme la coquille de l'escargot », du plus large au plus près, un tour par appui ; le sa'y, sept trajets côte à côte ; aux stèles, le caillou part, frappe et retombe. À l'arrivée, la lumière montre une fois tout le chemin.
- Relief demandé le 24/12/2026, « rendu premium 3D immersif, très élégant » : `relief.js` donne à chaque photo sa profondeur. Le regard avance à l'arrivée, suit le doigt, et l'inclinaison sur Android ; tracés, cailloux et noms bougent avec le lieu. La photo n'est jamais redessinée. Animations réduites ou appareil trop ancien : photo fixe. Une photo refaite demande sa carte : `python3 outils/rites/relief.py <modele.onnx> <vue>`.
- Ajouts du 26/12/2026 : « Erreurs fréquentes », avis des quatre écoles, lecture à voix haute de l'explication (voix du téléphone, jamais pour l'arabe).
- Visite des lieux (27/12/2026) : la maquette 3D a été refusée (« pas du tout premium »). Demande : « utilise Higgsfield pour donner un aspect réel, prends les vraies photos des lieux, une atmosphère immersive premium ». Dix panoramas à 360° (`visite.js`, `assets/rites/visite/LISEZMOI.md`) où l'on regarde partout et où l'on avance ; « Faire un tour » garde la Kaaba à gauche. Absente si « Affichage léger » est choisi. Mise en ligne le 27/12/2026, avec son accord. Regarder chaque image agrandie avant de la publier : l'outil avait dessiné un faux visage dans la Pierre noire et de fausses lettres, retirés.
- Sous chaque étape : « Images d'illustration, sans échelle », dans toutes les langues.
- Jamais de calligraphie inventée : les inscriptions de la Kaaba viennent de vraies photos (CC BY-SA 4.0, auteurs nommés dans « D'où viennent ces textes ? »). Une image refaite doit repasser par cette étape.
- At-Tan'im (point vert sur la carte) n'est pas l'un des cinq miqats : c'est là que sort du territoire sacré qui est déjà à La Mecque. Une lectrice le cherchait en vain sur la carte ; demande du 25/12/2026 : que le lecteur sache ce que chaque chose veut dire et où elle se trouve. Chaque miqat donne donc son nom actuel ou sa direction, sans distance, car les sources divergent. Textes écrits par IA dans les 20 langues, sans relecture humaine.
- Rester juste : sens du tawaf, Pierre noire à l'angle de la porte, La Mecque à gauche et Mina à droite devant al-Aqaba, petite stèle la première.

## Espace Imam
- Demande du 26/12/2026 : préparer le prêche du vendredi, « propre, simple, d'une authenticité absolue ». Entrée encadrée d'or dans la colonne ; à l'ouverture, une mosquée en relief ; à chaque prêche, « Télécharger le PDF du Jumu'a », lisible au minbar (corps 14 points, arabe 20).
- Entrée refaite le 26/12/2026 d'après une photo choisie par le propriétaire (la première image a été refusée) : grande arche blanche cannelée, lumière chaude cachée, lustres, minbar en noyer et or à droite du mihrab. Motif géométrique à la place de l'écriture du mihrab. Sol à sa demande : aucun tapis, aucun carreau, un marbre blanc brillant d'un seul tenant (« comme de l'époxy ») qui remplit tout l'écran et porte le texte, titre en laiton, bouton vert émail serti d'or, 3D immersive. 3D refaite le 26/12/2026 : une photo étirée sous le doigt faisait « faux ». Désormais une vraie caméra dans une salle reconstruite d'après sa perspective (`salle.js`, mesures dans `VUES_ENTREE`) : elle avance une fois, puis bouge à peine ; rien ne colle au doigt, aucune ligne ne se courbe, les reflets restent verticaux.
- Règle absolue : l'IA n'écrit jamais un verset ni un hadith, elle pose un repère et l'app met le texte contrôlé. Un repère inconnu est retiré ; un passage du Coran tapé à la main empêche de valider. L'imam relit et valide ; toute modification annule sa validation.
- Le contrôle relit ensemble les paragraphes voisins et les versets qui se suivent : un verset coupé en petites lignes est vu.
- Recueil : `outils/imam/hadiths.py`, jamais à la main. Au moindre doute, le hadith est écarté. Sources et numéros écartés : `assets/imam/LISEZMOI.md`.
- Règles des quatre écoles et textes des 20 langues : écrits par IA, sans relecture humaine, et l'app le dit. L'app ne vérifie pas que la personne est imam.
- Ajouts du 26/12/2026 : fiche du prêche par QR code (références seulement, rien au serveur), import d'un prêche, formation courte, rappels personnels. Notifications envoyées par le site : non faites, elles demandent une table, des clés et son accord.
- Rappels : un fichier pour l'agenda du téléphone, pas de notifications envoyées. Limite choisie : 12 prêches par mois et par compte.
- Chaque prêche garde le compte qui l'a écrit : après une déconnexion, il reste sur l'appareil, invisible pour un autre compte. Quitter la page n'arrête pas l'écriture : le prêche est enregistré et annoncé.
- Essai de la vraie IA le 26/12/2026 (français, arabe, anglais) : écriture en 25 à 35 secondes, contrôle, validation, PDF et minbar vérifiés. Aucun imam n'a encore relu.
- En ligne depuis le 26/12/2026. La migration `006_preches.sql` est appliquée.

## Direction artistique
- Les neuf thèmes de l'accueil : deux colonnes sur téléphone, trois fois trois au-delà. Ni mot coupé ni case vide, dans aucune langue.
- Prochaine prière sur l'accueil (demande du 27/12/2026, mise en ligne le 27/12/2026, avec son accord) : une seule plaque sous le titre (`#salat`, `renderPriere`) : la prière, son heure et le temps restant, « Qibla » juste après, puis la ville et « Changer ». L'heure ouvre les horaires, « Qibla » la boussole, « Changer » une fiche de choix qui ramène aussitôt à l'accueil. Calcul immédiat, puis AlAdhan une fois par jour, pour afficher la même heure que l'écran des horaires. « Changer » : écrit par IA dans les 20 langues, sans relecture humaine.
- Même demande, suite (27/12/2026) : plaque plus petite ; à la place de l'icône, la vraie boussole de l'écran Qibla en 3D, sans la pierre, qui se balance doucement (`vitrine` de `boussole.js`, option `bercer` de `scene/boussole.js`). Son aiguille montre l'angle de la ville choisie, nord en haut ; elle s'arrête dès qu'un écran la couvre. Images d'attente `assets/boussole/mini*.webp` tirées par `outils/boussole/mini.mjs`, à refaire après tout changement de la scène. Titre tout en haut, écrit par-dessus le moucharabieh, avec un halo clair.
- Le Coran posé en 3D sur l'accueil a été essayé et refusé (27/12/2026) : « l'accueil laissé libre ». Ne pas le remettre ; le code reste dans l'historique (`d7391d7`).
- Page d'accueil simple et fluide, jamais chargée : la basmala, le hadith et le second champ de question ont été retirés à la demande. Le seul champ est celui du bas, toujours visible.
- Les titres de thèmes de l'accueil sont grands et sans icône, pour se distinguer des questions qui, elles, ont une icône.
- La langue se choisit par un bouton en haut de la page, à l'opposé du menu, jamais dans la colonne. Pas de drapeaux : chaque langue est écrite dans sa langue, avec son nom traduit à côté.
- Calme, éditoriale. Couleurs dans `:root` de `theme.css`.
- Retour (demande du 26/12/2026 : revenir « étape d'avant » sans jamais être renvoyé à l'accueil) : le même bouton « Retour » partout (`Parcours.bouton`, `.nr`), discret à sa demande : nacre translucide, filet champagne, fine flèche dorée ; la première version, pastille verte cerclée d'or, était trop présente, en haut du côté du début de lecture. Tout écran ouvert est un pas de `Parcours` (`index.html`, essayé par `tests/parcours.test.mjs`) : le bouton et le geste du téléphone défont un seul pas ; fiches, conversation, compte, menu et rubriques y passent tous. Ce qui est ouvert depuis la colonne y ramène, colonne ouverte, par « Retour » comme par la croix (`retour` d'un pas). Ne jamais appeler `history` ailleurs. Une page rechargée retrouve son écran.
- Une rubrique s'ouvre dès l'appui (`entrer`, `.sas`), puis se charge à sa place : jamais d'attente sur l'accueil.
- Demande du 25/12/2026 : toute l'app en tadelakt marocain blanc cassé, traits de taloche visibles sur un vrai téléphone, lumière de côté (haut à gauche), lustre de chaux polie. Jamais de veines de marbre ni de motif répété. Éclairci plusieurs fois à sa demande et ciré : « encore plus blanc avec effet brillant […] très très réaliste ». Presque blanc (chaux `#F9F8F6`, reflets presque blancs), avec des reflets de fenêtre déformés par le relief. Exception voulue : le livre du Coran reste sur son travertin (la boussole l'a quitté le 27/12/2026, à sa demande). Validé et mis en ligne le 25/12/2026.
- Trois échelles dans `theme.css` : `--mur` (gestes amples, grands fonds, fixe derrière les textes), `--fin` (cartes, menus, barres), et un voile (`--calme`, `--halo`, `--lisse`) derrière les versets et les textes longs. Une photographie entière par surface. Fabrication : `outils/matiere/tadelakt.py`, à partir de deux photographies Higgsfield. Le PDF garde son papier uni.
- Le bouton du menu est encadré en vert, à sa demande, pour que les clients pensent à l'ouvrir.
- Fiche « Coran & Tafsir » : le livre en miniature, en tête, ouvre le lecteur ; le refermer ramène à la fiche. Demande du 25/12/2026 : ce livre pivote doucement de gauche à droite en 3D (`creerVitrine`, `scene/livre.js`), avec exactement le cuir et la lumière du lecteur ; un vert plus clair et un cuir malachite veiné ont été refusés. Image fixe d'attente tirée par `outils/coran/miniature.mjs`, gardée seule si les animations sont réduites ou la 3D impossible. « Poser une question » reste collé en bas de l'écran dans toutes les fiches.
- Accueil : présentation, titres et descriptions des thèmes en noir (`--noir`), à sa demande.
- Zones tactiles de 44 px minimum. Arabe, ourdou et persan se lisent de droite à gauche. Tout nouveau texte existe dans toutes les langues complètes.
- Sous « Taille du texte » (26/12/2026) : « Lecture facile » (mots et lignes espacés, jamais les lettres : cela couperait l'arabe) et « Affichage léger » (`nourLeger` : photographies à la place de toute 3D). Une nouvelle 3D doit respecter ce choix.
- Pas de fenêtre système (`prompt`, `confirm`) dans les parcours de l'app.

## Vérifier et publier
1. `node --test`, puis contrôle dans un navigateur à 320, 360 et 390 px, sur ordinateur et en arabe.
2. Version d'essai : `python3 outils/deployer.py preview <branche>`. Elle s'ouvre avec le compte Vercel du projet et montre toutes les langues. Les comptes y sont coupés : une question (à la vraie IA) et un PDF passent sans compte.
3. Une migration Supabase s'applique avant la mise en ligne du code qui l'utilise.
4. Après accord et fusion dans `main` : `python3 outils/deployer.py production`. Le script publie la branche `main` de cette machine, pas les fichiers en cours : la mettre à jour d'abord (`git fetch origin main:main`).
   Vercel accepte 5 000 fichiers envoyés par jour ; au-delà, plus aucune publication de fichiers nouveaux avant 24 h. « Apprendre » en compte environ 3 500 : ne refaire les voix ou le dictionnaire qu'une fois, juste avant une version d'essai.
5. Tout nouveau fichier servi par le site doit être ajouté à `FICHIERS` dans ce script.
6. Contrôler le site en ligne après chaque publication.

## Tenir cette mémoire à jour
À la fin de chaque chantier, mets à jour ce fichier dans la même branche : ce qui est fait, les décisions prises, les préférences exprimées. Remplace ce qui est périmé, reste court.
