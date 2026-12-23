# Texte, police et traductions du Coran

- **Texte arabe** : mushaf de Médine, lecture de Hafs, édition numérique du Complexe du Roi Fahd (UthmanicHafs 3.0), repris du paquet npm `@quran.ws/text` 0.1.0 (CC BY 4.0). Aucune lettre et aucun signe n'est modifié.
- **Police** `UthmanicHafs-v-3.0.ttf` : Complexe du Roi Fahd pour l'impression du Saint Coran. Usage et distribution libres ; vente et modification interdites. Le fichier est livré tel quel.
- **Traductions** : QuranEnc.com, reprises sans modification. Le nom du traducteur et la version sont dans `index.json` et affichés sous chaque traduction.

## Contrôles
- 114 sourates, 6 236 versets, 604 pages de 15 lignes, 30 parties ; chaque page commence et finit avec un verset.
- Comparaison lettre par lettre avec le texte de quran.com : 322 604 lettres identiques. Seule la graphie d'un signe diffère, au verset 17:7.
- `index.json` contient l'empreinte SHA-256 de chaque bloc. Le lecteur refuse d'afficher un bloc dont l'empreinte ne correspond pas.
- `node --test tests/coran.test.mjs` refait ces contrôles.

Fabrication : `outils/coran/construire.mjs` (texte) et `outils/coran/traductions.mjs` (traductions).
