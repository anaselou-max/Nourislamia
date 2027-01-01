# GitHub et Vercel, en lecture seule

| GitHub | Constat |
|---|---|
| Dépôt | public |
| `main` | **non protégée**, aucune règle, aucun contrôle obligatoire |
| Accès utilisé par les agents | administrateur : il peut écrire partout |
| Fichiers sensibles, scripts de contrôle | aucune revue exigée |
| Détection de secrets | active |
| Applications, clés, collaborateurs | **non lisibles d'ici** : à regarder toi-même |

| Vercel | Constat |
|---|---|
| Aperçu et production | séparés ; l'aperçu demande ton compte |
| Publication | par clé, sans lien avec GitHub : le contrôle est dans notre script, **pas chez Vercel** |
| Portée de la clé | le projet répond, le compte non ; sa date de fin n'est pas lisible d'ici |
| Variables sensibles | masquées ; la clé de l'IA sert aussi aux aperçus |
| Retour en arrière | possible ; les publications expirent après 30 jours, 10 gardées |
| Abonnement | non lisible d'ici ; les réglages ressemblent à l'offre gratuite |

À savoir : l'offre gratuite de Vercel est réservée à un usage personnel, non commercial. Sur cette offre, on ne revient qu'à la publication **juste avant**.

## A. Ce que je peux faire gratuitement, après ton accord précis
1. Activer le contrôle « coran » dans le dépôt (`coran-02/modele-controle-github.yml`).
2. Protéger `main` : pas de réécriture, pas de suppression, demande de fusion et contrôle obligatoires. Mais mon accès étant administrateur, je pourrais aussi le défaire : c'est toi qui dois la poser.
3. Réserver la clé de l'IA à la production.
4. Mettre en ligne les protections.

## B. Ce que tu dois faire toi-même
Sur ton Samsung, ouvre **Chrome**. Si un menu manque : ⋮ puis **Version pour ordinateur**. Les libellés sont en anglais et peuvent avoir un peu changé.

**1. Protéger `main` (5 min)**
1. `github.com`, ton dépôt `nourislamia`, **Settings**, **Rules**, **Rulesets**.
2. **New ruleset**, **New branch ruleset**. Nom : `main`. **Enforcement status : Active**.
3. **Target branches**, **Add target**, **Include default branch**.
4. Coche **Restrict deletions**, **Block force pushes**, **Require a pull request before merging**.
5. Laisse **Bypass list** vide, puis **Create**.
6. Plus tard, une fois le contrôle activé : **Require status checks to pass**, ajoute `coran`.

**2. Voir qui a accès (3 min)**
1. Photo de profil, **Settings**, **Applications**.
2. Regarde **Installed GitHub Apps** et **Authorized OAuth Apps**. Retire ce que tu ne connais pas.

**3. Limiter la clé Vercel (5 min)**
1. `vercel.com/account/tokens`. Regarde la liste ; **Delete** pour celles que tu ne connais pas.
2. Pour une nouvelle clé : **Scope** = le projet `nimax`, **Expiration** = la plus courte utile.
3. Ne colle jamais la clé dans une conversation : seulement dans le formulaire sécurisé.

**4. Double authentification (5 min)** : dans les réglages de sécurité de GitHub et de Vercel. Note les codes de secours sur papier.

**5. Garder les deux fichiers** : `11-GUIDE-DEUX-FICHIERS.md`.

Sources : [règles GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets), [branches protégées](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [clés Vercel](https://vercel.com/docs/accounts/access-tokens), [retour en arrière](https://vercel.com/docs/instant-rollback), [conditions Vercel](https://vercel.com/legal/terms). Lues par recherche web : les pages elles-mêmes sont fermées depuis cette session.
