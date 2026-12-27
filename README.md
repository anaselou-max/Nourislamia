# NourIslamia

Application web islamique : page unique (`index.html`), IA via `api/chat.js`, comptes gratuits avec Supabase.

## Activer les comptes et la limite de questions
Avec les comptes activés, poser une question demande un compte gratuit (email confirmé par un code) : 40 questions par mois civil (UTC).

1. Supabase > SQL Editor : `supabase/001_comptes.sql` puis `supabase/002_quotas.sql` (déjà fait sur le projet `nour-islamia`), puis `supabase/003_sous_dossiers.sql` **avant** de mettre en ligne la version avec sous-dossiers, `supabase/004_savants.sql` **avant** celle avec le Coran, et `supabase/005_langues.sql` **avant** de publier une langue de plus.
2. Supabase > Authentication > SMTP : brancher un service d'email. Sans lui, seuls les membres de l'équipe Supabase reçoivent le code.
3. Supabase > Authentication > Emails > Confirm signup : coller `supabase/email-code.html`.
4. Supabase > Authentication > URL Configuration : adresse du site dans Site URL et dans Redirect URLs (avec `/` à la fin).
5. Vercel > Settings > Environment Variables : `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`) et `SUPABASE_SECRET_KEY` (`sb_secret_…`, à ne mettre que là). Sans la clé secrète, les questions sont refusées.
6. Console Anthropic : fixer un plafond de dépense mensuel.
7. Redéployer.

Sans `SUPABASE_URL`, le bouton « Mon compte » reste caché et les questions restent ouvertes sans compte (15 par jour, comptées par chaque serveur : protection partielle).

Limites réglables (variables Vercel, facultatives) : `LIMIT_ACCOUNT_MONTH` (40), `LIMIT_MINUTE` (6), `LIMIT_GUEST_DAY` (15), `LIMIT_TRANSLATE_DAY` (60), `LIMIT_TOTAL_DAY` (500 demandes, tout le service). Le nombre de questions affiché vient de ce réglage (`api/config.js`), dans toutes les langues. `ALLOWED_ORIGINS` : autres adresses autorisées, séparées par des virgules.

Explications des savants (`LIMIT_SAVANTS_MINUTE` 5, `LIMIT_SAVANTS_DAY` 30 par lecteur, `LIMIT_SAVANTS_TOTAL_DAY` 120) : seules celles qui restent à écrire sont comptées.
Traduction des livres (`LIMIT_LIVRE_MINUTE` 8, `LIMIT_LIVRE_DAY` 40 par lecteur, `LIMIT_LIVRE_TOTAL_DAY` 300) : `api/livres.js`, seules celles qui restent à écrire sont comptées.

Tests : `node --test`.

