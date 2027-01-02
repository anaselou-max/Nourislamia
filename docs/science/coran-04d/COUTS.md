# Coûts

Tarif : 2 $ le million de jetons lus, 10 $ le million écrits. **Mesuré** = payé lors d'un ancien essai. **Calculé** = tailles réelles × tarif, jamais payé.

| Architecture | Appels | Entrée / sortie (jetons) | Coût bas / moyen / haut | Durée (s) | Nature | Ce qui manque |
|---|---|---|---|---|---|---|
| A. Version publiée | 2 | 9 700 / 2 900 | 0,0155 / **0,0487** / 0,1225 $ | 15 à 40 (estimé) | calculé | plan pauvre, aucun contrôle du raisonnement, rien ne prévient quand une phrase retirée change le sens |
| B. Moteur 4F.2 | 4 à 7 | 75 000 / 10 000 | 0,134 / **0,29** / 0,53 $ | 45 à 130 | mesuré puis projeté | trop cher et lent ; conditions encore perdues ; relit tout, puis réécrit |
| C. Version publiée + liens | 2 | 10 000 / 3 300 | 0,0164 / **0,0527** / 0,1339 $ | + 2 (estimé) | calculé | liens de la vraie IA jamais vus ; plan pauvre |
| C+. C + plan 4F.2 | 2 | 12 100 / 3 600 | 0,024 / **0,06** / 0,125 $ | + 3 (estimé) | calculé | même réserve ; recherche plus large non essayée en ligne |
| D. 4F.2 + liens | 4 à 7 | 75 300 / 10 400 | 0,136 / **0,295** / 0,545 $ | 50 à 135 | calculé | comme B ; les liens rendent une partie de la relecture inutile, non prouvé |
| E. 4F.2 + auditeur 4E | 6 à 10 | 112 000 / 24 000 | 0,23 / **0,51** / 0,85 $ | 70 à 165 | mesuré puis projeté | hors de prix ; 5 passages trompeurs sur 44 non vus par l’auditeur |
| F. C+ et auditeur si besoin (6 %) | 2 à 5 | 14 300 / 4 400 | 0,024 / **0,073** / 0,345 $ | + 3 ; + 25 si audité | calculé | la règle qui décide « cas complexe » n’a pas d’essai réel |

- Ce qui coûte, mesuré autrefois : plan 0,015 $ ; vérificateur et réécriture, environ la moitié d'une réponse du moteur 4F.2 ; auditeur 4E 0,22 $ par question, projeté.
- **Gratuit dans toutes les architectures** : recherche dans le Coran, les hadiths, les tafsirs, les livres de fiqh, et tous les contrôles 04D (moins de 3 ms). Le fiqh comparé coûte par la longueur des textes lus, pas par un appel de plus.
- À fonctions égales (plan riche, liens, contrôles gratuits) : **environ 0,06 $**, contre 0,29 à 0,39 $ pour les anciens moteurs. Ce n'est **pas** la même chose : le vérificateur et l'auditeur n'y sont pas, et leur perte n'est pas mesurée.
- La règle « 6 % de cas complexes » vient d'un essai sur 100 questions ; la vraie part est inconnue.

## Facture par mois

| Personnes | Questions par mois | A | B | C | C+ | D | E | F |
|---|---|---|---|---|---|---|---|---|
| 1 000 | 2 | 97 $ | 580 $ | 105 $ | 120 $ | 590 $ | 1 020 $ | 146 $ |
| 1 000 | 5 | 244 $ | 1 450 $ | 264 $ | 300 $ | 1 475 $ | 2 550 $ | 365 $ |
| 1 000 | 10 | 487 $ | 2 900 $ | 527 $ | 600 $ | 2 950 $ | 5 100 $ | 730 $ |
| 1 000 | 20 | 974 $ | 5 800 $ | 1 054 $ | 1 200 $ | 5 900 $ | 10 200 $ | 1 460 $ |
| 1 000 | 40 | 1 948 $ | 11 600 $ | 2 108 $ | 2 400 $ | 11 800 $ | 20 400 $ | 2 920 $ |
| 10 000 | 2 | 974 $ | 5 800 $ | 1 054 $ | 1 200 $ | 5 900 $ | 10 200 $ | 1 460 $ |
| 10 000 | 5 | 2 435 $ | 14 500 $ | 2 635 $ | 3 000 $ | 14 750 $ | 25 500 $ | 3 650 $ |
| 10 000 | 10 | 4 870 $ | 29 000 $ | 5 270 $ | 6 000 $ | 29 500 $ | 51 000 $ | 7 300 $ |
| 10 000 | 20 | 9 740 $ | 58 000 $ | 10 540 $ | 12 000 $ | 59 000 $ | 102 000 $ | 14 600 $ |
| 10 000 | 40 | 19 480 $ | 116 000 $ | 21 080 $ | 24 000 $ | 118 000 $ | 204 000 $ | 29 200 $ |
| 100 000 | 2 | 9 740 $ | 58 000 $ | 10 540 $ | 12 000 $ | 59 000 $ | 102 000 $ | 14 600 $ |
| 100 000 | 5 | 24 350 $ | 145 000 $ | 26 350 $ | 30 000 $ | 147 500 $ | 255 000 $ | 36 500 $ |
| 100 000 | 10 | 48 700 $ | 290 000 $ | 52 700 $ | 60 000 $ | 295 000 $ | 510 000 $ | 73 000 $ |
| 100 000 | 20 | 97 400 $ | 580 000 $ | 105 400 $ | 120 000 $ | 590 000 $ | 1 020 000 $ | 146 000 $ |
| 100 000 | 40 | 194 800 $ | 1 160 000 $ | 210 800 $ | 240 000 $ | 1 180 000 $ | 2 040 000 $ | 292 000 $ |

Chiffres calculés sur le coût moyen, sans hébergement, PDF ni email. Le fort écart entre bas et haut (×8) rend ces totaux indicatifs.
