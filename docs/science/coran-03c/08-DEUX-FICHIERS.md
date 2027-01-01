# Tes deux fichiers de référence

| | `corpus.json` | `code.json` |
|---|---|---|
| Prouve | que pas une lettre du Coran n'a changé | que les programmes de protection n'ont pas changé |
| Contient | les empreintes des 31 fichiers, 114 sourates, 6 236 versets ; pas le texte | les empreintes de huit programmes |
| Version | Hafs 3.0, 31/12/2026 | 01/01/2027, une par version |
| Taille | 580 330 octets | 1 073 octets |
| Change ? | **Jamais**, sauf nouvelle édition officielle | à chaque protection améliorée, avec ton accord |

Empreintes **complètes** (64 signes, à comparer en entier) :

| Fichier (dossier `references/`) | Empreinte |
|---|---|
| `corpus.json` | `25deb086b2eadbb8427b50e848ab5392518512d88b7e527acb7df012ec55774a` |
| `code-03C-A.json`, **si tu publies A** | `5305c4e8cbe833ee2724542cb9e0dc21adf960480e67e98d2fff48f3691b86d6` |
| `code-03C-B.json`, si tu publies B | `f596e9fc0ee417d821a3b59712426323c810c3d1c93feca1d159ab8cbd2b9bfc` |
| `code-03B.json`, ancienne | `62692dcbbe67bea8106ba350677f3ea4833b8ef3ddf78515f86b8ccb765d3c1b` |
| `code-02-03.json`, ancienne | `82846f1c15c4bff476624a6b45063de56f4d31962894aac3e35cb74a7a273103` |

Et les deux empreintes du Coran lui-même, inchangées depuis CORAN 01 :
- 31 fichiers : `c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925`
- 6 236 versets : `b9e186d02e97214aa66f68cc405e1fe0d345ea0e9e7cf4ce88d014305437cbef`

**Pourquoi `code.json` change** : il décrit les programmes, pas le Coran. Entre 03B et 03C : la détection des citations a été corrigée (A et B), les programmes d'affichage aussi (B), et un huitième programme est surveillé, celui qui masque les clés. `corpus.json` est identique, octet pour octet.

Aucun secret dans ces fichiers.

## Sur ton Samsung
1. Touche chaque fichier, puis **Télécharger**.
2. **Mes fichiers**, **Téléchargements** : appui long, **Copier**. Crée le dossier **Coran - référence**, colle. Ne les ouvre pas.
3. Garde les anciennes versions à côté, sans les mélanger.

## Sur Windows
1. Copie le dossier dans **Documents**, puis sur une **clé USB** rangée ailleurs.
2. Recopie les empreintes complètes sur une feuille.
3. Pour vérifier : ouvre le dossier, tape `powershell` dans la barre d'adresse, Entrée, puis :
   `Get-FileHash *.json | Format-List`
4. Compare **les 64 signes**. Majuscules ou minuscules, c'est pareil. Un seul signe différent : ne remplace rien, préviens-moi.
