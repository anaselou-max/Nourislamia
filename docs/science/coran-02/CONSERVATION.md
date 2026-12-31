# Garder la référence hors du dépôt

Une copie dans ce dépôt n'est pas un verrou : qui change le texte peut aussi la changer.

| Solution gratuite | Pour | Contre |
|---|---|---|
| **Copie chez le propriétaire** (clé USB ou dossier personnel) et sceaux notés ailleurs | rien à créer, personne d'autre n'y touche | peut se perdre : en faire deux |
| Sceaux dans les réglages de l'environnement de travail | lus à chaque publication | qui a accès aux réglages peut les changer |
| Second dépôt GitHub, protégé | historique et règles | même compte : pas vraiment indépendant |
| Version GitHub immuable (« release ») | ne se réécrit plus | même compte |
| Dépôt scientifique public (Zenodo) | très durable, date certaine | compte à créer, publication définitive |

**Conseil : les deux premières ensemble.** Rien n'a été créé, envoyé ni réglé.

## Ce que le propriétaire doit faire
1. Enregistrer `reference/corpus.json` et `reference/code.json` à deux endroits, dont un hors ligne.
2. Recopier les deux sceaux donnés dans le rapport.
3. Avant une mise en production, les régler hors du dépôt : `NOUR_CORAN_SCEAU` et `NOUR_CORAN_SCEAU_CODE`.

## Encore à régler, avec son accord
- **GitHub** : protéger `main` (pas de réécriture, demande de fusion obligatoire, contrôle « coran » exigé). Modèle, non actif : `modele-controle-github.yml`.
- **Vercel** : la publication passe par une clé d'accès. Qui la possède peut publier sans `deployer.py`, donc sans contrôle. Limiter cette clé et garder le contrôle après publication.

## Changer un jour la référence
1. Nouvelle version publiée par le Complexe du Roi Fahd, archive et empreinte conservées.
2. Relecture par une personne compétente, nommée et datée, hors du dépôt public.
3. Accord écrit du propriétaire.
4. Nouvelle référence faite depuis l'archive officielle, jamais depuis les fichiers courants, dans un commit séparé.
5. Le propriétaire change lui-même les sceaux.

Le sceau du corpus ne doit jamais changer autrement. Celui des protections change quand leur code change : le demander, le motif écrit.
