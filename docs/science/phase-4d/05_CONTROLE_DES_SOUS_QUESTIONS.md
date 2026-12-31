# 05 — Contrôle des sous-questions
- Chaque passage est comparé à chaque recherche de chaque sous-question. Il est rattaché à celles auxquelles il répond.
- La comparaison compte la part des mots présents, les mots rares pesant plus, dans une même fenêtre de 60 mots. Des mots dispersés dans une longue page ne comptent plus.
- Seuils : moitié d'une recherche pour garder ; 70 % quand le sujet est récent, ou pour une condition seule ; un quart pour les deux abrégés de science du hadith, dans une question de cette science, car ils énoncent une règle en dix mots.
- Une sous-question sans texte net est annoncée à l'IA : « Aucun texte net trouvé ». Elle ne reçoit pas de passage de remplacement.
- Ce qui est écarté est noté avec sa cause (`ecartes_4d`) : rien ne disparaît en silence.

## Faut-il être plus strict ?
Exiger un lien net avec une sous-question (stratégie B) descend à 25,6 % puis 19,6 % de mauvais passages, mais perd 10 indispensables sur 51 et 7 conditions sur 30. **Refusé.**
