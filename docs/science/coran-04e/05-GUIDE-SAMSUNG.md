# Protéger ton site, depuis ton Samsung

Rien n'a été modifié. Lu le 02/01/2027 : dépôt public, `main` **sans aucune protection**, aucune clé de passage chez Vercel, versions d'essai fermées. Non lisibles d'ici : ton offre Vercel et tes doubles authentifications.
Dans Chrome : menu ⋮ → « Version pour ordinateur ». Ne m'envoie jamais un mot de passe, un code ou une clé.

## 1. Protéger `main` (gratuit, 3 minutes)
GitHub → le dépôt → Settings → Rules → Rulesets → New branch ruleset. Nom « main », statut **Active**, cible « Default branch ». Coche **Restrict deletions**, **Block force pushes**, **Require a pull request before merging**. Create.

## 2. Double authentification (gratuit, toi seul)
GitHub → ta photo → Settings → Password and authentication. Vercel → ta photo → Account Settings → Authentication. Garde les codes de secours sur papier. Dans Vercel → Tokens, supprime ceux que tu ne reconnais pas.

## 3. Référence gardée chez toi (gratuit, toi seul)
Mets dans un dossier Drive privé : `corpus.json`, `code.json` (dossier `reference/`), et `porte.py` et `surveiller.py` (CORAN 03C et 03B). Note les deux empreintes :
- Coran : `25deb086b2eadbb8427b50e848ab5392518512d88b7e527acb7df012ec55774a`
- protections en ligne aujourd'hui : `c91268f1c7a3b1a3db67e7c47d195b9ea0d09d4e0306776474e677bd021f0a45`

## 4. Limiter qui publie
Gratuit : débrancher Vercel de Claude quand on ne publie pas ; n'avoir aucun autre membre. Des rôles fins par personne demandent une offre payante de Vercel, inutile tant que tu es seul.

## 5 et 6. Surveillance et alerte (gratuit)
Une tâche quotidienne sur GitHub peut relire les 31 fichiers du site public et t'écrire en cas de différence. Gratuit, car le dépôt est public.

| | Qui |
|---|---|
| Double authentification, codes de secours, copie dans Drive, suppression de clés | **toi seul** |
| Règle de `main`, tâche de surveillance | moi, avec ton accord ; si GitHub me le refuse, toi |
| Offre payante | rien n'est nécessaire |

Ordre conseillé : 2, 1, 3, 5.
