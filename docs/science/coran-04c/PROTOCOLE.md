# Prochain essai réel — prêt, jamais lancé

**Question posée :** la vraie IA sait-elle déclarer ce qui dépend de quoi, dans le même appel, sans abîmer sa réponse ?

| Option | Questions | Tours | Appels | Coût min / moyen / max estimé |
|---|---|---|---|---|
| **Minimale (conseillée)** | 12 | 1 | 36 | 0,34 / 1,12 / 2,78 $ |
| Intermédiaire | 24 | 2 | 120 | 1,28 / 4,31 / 10,51 $ |
| Approfondie | 40 | 3 | 280 | 3,13 / 10,61 / 25,77 $ |

Par réponse, avec structure : environ 256 jetons de plus en entrée, 354 en sortie (56 à 1 072), +0,004 $. Jetons estimés d'après les signes, réflexion supposée (300 à 5 000 jetons) : le vrai coût sera connu au premier appel. Tarif : 2 $ et 10 $ le million de jetons.

**Plafond conseillé : 3 $** pour l'option minimale. Il s'applique avant chaque appel : celui qui pourrait le dépasser ne part pas.

## Déroulement
1. Questions figées : `tests/coran-04c/essai-reel/questions.json` (empreinte `c8aed89c51dff4ac…`) ; anciennes et nouvelles, français, arabe, darija, anglais. Les 52 questions réservées ne sont pas touchées ; faute de les ouvrir, un recoupement n'a pas pu être exclu.
2. Une seule recherche par question ; les deux versions reçoivent les mêmes textes, dans un ordre tiré d'avance. Seule la consigne change.
3. Ensuite, gratuitement : on retire chaque ligne **tour à tour** dans chaque réponse. Douze réponses donnent plusieurs centaines de retraits.
4. Jugement masqué : les étiquettes sont ôtées, le nom de la version est dans un fichier ouvert à la fin. Deux lecteurs IA séparés, puis 30 cas relus par une personne.
5. Un seul tour ne mesure pas la stabilité : c'est le but des deux autres options.

## Critères, fixés maintenant
- **Réussite** : 10 % au plus de phrases trompeuses laissées sans signe par F ; 2 % au plus de justes perdues ; 20 % au plus averties à tort ; étiquettes lisibles sur 95 % des lignes ; qualité égale ou meilleure que sans structure pour les deux lecteurs.
- **Abandon** : plafond atteint ; plus de 20 % d'étiquettes illisibles sur les 4 premières questions ; une étiquette visible par le lecteur ; une réponse coupée à cause des étiquettes ; surcoût moyen au-dessus de 0,015 $ par réponse ; F pas meilleure que C d'au moins 15 points.
- **Passage à l'option suivante** : seulement si l'option minimale réussit, et sur nouvel accord.

Gain attendu : en simulation, de 49 % à 8 % de phrases laissées. Attends-toi à moins bien.

## Lancer (après ton accord écrit)
`outils/coran-04c/essai-reel.mjs simuler minimale` est gratuit. `lancer` refuse sans accord, sans plafond et sans clé. La clé n'existe que chez Vercel : un passage par une version privée reste à préparer, ou la clé passe par un formulaire sécurisé. Essayé à blanc seulement, avec une fausse IA.
