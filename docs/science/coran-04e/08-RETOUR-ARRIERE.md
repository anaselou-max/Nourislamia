# Revenir à la version en ligne aujourd'hui

Cible : `dpl_8e5uK3yxiBc89hwTdV7cXV9wWqWb`, commit `acbadc60e4e2dd941c19666393db1eda79ca5b55`.

1. Vercel → projet nimax → Deployments → cette publication → ⋮ → **Promote to Production** (ou « Instant Rollback »). Quelques secondes, rien à reconstruire.
2. Contrôler : `outils/coran-protection/essai-site.cjs` (il est sur la branche `claude/sharp-allen-fy23ef`), puis les 31 fichiers.
3. Ce qu'on perd : l'avis au lecteur et la protection des 87. Ce qu'on garde : tout le reste, y compris les protections de CORAN 03D.

Base de données : aucune migration, rien à défaire. Une traduction écrite entre-temps reste valable dans les deux versions.
Plus doux : si seul l'avis gêne, l'enlever dans `livres.js` et garder la protection vers l'IA.
Procédure écrite, **jamais essayée sur le vrai site**.
