# Prochain essai de la vraie IA : prêt, verrouillé, non lancé

- Protocole de 04D inchangé (branche `claude/sharp-allen-fy23ef`) : consigne `ab15541913e51da3`, 12 questions `c91ab481bbd30201`. Compté de nouveau : 36 appels ≈ **1,12 $**, puis 24 appels ≈ **1,03 $**, total ≈ **2,15 $**.
- Tarif relu : 2 $ le million lus, 10 $ le million écrits. Haut de fourchette calculé : environ 3,1 $ pour le premier passage, plus de 5 $ pour les deux.
- **Borne réelle : 3 $.** Chaque paire est refusée si elle peut dépasser le plafond. Dans le pire cas, l'essai s'arrête donc avant la fin.

| Cas demandé | Couvert par |
|---|---|
| Conditions, exceptions, négations | S02, S03, S09, S04 |
| Divergences | S07, S08, S10 |
| Français, arabe, darija | S01 à S08 ; S09, S10 ; S11, S12 |
| Preuves retirées, paragraphes dépendants ou non | après coup, gratuitement : chaque preuve de chaque réponse est retirée une à une, et l'on compare les liens déclarés aux liens jugés |

Deux notes, jamais mélangées :
1. **Rédaction** : fidélité, références, clarté, avec et sans liens, sans savoir laquelle est laquelle.
2. **Liens** : pour chaque preuve retirée, phrases trompeuses laissées, phrases justes perdues, averties à tort.

Une belle réponse aux mauvais liens échoue ; de bons liens sur une réponse abîmée aussi. Anciens résultats, lot réservé et 52 questions : intacts et fermés. Il reste à prévoir comment utiliser la clé, qui n'existe que chez Vercel, sans la montrer.
