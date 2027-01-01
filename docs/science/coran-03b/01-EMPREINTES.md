# Les cinq empreintes

**Aucune anomalie.** Les deux codes « corpus » ne portent pas sur le même objet : l'un est l'empreinte du Coran, l'autre celle de la fiche de contrôle qui contient cette empreinte. Toutes sont en SHA-256.

| | Objet exact | Taille (octets) | Attendu = actuel |
|---|---|---|---|
| 1. Corpus (CORAN 01) | les 31 fichiers `assets/coran/texte/01.json` à `31.json`, octets bruts mis bout à bout, dans l'ordre 01 → 31 | 1 391 325 | `c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925` |
| 2. Versets (CORAN 01) | 6 236 lignes « sourate:verset, tabulation, texte, retour à la ligne », UTF-8, ordre du mushaf | 1 376 271 | `b9e186d02e97214aa66f68cc405e1fe0d345ea0e9e7cf4ce88d014305437cbef` |
| 3. Archive officielle | le fichier `quran-data-hafs-3.0.zip`, tel que reçu | 10 147 527 | `6d4b6b2b6a290bda1d8e3179bc6aab7d49f6faedd3f2d31f7d589d5e6e99f8f4` |
| 4. « Corpus » (CORAN 02) | **un seul fichier**, `corpus.json` : la fiche qui contient les empreintes 1 et 2, celles des 31 fichiers, des 114 sourates et des 6 236 versets. JSON, UTF-8. Pas le texte du Coran. | 580 330 | `25deb086b2eadbb8427b50e848ab5392518512d88b7e527acb7df012ec55774a` |
| 5. « Protections » (CORAN 02) | **un seul fichier**, `code.json` : les empreintes de sept programmes | 927 | `82846f1c15c4bff476624a6b45063de56f4d31962894aac3e35cb74a7a273103` |

La cinquième change dans ce chantier, et c'est voulu : `coran-garde.js` a été amélioré. Nouveau sceau des protections : `62692dcbbe67bea8106ba350677f3ea4833b8ef3ddf78515f86b8ccb765d3c1b`. Les six autres programmes sont inchangés. Les quatre premières ne changent pas.

## Le refaire
```
cat assets/coran/texte/*.json | sha256sum                                        # 1
sha256sum docs/science/coran-02/reference/corpus.json                            # 4
sha256sum docs/science/coran-02/reference/code.json                              # 5
node outils/coran-protection/seconde.mjs dossier .                               # 1 et 2
```
La fiche 4 contient mot pour mot les empreintes 1 et 2 (champs `corpus` et `versets`) : c'est la démonstration du lien.

## Six endroits comparés
Seconde méthode, `seconde.mjs` : autre langage, autre lecteur, aucun code commun avec l'import ni avec `controle.py`.

| Endroit | 31 fichiers | 6 236 versets |
|---|---|---|
| Import du 23/12/2026 (`890798b`) | `c993841b…` | `b9e186d0…` |
| Site en ligne | `c993841b…` | `b9e186d0…` |
| Branche CORAN 02, 03 et 03B | `c993841b…` | `b9e186d0…` |
| Branche IA 4F.2 | `c993841b…` | `b9e186d0…` |
| Version privée hébergée (lue le 01/01/2027) | `c993841b…` | `b9e186d0…` |
| Officiel Hafs 3.0 (fichier CSV) | autre format de fichier | `b9e186d0…` |
