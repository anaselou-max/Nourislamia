# Les deux fichiers à garder

| | `corpus.json` | `code.json` |
|---|---|---|
| Contenu | les empreintes du Coran : 31 fichiers, 114 sourates, 6 236 versets. Pas le texte. | les empreintes de sept programmes de protection |
| Sert à | prouver que pas une lettre n'a changé | prouver que les protections n'ont pas changé |
| Taille | 580 330 octets | 927 octets |
| Empreinte (le « sceau ») | `25deb086b2eadbb8427b50e848ab5392518512d88b7e527acb7df012ec55774a` | `62692dcbbe67bea8106ba350677f3ea4833b8ef3ddf78515f86b8ccb765d3c1b` |
| Change un jour ? | **Jamais**, sauf nouvelle édition officielle | Oui, quand une protection est améliorée, avec ton accord |

Vérifié : ni clé, ni mot de passe, ni email, ni donnée d'utilisateur. Le `code.json` reçu avant (sceau `82846f1c…`) est remplacé par celui-ci : garde l'ancien à part, avec sa date.

## Sur ton Samsung
1. Touche chaque fichier, puis **Télécharger**.
2. Ouvre **Mes fichiers**, **Téléchargements**. Appuie longtemps sur les deux, puis **Copier**.
3. Crée un dossier **Coran - référence** et colle-les. Ne les ouvre pas pour les modifier.

## Sur Windows
1. Branche le téléphone, ou envoie-toi les fichiers, et copie-les dans **Documents\Coran - référence**.
2. Copie ce dossier sur une **clé USB**. Retire la clé et range-la.
3. Recopie les deux sceaux sur une feuille, rangée ailleurs.

## Vérifier (Windows, une fois par an)
1. Ouvre le dossier. Dans la barre d'adresse en haut, tape `powershell`, puis Entrée.
2. Tape : `Get-FileHash corpus.json, code.json | Format-List`
3. Compare avec ta feuille. Majuscules ou minuscules, c'est pareil. Tout identique : c'est bon.

## Si tu en perds un
1. Reprends-le sur la clé USB, et vérifie son sceau.
2. Sinon, dans le dépôt : `docs/science/coran-02/reference/`. Accepte-le **seulement** si son sceau est celui de ta feuille.
3. Feuille perdue aussi : n'accepte rien de nouveau. `corpus.json` peut être refait depuis l'archive officielle et l'import du 23/12/2026 ; il doit retrouver exactement le même sceau, écrit aussi dans ce dossier et dans tes rapports.
4. Un sceau différent : ne remplace rien, préviens-moi.
