# BIBLIO 01

Commence par [00, la synthèse](00_SYNTHESE_DECISIONNELLE.md).

[01](01_INVENTAIRE_EXHAUSTIF.md) inventaire · [02](02_AUDIT_DES_LIVRES_INTEGRAUX.md) livres intégraux · [03](03_AUDIT_DES_GRANDES_COLLECTIONS.md) neuf collections · [04](04_CARTOGRAPHIE_DES_30_DISCIPLINES.md) disciplines · [05](05_REFERENTIEL_DES_QUATRE_ECOLES.md) écoles · [06](06_COMMENTAIRES_ET_SCIENCES_DU_HADITH.md) commentaires · [07](07_REFERENTIEL_UNIVERSITAIRE.md) universités · [08](08_REGISTRE_DES_EDITIONS.md) éditions · [09](09_REGISTRE_DES_DROITS.md) droits · [10](10_BIBLIOTHEQUE_CIBLE.md) cible · [11](11_ERREURS_IA_ET_OUVRAGES.md) erreurs de l'IA · [12](12_PLAN_DE_CONTROLE_PAR_DES_SPECIALISTES.md) spécialistes · [13](13_ARCHITECTURE_DOCUMENTAIRE_FUTURE.md) architecture · [14](14_FEUILLE_DE_ROUTE.md) suite

## Refaire les mesures
Depuis la racine, en lecture seule, dans cet ordre :
```
python3 outils/biblio01/sommaires.py      # réseau : sommaires de hdith.com
python3 outils/biblio01/recueils.py       # neuf recueils, attribution des degrés
python3 outils/biblio01/structure.py      # suites, trous, vides, doublons
PYTHONHASHSEED=0 python3 outils/biblio01/contenance.py   # livre contenu dans un autre
python3 outils/biblio01/registres.py      # 75 ouvrages, droits, éditions
python3 outils/biblio01/cible.py          # bibliothèque cible, titres semblables
python3 outils/biblio01/documents.py      # documents 01, 02, 08, 10
python3 outils/biblio01/disciplines.py    # document 04
python3 outils/biblio01/universites.py && python3 outils/biblio01/doc07.py
node --test tests/biblio01.test.mjs
```
Les autres documents sont écrits à la main. Les jugements livre par livre sont dans `outils/biblio01/jugements.py`.
