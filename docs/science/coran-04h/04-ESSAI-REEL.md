# L'essai réel privé : prêt, non lancé

`outils/coran-04h/essai-prive.mjs`. Sans `--vraie-ia`, l'IA est fausse : 36 appels simulés, trois moteurs, deux passages, 0 $.

| | |
|---|---|
| Moteurs | A en ligne ; B correctif 101 ; C hybride. Le même corpus, vérifié par empreinte |
| Questions | 12, non réservées, en français, arabe et anglais ; une question marquée réservée arrête tout |
| Appels | 2 par réponse : 72 pour un passage, 144 pour deux |
| Coût | environ 1,8 $ calculé pour un passage ; à confirmer par le compteur réel |
| Plafond | **3 $**, refusé au-delà. Chaque envoi réserve d'abord son pire prix ; s'il ne tient pas, il ne part pas |
| Arrêt automatique | plafond ; signe du Coran ou repère impossible affiché par l'IA |
| Contrôle indépendant | fait par le programme d'essai, pas par les moteurs |
| À l'aveugle | `aveugle.json` et `grille.csv` sans nom de moteur ; `cle.json` à ouvrir à la fin |
| Répétition | `--repetitions 2` mesure la stabilité |
| Accord | un code calculé d'après les questions, le plafond et les passages ; changer l'un l'annule |
| Données | aucune question d'un utilisateur, aucune base, aucun compte |

**Mesures séparées** : besoin compris, négation, condition, exception, divergence, conclusion, information utile, temps, coût. Jamais une note unique. Douze questions ne montrent que de grands écarts.

**Limites.** A et B donneront presque toujours la même réponse : pour dépenser moins, lancer seulement A et C (48 appels). L'IA répond autrement à chaque fois : comparer deux moteurs demande les deux passages. « Traduire ce passage » n'est pas dans ce programme ; ajouter 10 passages demande son accord. Tarif relevé le 02/01/2027, à relire.

**Il manque** : ton accord écrit, la clé (elle n'existe que chez Vercel, jamais dans la conversation), une personne qualifiée pour la grille.
