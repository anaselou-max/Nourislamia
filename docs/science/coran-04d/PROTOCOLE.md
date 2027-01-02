# Essai réel : prêt, jamais lancé

**Question** : la vraie IA sait-elle déclarer ses liens, dans le même appel, sans abîmer sa réponse ?

- 12 questions nouvelles, figées (`c91ab481bbd30201…`) : raisonnement, conditions, exceptions, fausse prémisse, références, français familier, contradiction, divergence, deux en arabe, deux en darija. Les 52 questions réservées ne sont pas ouvertes ; un recoupement n'a donc pas pu être exclu.
- Avec et sans liens, mêmes textes, ordre tiré d'avance. Consigne figée (`ab15541913e51da3…`).
- Passage 1 : 36 appels, **environ 1,12 $**, estimation refaite et confirmée. Passage 2, pour la stabilité : 24 appels, environ 1,03 $. Total environ 2,15 $ ; haut de fourchette : plus de 5 $, donc le second passage peut s'arrêter en route.
- **Plafond 3 $**, vérifié avant chaque paire. Si la paire peut le dépasser, elle ne part pas. Essayé avec une fausse IA à 0,10, 0,70, 1,20 et 3 $ : jamais dépassé.
- Jugement masqué : étiquettes et noms de version dans un fichier à part, ouvert à la fin. Deux lecteurs IA, **qui ne sont pas deux autorités indépendantes**, puis 30 cas lus par une personne.

**Réussite** : au plus 10 % de phrases trompeuses laissées, 2 % de justes perdues, 20 % averties à tort ; 95 % d'étiquettes lisibles ; fidélité, références et clarté égales ou meilleures.
**Abandon** : plafond ; plus de 20 % d'étiquettes illisibles sur 4 questions (arrêt automatique) ; une étiquette visible ; surcoût moyen au-dessus de 0,015 $.

`node outils/coran-04d/essai-reel.mjs simuler` est gratuit. `lancer` refuse sans accord, plafond et clé. La clé n'existe que chez Vercel : le moyen de l'utiliser sans la montrer reste à préparer.
