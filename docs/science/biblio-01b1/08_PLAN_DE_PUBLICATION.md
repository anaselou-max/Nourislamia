# Plan de publication — rien n'est fait sans accord

| | Contenu |
|---|---|
| **Indispensable** | degrés sous le bon nom, réserves, 15 hadiths retirés de l'IA, faux consensus, « Texte intégral » du Muwatta' et d'al-Umm |
| Facultatif | fiche « Informations scientifiques », descriptions neutres, titre de Bidayat |
| Séparé | suspension d'al-Mukhtasar (`NOUR_SANS=mukhtasar`) |

**Version minimale urgente** : `attributions-hadith.js`, `attributions-donnees.js`, `livres.js`, `imam-document.js`, `api/_imam.js`, `outils/deployer.py`, et les textes des mentions. Elle est possible, mais n'a pas été construite ni essayée à part. La branche entière, elle, a été essayée : c'est elle que je conseille.

**Risques** : moins d'avis affichés, 71 hadiths sans degré, traductions non relues, 5 406 hadiths au lieu de 5 421 pour l'IA.

**Étapes, après accord** : fusion dans `main`, `python3 outils/deployer.py production`, puis contrôles.
**Contrôles** : abudawud 2, tirmidhi 356 et 413, nasai 3242, Muwatta', Bidayat, un PDF, l'Espace Imam, l'arabe.
**Retour en arrière** : remettre la publication `dpl_FaAixMeaa1PJKzC5FR6cxyuijoHR` dans Vercel. Aucune donnée ni base à défaire.

**Ce que la mise en ligne ne corrige pas** :
- PDF et partages déjà faits ;
- réponses gardées sur l'appareil, avec leur ancien degré ;
- sans connexion, l'ancienne version reste jusqu'à la prochaine ouverture avec réseau.

**Note proposée** : « Correction : dans quatre recueils, des jugements d'al-Albani et des paroles d'at-Tirmidhi étaient affichés sous le nom d'autres savants. Nous les avons retirés. Si tu as enregistré un PDF ou une réponse avant cette date, vérifie le degré indiqué. »
