# Texte, police et traductions du Coran

- **Texte arabe** : mushaf de Médine, lecture de Hafs, édition numérique du Complexe du Roi Fahd (UthmanicHafs 3.0), repris du paquet npm `@quran.ws/text` 0.1.0 (CC BY 4.0). Aucune lettre et aucun signe n'est modifié.
- **Police** `UthmanicHafs-v-3.0.ttf` : Complexe du Roi Fahd pour l'impression du Saint Coran. Usage et distribution libres ; vente et modification interdites. Le fichier est livré tel quel.
- **Traductions** : QuranEnc.com, reprises sans modification, avec leurs notes. Le nom du traducteur, la source et la version sont dans `index.json` et affichés sous chaque traduction, comme le demande QuranEnc.

| Langue | Édition | Clé QuranEnc |
| --- | --- | --- |
| fr | Rachid Maach | `french_rashid` |
| en | Saheeh International (Noor International Center) | `english_saheeh` |
| es | Muhammad Isa García | `spanish_garcia` |
| pt | Helmi Nasr (Rowwad Translation Center) | `portuguese_nasr` |
| ar | At-Tafsir Al-Muyassar (Complexe du Roi Fahd), une explication simple | `arabic_moyassar` |

À l'écran seulement : le numéro que l'édition espagnole écrit devant chaque verset passe dans le médaillon, et un commentaire arabe commun à plusieurs versets est écrit une seule fois, avec tous leurs numéros. Un signe comme « ! » ou « : » ne passe jamais seul à la ligne. Les mots, eux, ne changent pas.

## Contrôles
- 114 sourates, 6 236 versets, 604 pages de 15 lignes, 30 parties ; chaque page commence et finit avec un verset.
- Texte arabe comparé, verset par verset, à deux autres éditions. quran.com : 322 604 lettres identiques, une seule graphie de signe diffère (17:7). QuranEnc : aucune lettre et aucun signe de différence ; ce contrôle est refait à chaque reprise d'une traduction, qui est refusée si un seul verset diffère.
- Chaque traduction a ses 6 236 versets, sans vide ni caractère abîmé.
- `index.json` contient l'empreinte SHA-256 de chaque bloc. Le lecteur refuse d'afficher un bloc dont l'empreinte ne correspond pas.
- `node --test tests/coran.test.mjs` refait les contrôles qui ne demandent pas Internet.

Fabrication : `outils/coran/construire.mjs` (texte) et `outils/coran/traductions.mjs` (traductions).
