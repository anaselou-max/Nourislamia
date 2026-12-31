# 04. Chercher une idée, chercher par discipline

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

## Une idée que la personne ne nomme pas
Cinquante questions, six versets au plus, sans IA. Aucun réglage fait sur ces lots.

| Méthode | Lot 1, indispensables | Lot 2, indispensables | Hors liste, lot 2 |
|---|---|---|---|
| Mots de la traduction | 0/20 | 0/30 | 89 % |
| Dictionnaire 4F.1 | 0/20 | 0/30 | 100 % |
| Moteur 4F.1 entier | 0/20 | 0/30 | un seul verset rendu |
| Modèle de sens local | 0/20 | 2/30 | 99 % |
| Sens, traduction et dictionnaire | 0/20 | 2/30 | 98 % |
| Sens, puis relations du tafsir | 0/20 | 2/30 | 98 % |

**Rien de gratuit ne marche.** Le modèle de sens rapproche des mots de surface : à une personne qui craint que Dieu ne veuille plus d'elle, il peut proposer un verset de menace. **Écarté pour le Coran.** Aucun dictionnaire de déclencheurs n'a été ajouté : il aurait eu le même sort que les autres listes.

Le plan de l'IA y arrive sur les questions réelles comparables (P01, P02, P04, P05 : 5 indispensables sur 6). Il n'a pas été essayé sur ces cinquante questions.

## Quinze disciplines, un seul appel
Le plan choisit une à quatre disciplines et écrit des recherches pour le Coran, les tafsirs, les hadiths et le fiqh. Les recherches réelles, rejouées dans nos livres :
- **Hadith** : 9 recherches sur 35 se lisent à la lettre dans notre recueil, pour 5 questions sur 11. Sinon, les premiers résultats sont presque toujours hors sujet.
- **Livres** : 11 questions sur 12 reçoivent un passage, bon pour le délai de viduité, le legs et le khul', hors sujet pour d'autres (salaire, côte, sens d'un verset). Aucune mesure de pertinence par une personne.

La recherche des hadiths a donc le même défaut que celle du Coran avant 4F.1. **C'est la priorité proposée pour 4F.3.**
Registre : `resultats/disciplines.json`.
