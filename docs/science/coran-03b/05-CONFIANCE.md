# Si le contrôle lui-même est changé

Essayé sur des copies temporaires : `tests/coran-hostile/attaque-controle.py`. « Dehors » : `surveiller.py`, un seul fichier, gardé ailleurs.

| Attaque | Contrôle du dépôt | Dehors |
|---|---|---|
| 1. Texte seul | arrête | altération démontrée |
| 2. Texte et empreinte de l'app | arrête | altération démontrée |
| 3. Et le manifeste de référence | arrête, grâce aux sceaux | altération démontrée |
| 4. Programme de contrôle changé | **laisse passer** | altération démontrée |
| 5. Contrôle débranché de la publication | **laisse passer** | altération démontrée |
| 6. Bibliothèque piégée à côté | **laisse passer** | altération démontrée |
| 7. Référence absente | arrête | altération démontrée |
| 8. Sceaux du dehors indisponibles | arrête | conforme |
| 9. Ancien paquet republié | arrête | texte intact, protections absentes |

**Donc** : qui peut changer le texte ET le programme de contrôle peut publier. Aucun code rangé dans le même dépôt ne peut l'empêcher. Le témoin extérieur le voit, mais après la publication. Une publication faite directement avec la clé Vercel n'est pas arrêtée non plus.

## Une confiance indépendante
1. **Chez le propriétaire** : les deux fichiers, le témoin `surveiller.py`, les deux sceaux. Aucune IA n'y écrit.
2. **Un second compte GitHub**, à lui seul, avec un petit dépôt public qui lance le témoin. Jamais relié aux agents.
3. **`main` protégée**, sans exception pour l'administrateur, contrôle « coran » obligatoire.
4. **Clé Vercel** courte, limitée au projet, retirée des agents hors publication.

La référence n'est **jamais** acceptée automatiquement. La changer demande : une nouvelle archive officielle, une relecture par une personne compétente, l'accord écrit du propriétaire (date, motif, ancien et nouveau sceau), puis lui seul règle le sceau. Il manque aujourd'hui les points 1 à 4 : ils dépendent de lui.
