# Empreintes et contrôle

| | Empreinte SHA-256 | |
|---|---|---|
| Coran, 31 fichiers | `c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925` | **identique** |
| 6 236 versets | `b9e186d02e97214aa66f68cc405e1fe0d345ea0e9e7cf4ce88d014305437cbef` | **identique** |
| Référence du Coran (`corpus.json`) | `25deb086b2eadbb8427b50e848ab5392518512d88b7e527acb7df012ec55774a` | **identique** |
| Protections en ligne (`code.json` publié) | `c91268f1c7a3b1a3db67e7c47d195b9ea0d09d4e0306776474e677bd021f0a45` | pas touché |
| **Protections candidates** (`reference/code.json`) | **`21fd84310f47aff8a6522611503d6093ffd406b0a6d0c6f93e46947a20bb4255`** | nouveau fichier, **non validé** |

31 fichiers, 114 sourates, 6 236 versets, 604 pages, police : conformes. Livres, textes et langues : 0 fichier changé.

Protections changées : `coran-garde.js`, `controle.py`, `deployer.py`. Ajoutées : `coran-citations.js`, `livres-signes.js`. Raisons : `01-ISOLATION.md`. `masque.py`, `coran.js`, `coran-page.js`, `api/_coran.js`, `coran-empreintes.js` : identiques.

## Jamais validé tout seul
`docs/science/coran-02/reference/code.json` est resté celui de la version en ligne. Publier cette branche est donc **refusé** aujourd'hui (essayé : « PUBLICATION ARRÊTÉE »). Un essai permanent le vérifie. `code-03D-publie.json` n'a pas été touché.

Comparer avec la version publiée :
1. `git diff acbadc6 claude/coran-04e-correctif-87 -- ':!docs' ':!tests'`
2. `python3 outils/coran-protection/controle.py verifier` → doit refuser.
3. `python3 outils/coran-protection/controle.py verifier --reference docs/science/coran-04e/reference` → doit accepter.
4. `sha256sum docs/science/coran-04e/reference/code.json` → l'empreinte ci-dessus.

Après ton accord seulement : ce fichier est désigné par `NOUR_CORAN_REFERENCE`, et les deux empreintes, recopiées par toi depuis ta copie, sont réglées hors du dépôt.

Deux fichiers d'essai ont changé d'une ligne (`coran-protection.test.mjs`, `publication.py`) : ils lisent le fichier candidat au lieu du fichier publié. Aucun contrôle n'y est retiré.
