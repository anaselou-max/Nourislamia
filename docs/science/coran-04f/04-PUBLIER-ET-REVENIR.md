# Publier, contrôler, revenir

**Seulement si le propriétaire valide `711770af…`.**

1. Fusionner `claude/friendly-wozniak-rei4ms` dans `main`, puis `git fetch origin main:main`.
2. `NOUR_CORAN_REFERENCE=$PWD/docs/science/coran-04f/reference`, et les deux empreintes données par le propriétaire dans `NOUR_CORAN_SCEAU` et `NOUR_CORAN_SCEAU_CODE`. Puis `python3 outils/deployer.py production`.
3. Après : `surveiller.py` sur le site, 31 fichiers, 87 signalements (`outils/coran-04e/essai.cjs`), prêche, PDF, comptes, 320 à 1 280 px, arabe et ourdou. Aucun appel à l'IA.

Sans `NOUR_CORAN_REFERENCE`, la publication est refusée : c'est voulu.

## Revenir
Vercel → nimax → Deployments → `dpl_8e5uK3yxiBc89hwTdV7cXV9wWqWb` (commit `acbadc6`) → ⋮ → Instant Rollback. Base : rien à défaire.
- Ensuite, vérifier que le domaine suit bien la publication suivante : après un retour, Vercel peut ne plus le faire seul.
- Republier l'ancien commit demande l'ancienne référence `docs/science/coran-02/reference` et l'empreinte `c91268f1…`.
- Enlever seulement l'avis dans `livres.js` est refusé par le contrôle : il faudrait une nouvelle empreinte.

Procédure écrite, jamais essayée sur le vrai site.
