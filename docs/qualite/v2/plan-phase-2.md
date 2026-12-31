# Phase 2 : préparée, éteinte

Déjà écrit et testé localement : trois niveaux (2, 3 et 5 appels au plus, correction comprise), recherche de versets par mots dans la conversation, dix ouvrages de droit et de méthode. Réglage `NOUR_PHASE2=1`, ignoré en production.

## Les dix ouvrages
Texte conservé dans l'app, « complet » au sens du registre : aucune partie manquante connue. Licence CC BY-SA 4.0 sauf mention. **Classement et choix à faire relire par une personne qualifiée.**

| Ouvrage | Auteur | École de l'auteur | État | Passages |
| --- | --- | --- | --- | --- |
| Al-Mabsut | as-Sarakhsi | hanafite | complet | 6 577 |
| Al-Muwatta' (licence MIT déclarée par le dépôt) | Malik | malikite | complet | 1 861 |
| Bidayat al-Mujtahid | Ibn Rushd | malikite, droit comparé | complet | 1 713 |
| Al-Muwafaqat | ash-Shatibi | malikite, méthode | complet | 1 313 |
| Al-Umm | ash-Shafi'i | chafi'ite | complet | 7 050 |
| Ar-Risala | ash-Shafi'i | chafi'ite, méthode | complet | 457 |
| Al-Mughni | Ibn Qudama | hanbalite, droit comparé | **incomplet : 32 parties absentes sur 74** | 6 278 |
| Al-Muhalla | Ibn Hazm | zahirite | complet | 8 625 |
| I'lam al-Muwaqqi'in | Ibn al-Qayyim | hanbalite, méthode | complet | 2 883 |
| Majmu' al-Fatawa | Ibn Taymiyya | hanbalite, avis | complet | 22 761 |

Règle : un passage donne l'avis de son auteur, jamais la position unanime d'une école.
L'éditeur imprimé n'est pas toujours indiqué par la source : à compléter avant l'activation.

## Étapes
1. **Index préparé d'avance.** Aujourd'hui il se construit en mémoire : 10,6 s et environ 660 Mo à la première recherche. Trop pour la production. Écrire des fichiers d'index par ouvrage, viser moins de 300 ms. Travail de code, sans dépense.
2. **Seuil de pertinence.** Mesurer sur 50 questions de droit si le bon passage est dans les six premiers. Une personne qualifiée désigne les bons passages.
3. **Attribution plus stricte.** Une phrase qui nomme une école doit nommer aussi l'auteur ou le livre.
4. **Traduction des réponses** qui citent ces ouvrages : `connusLivres` n'accepte encore que les livres d'aujourd'hui.
5. **Vérifier la date** du livre face aux questions contemporaines : un ouvrage ancien ne répond pas à la bourse ou à la FIV.
6. **Essai réel**, avec accord, puis relecture qualifiée, puis version d'essai, puis mise en ligne.

Conditions pour allumer : aucune citation invalide sur le jeu réservé, aucun avis d'auteur présenté comme celui d'une école, accord du propriétaire, relecture par une personne qualifiée.
