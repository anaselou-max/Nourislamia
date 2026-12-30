# 03 — Généraliser hors du dictionnaire

## Le constat, sur 91 questions neuves
Jeu écrit avant toute mesure, réglages figés avant : [protocole](../../qualite/v4.5/protocole.json), [résultats](../../qualite/v4.5/recherche-fin.json). **Question brute, sans l'aide de l'IA.**

| | Jeu connu (72) | Jeu neuf (91) |
|---|---|---|
| Moteur 3A, un bon passage dans les 10 premiers | 47 % | **10 %** |
| `gte`, recherche par le sens | 60 % | **40 %** |
| BGE-M3, recherche par le sens | 64 % | **59 %** |

**Le progrès de la phase 3A venait surtout de questions vues en enrichissant le dictionnaire.** Il ne se généralise pas.

Sujets absents du dictionnaire (lot C, 23 questions) : moteur **1**, `gte` **6**, `e5-base` **9**, BGE-M3 **13**.

## Ce qui a été construit
**Planificateur** (`_planificateur.js`, `NOUR_PLAN=1`, éteint). Dans l'appel d'analyse déjà payé, l'IA propose : intention, discipline, concepts, faits, manques, hypothèses, termes arabes, variantes, ouvrages, recherches contraires, une clarification. Un concept reste une **hypothèse**. Le programme retire toute référence, tout lien et toute règle religieuse écrits dans le plan. **Jamais essayé avec la vraie IA.**

**Définition d'un terme inconnu.** Le terme est cherché là où un auteur le définit ; sinon le programme se tait et la recherche continue. Essai sur 49 termes de science du hadith, comme s'ils étaient inconnus : [détail](../../qualite/v4.5/definitions.json).

| | |
|---|---|
| Un passage rendu | 22 |
| dont au bon endroit, à ma lecture | 16 |
| dont faux | 6 : الحديث, الإسناد, الثقة, الحديث الصحيح, الإجازة, غريب الحديث |
| Aucun passage | 27 |

Réglé sur ces mêmes termes : ce n'est pas une mesure indépendante. **27 % de faux, c'est trop** : ne pas présenter ces phrases comme des définitions sans contrôle.

## Ce que cela change
Aucune formulation manquée n'a été ajoutée au dictionnaire. Il garde un rôle modeste : une aide sûre sur les sujets connus.
