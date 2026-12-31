# Fichiers publics : où sont encore les anciennes attributions

| Endroit | Anciennes fausses attributions | Qui peut les lire |
|---|---|---|
| Site en ligne, fichiers du lecteur (4 Sunan) | 21 132 | toute personne qui télécharge le fichier ; l'app ne les affiche pas |
| Site en ligne, recueil des réponses (`assets/imam/hadiths.json.gz`) | 3 786 | idem ; le serveur ne les donne pas à l'IA |
| Nouvelle version B, fichiers servis | **0** | |
| Nouvelle version B, `outils/bibliotheque/sources/` (archive étiquetée erronée) | 24 918 | lecteurs du dépôt, jamais servie par le site |
| Registres de `docs/science/` | oui, c'est la preuve de l'audit | lecteurs du dépôt |
| Autres branches et historique Git | oui | lecteurs du dépôt, qui est public |
| Appareils qui gardent une ancienne copie hors connexion | possibles | la personne ; l'affichage est filtré par le nouveau code dès la mise à jour |

Listes : `donnees/fichiers-production.csv`, `donnees/fichiers-nouvelle-b.csv` (`outils/biblio01b4/audit-public.py`). Sur le site, `docs/`, `outils/`, `tests/`, `supabase/`, `.git` répondent 404.

**Limite.** Le dépôt est public : son historique restera lisible. Le réécrire est interdit et détruirait la preuve. Le rendre privé, ou mettre l'archive dans un second dépôt privé, est une décision d'hébergement du propriétaire. Rien n'a été déplacé.

## Architecture en cinq niveaux

| Niveau | Contenu | Où | État |
|---|---|---|---|
| 1. Originaux et historique | ce que le fournisseur a écrit, erreurs comprises | `outils/bibliotheque/sources/` | en place |
| 2. Données corrigées | statut de chaque attribution, réserves, numéros doubles | `attributions-donnees.js`, `reserves.json` | en place |
| 3. Données publiques | seulement ce qui s'affiche, avec sa prudence | `assets/livres/`, `assets/imam/` | en place, tiré des niveaux 1 et 2 |
| 4. Données permises à l'IA | hadiths avec un avis d'al-Albani établi, sans réserve | même recueil, marque `m` pour les autres, filtre du serveur | en place ; un hadith marqué reste lisible dans la bibliothèque |
| 5. Données pour spécialistes | dossiers, étape 1 sans nos conclusions | `docs/science/biblio-01b4/conseil/` | fichiers prêts ; pas d'espace privé |
