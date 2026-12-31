# 07 — Dictionnaire conceptuel

`assets/corpus/concepts.json`, version `2026-12-30.3`. **Écrit par IA, non relu par une personne qualifiée.** Il sert à trouver une page. Il ne prouve rien et n'est jamais montré.

| Contenu | Nombre |
|---|---|
| Concepts (racine, terme, formes) | 165 |
| Sujets précis, faits de plusieurs concepts | 135 |
| Formes arabes | 394, dont 358 retrouvées dans nos livres |
| Paires à ne pas confondre | 20 |

Chaque concept a sa racine, son terme classique, des équivalents en français, anglais, darija, malais, indonésien, ourdou et translittération, sa discipline, ses concepts associés et les pages où la forme est écrite. « Pleurer » et « droite » n'ont aucune page : c'est marqué.

## Synonymes et notions proches

- **Synonymes** : réunis dans un même concept.
- **Notions proches** : reliées par `associes`, jamais remplacées l'une par l'autre.
- **À distinguer** : `distincts`, avec la raison. Exemple : raccourcir la prière et la regrouper.

## L'exemple demandé

« J'ai mangé sans faire exprès pendant le Ramadan » donne manger, oubli, Ramadan, puis le sujet « jeûne et oubli », et trouve Muwatta' 681.

**Réserve.** « Sans faire exprès » peut aussi dire « par erreur », par exemple en croyant le soleil couché. Le droit distingue l'oubli (نسيان) de l'erreur (خطأ). Le dictionnaire rapproche les deux pour chercher ; la réponse doit les séparer. À faire relire.

## L'enrichir

1. Ajouter une ligne dans `outils/corpus/concepts/*.txt`.
2. Lancer `node outils/corpus/concepts.mjs` : il cherche chaque forme dans les livres.
3. Ajouter un test, puis relancer les mesures.

Rien d'autre n'est à changer dans le code. Si le fichier est absent, la recherche d'avant continue seule.

## Trois versions en un jour

| Version | Raison |
|---|---|
| .1 | mesurée sur les 40 questions neuves |
| .2 | les essais réels ont montré que R02 perdait la page sur la durée du séjour |
| .3 | R12 perdait la règle générale sur deux hadiths opposés |

Le résultat des 40 questions neuves est resté identique.