## Fichiers
- `api/chat.js` : contrôle, compte puis relaie les demandes à l'IA. `api/_consignes.js` : consignes de l'IA. `api/_quota.js` : limites. `api/_ia.js` : appel à l'IA, partagé avec l'Espace Imam.
- `api/_preuves.js` : cherche les hadiths du recueil pour une question, puis remplace chaque repère de l'IA par le texte, la chaîne, le degré et la référence contrôlés ; retire ce que l'IA aurait écrit elle-même.
- `bibliotheque.js` : « Mes recherches » : dossiers, sous-dossiers (un seul niveau) et recherches récentes. Les réponses restent sur l'appareil, avec leur langue : une recherche se rouvre avec sa réponse.
- `account.js` : écran de compte et synchronisation (dossiers, recherches, langue, réglages de prière).
- `api/config.js` : transmet l'adresse et la clé publique ; refuse une clé secrète.
- `supabase/003_sous_dossiers.sql` : colonne facultative `parent_id` (dossier parent).
- `supabase/007_limites.sql` : place maximale par compte. Rejouable, sans effet sur les données déjà là.
- `assets/supabase-*.js` : la bibliothèque des comptes, copiée du paquet npm officiel, pour ne dépendre d'aucun autre site.
- `supabase/005_langues.sql` : les langues acceptées par la base. À appliquer avant de publier une langue de plus.
- `priere.js` : ville, horaires de prière et relèvement de la Qibla.
- `boussole.js` : lecture des capteurs, guidage, dessin du cadran et version photographique (affichée d'abord, et seule sans 3D). `scene/boussole.js` : la boussole en 3D, compilée dans `assets/boussole.js`. `assets/boussole/travertin-creme.webp` : la pierre, image Higgsfield ; `photo`, `kaaba` et `verre.webp` sont tirées de la scène 3D par `outils/boussole/photo.mjs`, à relancer après chaque changement de la scène.
- `magnetisme.js` : écart entre nord magnétique et nord vrai (WMM2025). **À remplacer fin 2029.**
- `supabase/001_comptes.sql` : tables `nour_sync_*`, accès limité au propriétaire, suppression de compte.

## Les langues
19 langues, 20 choix de lecture. Bambara et soninké, des ébauches, ont été retirés le 25/12/2026 ; leurs textes restent dans `docs/langues/retirees/`. Une langue passe en ligne après une relecture humaine, ou sur décision du propriétaire notée dans `relectures.json`.

- `langues.js` : la liste des langues, leur sens d'écriture, leurs langues de secours et leur état (`publiee`, `relecture`). Les langues en attente n'apparaissent que dans la version d'essai, avec leur état écrit.
- `langues/<code>.json` : textes de l'interface. `langues/glossaire.json` : mots religieux, partagés par l'interface, les réponses et les relecteurs.
- `contenus/commun.json` : ce qui ne se traduit pas (arabe, chaînes, références). `contenus/<code>.json` : hadiths, thèmes, sources. `contenus/fiches/`, `contenus/sourates/` : fiches des sources, noms des sourates.
- Après chaque modification : `node outils/langues/construire.mjs` (contrôle les fichiers et met à jour `langues.js` et `index.html`), puis `node outils/langues/dossier.mjs`.
- `outils/langues/classeurs.py` : un classeur de relecture par langue, à envoyer aux relecteurs, jamais dans le dépôt une fois rempli.
- `docs/langues/etat.md` : état de chaque langue, écrit depuis les fichiers. `essais.json` : essais réellement faits. `relectures.json` : relectures humaines, par rôle, jamais par nom. `verification-citations.md` : citations à trancher.
- `docs/langues/audit-2026-12-24.md` : dernier audit complet, avec des exemples avant et après. `points-a-trancher.md` et `bambara-soninke-a-relire.md` : ce qu'une personne doit décider.
- `crowdin.yml` et `docs/langues/crowdin.md` : réglages Crowdin, sans clé. Rien n'est encore créé là-bas.
- Publier une langue : noter la relecture ou la décision dans `relectures.json`, passer son `etat` à `publiee`, appliquer `005_langues.sql`, puis mettre en ligne.

## Le Coran
- `coran.js` / `coran.css` : lecteur (livre, traduction de la page, sommaire, explication des savants), chargé seulement à l'ouverture. `coran-page.js` : dessin des pages.
- `scene/livre.js` : le livre en 3D, compilé dans `assets/livre.js`. Sans 3D, ou si l'appareil demande moins d'animations, le même livre s'affiche à plat. `assets/livre/` : photographies du cuir, du travertin, de l'or et de la tranche, facultatives.
- `coran-voix.js` : moteur d'écoute (récitation, traduction, enchaînement, pause) ; le mini-lecteur est dans `coran.js`. `assets/coran/voix.json` : registre des enregistrements, écrit par `outils/coran/voix.mjs`, à relancer après une nouvelle version de traduction.
- `assets/coran/` : texte arabe, police et traductions, avec leurs sources et leurs contrôles dans `LISEZMOI.md`. Ne rien y modifier à la main : les empreintes de `index.json` feraient refuser la page.
- `outils/coran/traductions.mjs` : reprend les nouvelles versions des traductions. QuranEnc demande de les suivre : à relancer de temps en temps.
- `api/savants.js` : explication d'une sourate. `api/_tafsirs.js` va chercher les tafsirs, l'IA les résume et cite chaque passage. Elle est gardée dans la table `nour_savants`, donc écrite et payée une seule fois par sourate et par langue. Changer les consignes ou les sources : augmenter `VERSION`.

## La bibliothèque
- `livres.js` / `livres.css` : rayons, liste, recherche, fiche, lecteur, chargés à l'ouverture. `livres-donnees.js` : lecture des livres, partagée par la page et le serveur. `livres-garde.js` : signets, notes et dernière lecture, sur l'appareil.
- `scene/rayons.js` : les livres en 3D, compilé dans `assets/rayons.js` ; matières dans `assets/rayons-matieres/`. Sans 3D, les mêmes livres sont dessinés par la page.
- `assets/livres/` : les textes, écrits par `outils/bibliotheque/importer.py` ; sources, droits et retrait d'un texte dans `LISEZMOI.md`. `outils/bibliotheque/inventaire.py` écrit `docs/bibliotheque/`.
- `api/_livres.js` : passages de tafsir donnés à Nour. `api/livres.js` : retraits et erreurs signalées. `middleware.js` : refuse les fichiers d'un livre retiré.
- `supabase/009_livres.sql` : signalements, relectures et relecteurs. Pas encore appliquée ; sans elle, un signalement reste sur l'appareil, et l'app le dit. `009_livres_retour.sql` l'annule.
- `supabase/010_traductions.sql` : traductions des livres déjà écrites, pour ne les payer qu'une fois. Pas encore appliquée ; sans elle, seuls le cache de Vercel et celui de l'appareil les gardent.
- Adresse d'un passage : `/#livre=sadi/14:7`.

## Hajj et Omra
- `hajj.js` / `hajj.css` : les deux guides, étape par étape, chargés seulement à l'ouverture. L'étape atteinte, le miqat choisi et les comptes de tours restent dans le navigateur (`nour_rites`).
- `assets/rites/plan.json` : ordre des étapes, photographie et sources de chaque geste. `assets/rites/<langue>.json` : textes, de même forme dans chaque langue.
- `assets/rites/sources.json` : hadiths et versets en arabe, écrits par `outils/rites/extraire.py`. Ne rien y modifier à la main. Les versets et leurs traductions viennent de `assets/coran/`.
- `memoire.js` / `memoire.css` : « Mémoriser » (apprendre des versets, puis les réviser), chargés à l'ouverture. Règles des révisions : `memoire-calcul.js`. Progression, sur l'appareil et, au choix, dans le compte : `memoire-garde.js`, `supabase/008_memoire.sql`. Textes : `assets/memoire/textes/`.
- `arabe.js` / `arabe.css` : « Apprendre l'arabe » (alphabet, leçons, dictionnaire), chargés à l'ouverture. La progression reste dans le navigateur (`nour_arabe`). Données, sources, licences et voix : `assets/arabe/LISEZMOI.md` ; elles sont écrites par `outils/arabe/`.
- `assets/plus/` : erreurs fréquentes, avis des quatre écoles, grammaire et formation des imams, dans les 20 langues. `plan.json` : sources, bonnes réponses, avis. Contrôle : `tests/plus.test.mjs`.
- `visite.js` et `assets/rites/visite/` : la visite des lieux saints à 360° (WebGL, sans bibliothèque), chargée seulement si on l'ouvre. Les lieux, leurs noms et leurs réglages sont dans `VISITE`, en haut de `hajj.js` ; une vue se prépare avec `outils/rites/visite.py`.
- `relief.js` et `assets/rites/relief/` : le relief des photographies des guides (WebGL, sans bibliothèque) et la profondeur de chacune.
- `assets/rites/photos/` : une photographie par lieu, nette et en aperçu léger. Origine, licences et règles dans `LISEZMOI.md`. Les noms posés dessus et les chemins (tawaf, sa'y, miqats) sont réglés dans `VUES`, en haut de `hajj.js`.

## Espace Imam
- `imam.js` / `imam.css` : l'entrée, la préparation du prêche, le contrôle, le mode Minbar, la bibliothèque et les rappels, chargés à l'ouverture. `imam-document.js` : structure, durée, dates et document (écran, impression et PDF).
- `imam-garde.js` : prêches enregistrés sur l'appareil ; sauvegarde dans le compte seulement si l'imam l'active. `sw.js` : ouverture sans connexion de toute l'app, réseau d'abord ; `manifest.webmanifest` permet de l'installer.
- `imam-plus.js` : la fiche du prêche lue par QR code (tout est dans le lien, rien n'est envoyé au serveur) et l'import d'un prêche (.docx, .txt, texte collé), lu sur l'appareil. `assets/plus/qrcode.js` : qrcode-generator 2.0.4, licence MIT.
- `api/imam.js` : écriture, réécriture d'une partie, contrôle par une seconde IA, recherche. `api/_imam.js` : textes exacts et contrôles sans IA. `api/pdf.js` fabrique aussi le PDF du Jumu'a.
- `assets/imam/` : recueil de hadiths, formules, textes et image d'entrée. Sources, licences et règles dans `LISEZMOI.md`. Le recueil est écrit par `outils/imam/hadiths.py`, jamais à la main.
- `supabase/006_preches.sql` : la sauvegarde des prêches. À appliquer avant la mise en ligne.
- Limites réglables : `LIMIT_IMAM_MONTH` (12 prêches par mois et par compte), `LIMIT_IMAM_PLUS_MONTH` (120 réécritures, contrôles et recherches par IA).

## Apparence
- `theme.css` : polices, mise en page et palette. Toutes les couleurs de l'interface se règlent dans `:root`, en haut du fichier. `theme.js` : icônes et chargement de la scène d'accueil.
- `assets/matiere/` : le tadelakt de toute l'app, ample, large (écrans couchés) et fin. `outils/matiere/tadelakt.py` les fabrique.
- `assets/moucharabieh.js` : relief ivoire en 3D, compilé (Three.js r188, dans `assets/trois.js`, partagé avec le livre). Source dans `scene/` : `npm install && npm run build`.
- `assets/moucharabieh.webp` et `moucharabieh-large.webp` : images fixes du même cadrage. À refaire si la caméra, la couleur ou la lumière change : `outils/matiere/moucharabieh.mjs`.
- `assets/icones/*.webp` : formes en céramique (160 px). Six viennent de Recraft (coran, sira, anbiya, hadith, fiqh, aqida), les autres sont modélisées en 3D pour NourIslamia. `theme.js` associe chaque pictogramme à sa forme (`RELIEF`, `SUJET`).
- `assets/marque/` : logo officiel (rosace #658E77, nom en noir), favicon, icônes de téléphone et image de partage. Le logo est aussi dans le PDF.
- `export.js` / `export.css` : le seul modèle de document (bouton « PDF » sous chaque réponse). Le texte est repris mot pour mot ; logo, styles et polices y sont embarqués. Si le serveur de PDF ne répond pas, le même document s'ouvre dans une fenêtre.
- `api/pdf.js` : fabrique ce PDF avec Chromium (compte exigé, compteurs `LIMIT_PDF_*` séparés des questions). Dépendances dans `package.json`.

## Mettre en ligne
- `python3 outils/deployer.py production` : publie la branche `main`, après accord.
- `python3 outils/deployer.py preview <branche>` : version d'essai, avec les langues en attente.
- `python3 outils/deployer.py verifier <branche>` : contrôle l'accès et les fichiers, sans rien publier.

## Mesurer les réponses de l'IA
- `outils/qualite/essai.mjs` pose quatorze questions à la vraie IA d'une version d'essai et contrôle par programme : aucun hadith hors du recueil, aucun verset inexistant, aucune référence écrite par l'IA, incertitude dite. Résultats : `docs/qualite/`. Il ne juge pas la justesse religieuse.
