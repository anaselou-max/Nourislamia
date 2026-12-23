# Mémoire du projet Nour Islamia

Lis ce fichier et `README.md` avant d'agir : la personne ne doit pas avoir à réexpliquer le projet.
Ce dépôt est **public** : n'écris jamais ici un secret, un email, une donnée personnelle ou un projet commercial non annoncé.

## Façon de travailler attendue
- Réponds en français, avec « tu », très court et sans jargon. Une seule question au maximum, seulement si c'est vraiment ambigu.
- Sois autonome : cherche dans le code et l'historique git avant de demander. Fais tous les tests toi-même.
- Pour un changement visible : montre un aperçu en image, puis attends l'accord avant de fusionner et de mettre en ligne.
- Demande aussi l'accord avant de modifier la base en ligne ou de supprimer des données.
- Préserve à la lettre les textes, les diacritiques arabes, les références et les parcours existants.
- Les clés passent uniquement par un formulaire sécurisé, jamais par la conversation.
- Le résultat doit être professionnel et très simple pour le client : actions visibles, écrites en toutes lettres.

## État du projet
- En ligne : https://nimax-eight.vercel.app (projet Vercel `nimax`, non relié à GitHub : fusionner ne publie pas).
- Base : projet Supabase `nour-islamia`. Migrations 001, 002 et 003 appliquées.
- Fait : comptes gratuits avec code par email, 40 questions par mois, icônes en céramique, logo officiel, PDF sous chaque réponse, dossiers et sous-dossiers.
- Les questions sont enregistrées, pas les réponses : rouvrir une recherche remet la question dans le champ.
- Un sous-dossier ne contient que des recherches : un seul niveau, par choix de simplicité.
- Les fichiers SVG du logo sont des tracés refaits d'après des images ; les originaux n'ont pas été reçus.

## Direction artistique
- Calme, éditoriale, céramique et calcaire. Couleurs dans `:root` de `theme.css`.
- Zones tactiles de 44 px minimum. Cinq langues : fr, en, ar (droite à gauche), es, pt. Tout nouveau texte existe dans les cinq.
- Pas de fenêtre système (`prompt`, `confirm`) dans les parcours de l'app.

## Vérifier et publier
1. `node --test`, puis contrôle dans un navigateur à 320, 360 et 390 px, sur ordinateur et en arabe.
2. Une migration Supabase s'applique avant la mise en ligne du code qui l'utilise.
3. Après accord et fusion dans `main` : `python3 outils/deployer.py production`. Le script publie la branche `main`, pas les fichiers en cours.
4. Tout nouveau fichier servi par le site doit être ajouté à `FICHIERS` dans ce script.
5. Contrôler le site en ligne après chaque publication.

## Tenir cette mémoire à jour
À la fin de chaque chantier, mets à jour ce fichier dans la même branche : ce qui est fait, les décisions prises, les préférences exprimées. Remplace ce qui est périmé, reste court.
