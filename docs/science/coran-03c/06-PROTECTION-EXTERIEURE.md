# Protéger avant la publication, en dehors du dépôt

Notre contrôle arrête une erreur. Il n'arrête pas quelqu'un qui modifie **le contrôle lui-même** : trois attaques simulées sur neuf le traversent. Vues du dehors, elles sont toutes repérées.

## Configuration lue le 01/01/2027, sans rien changer
GitHub : dépôt public, `main` non protégée, aucune règle, aucun contrôle automatique, accès de l'agent administrateur. Vercel : projet non relié à GitHub, publication par clé, domaine attribué automatiquement.

## Les sept solutions
| Solution | Ce qu'elle arrête | Ce qui reste ouvert | Gratuit ici ? |
|---|---|---|---|
| Référence chez toi, en lecture seule | toute référence refaite en cachette | rien n'est bloqué : elle sert à voir | oui |
| Règle obligatoire sur `main` (GitHub) | une fusion sans contrôle | un administrateur peut l'enlever ; la publication Vercel n'y passe pas | oui, dépôt public |
| Contrôle dans un **autre** dépôt, sans accès pour l'agent | un contrôle falsifié ici | publier à côté avec la clé Vercel | oui |
| **Porte extérieure** : elle lit les fichiers, signe leurs empreintes | texte, référence et contrôle falsifiés ensemble | publier sans passer par elle | oui, **faite et simulée : 7 cas sur 7** |
| Vercel : domaine non automatique, puis promotion à la main | une mise en ligne immédiate par erreur | la clé actuelle peut aussi promouvoir | annoncé « toutes offres », non essayé |
| Vercel : contrôles obligatoires avant promotion | une promotion sans contrôle vert | demande de relier Vercel à GitHub ; change la façon de publier | annoncé pour les projets reliés, non essayé |
| **Séparer les clés** : l'agent n'a qu'un accès aux essais | la publication directe | dépend du réglage réel des droits : sur un compte personnel, cette séparation fine n'est pas certaine | à vérifier |

**Aucune solution seule ne suffit.** La plus solide : porte dans un second dépôt + clé Vercel de production rangée là, avec **ton** approbation obligatoire + agent sans clé de production.

## Déjà protégé / dépend de toi
- **Dans le code (A et B)** : contrôle avant publication, sceaux, porte extérieure prête, clés masquées.
- **Dépend de toi** : tout le reste. Tant que ce n'est pas fait, celui qui a la clé Vercel peut publier un texte changé. Le témoin (`surveiller.py`) le verrait **après**, pas avant.

## Tes étapes, dans l'ordre
Les noms des boutons peuvent avoir un peu changé. Ne colle jamais une clé dans une conversation.
1. **Garder les deux fichiers** : `08-DEUX-FICHIERS.md` (10 min).
2. **Protéger `main`** : GitHub, le dépôt, **Settings**, **Rules**, **Rulesets**, **New branch ruleset**. **Active**, branche par défaut, coche **Restrict deletions**, **Block force pushes**, **Require a pull request**. Bypass vide (5 min).
3. **Créer un second dépôt** à ton nom, par exemple `nour-porte`, **public** (l'approbation obligatoire n'y est gratuite qu'ainsi) ; n'y donne pas accès à Claude. Il ne contient que `porte.py`, `surveiller.py` et `code.json`, sans secret (10 min).
4. Dans ce dépôt : **Settings**, **Environments**, nouveau `production`, **Required reviewers** : toi ; empêche les administrateurs de passer outre ; puis range-y la clé Vercel (10 min).
5. **Retirer la clé de production à l'agent**, dans les réglages de l'environnement Claude. Conséquence : je ne pourrai plus mettre en ligne moi-même, tu approuveras chaque publication.

Les étapes 3 à 5 demandent un petit programme de publication dans le second dépôt : je peux l'écrire, après ton accord. Rien n'a été changé.

Sources, lues par recherche web : [contrôles Vercel](https://vercel.com/docs/deployment-checks), [production préparée](https://vercel.com/kb/guide/set-up-a-staging-environment-on-vercel), [environnements GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), [règles GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets).
