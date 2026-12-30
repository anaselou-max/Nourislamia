# 07 — Est-ce que cela se généralise ?

> Évaluation préliminaire réalisée par une IA. **Aucune validation humaine.**

## Ce que les 20 questions montrent
Aucune règle ni aucun mot n'a été ajouté pour elles. Le moteur était figé avant le premier essai et l'est resté (`git diff 7629a90 -- api` : seulement les règles du Conseil, reliées à rien).

- Le **plan** tient sur des questions racontées, piégées, en darija et en arabe : 20 sur 20.
- La **recherche** ne tient pas sur les cas précis de fiqh : elle échoue surtout quand la réponse est dans un livre d'école.
- La phase 3C annonçait 89 sur 90. L'essai réel est nettement moins bon : le chiffre de la 3C portait sur une recherche isolée, pas sur l'app.

## Phrases presque identiques, sens opposé
Douze paires, dans [paires.json](../../qualite/v6/paires.json). J'ai mesuré le contrôle existant **sans le modifier**. `node outils/qualite/paires-4a.mjs`

| Différence | Vue ? |
|---|---|
| obligation / recommandation | oui |
| possibilité / nécessité | oui |
| règle / exception | oui |
| consensus / majorité | oui |
| cas précis / principe général | oui |
| certitude / doute | **non** |
| volontaire / par oubli | **non** |
| ancien / nouvel avis | **non** |
| rapporter / adopter | **non** |
| faible / fabriqué | **non** |
| chaîne authentique / hadith authentique | **non** |
| non trouvé / n'existe pas | **non** |

**5 vues sur 12, une fausse alerte sur 12.** Le programme repère des mots ; il ne comprend pas un renversement. Le lecteur IA en voit davantage, sans garantie. Conséquence : ne pas s'appuyer sur le programme seul pour ces sept différences, et ne pas les corriger par une liste de mots tirée de ces paires, qui ne pourraient alors plus servir de test.

Limite : douze paires, une seule phrase chacune, en français, écrites par une IA.
