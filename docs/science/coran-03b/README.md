# CORAN 03B — contrôle indépendant, version privée, protections du dehors

01/01/2027. 0 $, aucun appel à l'IA, rien en production, rien dans `main`, aucun fichier du Coran modifié. Relecture humaine : aucune.

**Version privée** : https://nimax-cx0t6yk80-anaselou-6609s-projects.vercel.app (compte Vercel du projet). Code : commit `c6894f2`. Bouton rouge « Vérifier », réservé à cet aperçu.

| Mission | Document |
|---|---|
| 1. Les cinq empreintes | `01-EMPREINTES.md` |
| 2 et 3. Citations, lot inédit, sortie structurée | `02-CRITERES.md`, `03-CITATIONS.md`, `premiere-mesure.txt` |
| 4. Les 50 blocages à tort | `04-FAUX-BLOCAGES.md` |
| 5. Contrôle modifié | `05-CONFIANCE.md` |
| 6. GitHub et Vercel | `06-GITHUB-VERCEL.md` |
| 7. Surveillance | `07-SURVEILLANCE.md` |
| 8 et 9. Version privée | ci-dessous |
| 10. CORAN 04 | `10-CORAN-04.md`, `registre-passages.csv` |
| 11. Deux fichiers | `11-GUIDE-DEUX-FICHIERS.md` |

## Les 18 réponses
1. **Pourquoi deux codes « corpus » ?** L'un est l'empreinte des 31 fichiers du Coran, l'autre celle de la fiche de contrôle qui la contient. Deux objets, donc deux codes.
2. **Empreinte initiale retrouvée ?** Oui, à l'identique, à tous les endroits.
3. **6 236 versets identiques à l'officiel Hafs 3.0 ?** Oui : 6 236 sur 6 236, même ordre, mêmes pages.
4. **Les deux citations manquées ?** Détectées, par une règle générale.
5. **Altérations qui passent encore, lot inédit ?** À la première mesure : 2 sur 564 présentées comme du Coran, 10 sur 288 glissées sans annonce. Après retouche, sur un autre tirage : 0 et 9.
6. **Textes justes bloqués ?** 27 sur 501 (38 avant). Sur les 50 cas connus, 27 restent. En arabe, ce n'est pas mieux qu'avant.
7. **31 fichiers inchangés ?** Oui, strictement.
8. **Version privée identique au code testé ?** Oui pour tout le code du commit, sauf 6 fichiers voulus : le menu dans `index.html` et la clé de l'IA coupée dans 5 fichiers du serveur. Un fichier en plus, le menu.
9. **Aperçu ouvert et contrôlé ?** Oui, hébergé, sur cinq appareils **simulés**. Aucun vrai téléphone.
10. **Modifier le programme de contrôle permet-il de contourner ?** **Oui**, dans 3 attaques sur 9. Seul un témoin gardé ailleurs le voit, et après coup.
11. **Protections du dehors nécessaires ?** `main` protégée, témoin sur un compte séparé, sceaux chez toi, clé Vercel limitée.
12. **Actions personnelles ?** Cinq, dans `06-GITHUB-VERCEL.md`, partie B.
13. **Surveillance gratuite possible ?** Oui, prête et essayée, non activée.
14. **Deux fichiers prêts ?** Oui. `code.json` est nouveau : il remplace celui d'avant.
15. **Pourquoi 2 422 ?** Mêmes livres, mêmes passages examinés ; l'ancien calcul tirait au hasard en cas d'égalité. Pas de nouvelles fautes.
16. **Risques restants ?** Les fragments très courts, des textes justes retirés, les variantes de lecture renvoyées à un spécialiste, des livres fautifs à la source, un accès d'administrateur, l'avis affiché jamais relu dans les 20 langues. Et, tant que rien n'est publié, **le site public n'a aucune de ces protections**.
17. **Prêtes à publier ?** Techniquement oui. Avant : ton essai sur ton téléphone et ton accord.
18. **Coût ?** 0 $.

## Version privée : contrôles
| Contrôle | Résultat |
|---|---|
| Sans compte | refusé, page et fichiers |
| Fichiers reçus par Vercel (7 268) | 7 262 identiques au commit, 6 différents voulus, 1 en plus |
| Fichiers relus depuis l'adresse (1 163) | 1 162 identiques, `index.html` différent, voulu |
| 31 fichiers du Coran, polices, protections | identiques, par deux programmes |
| IA | clé coupée : Nour et les savants répondent « indisponible » |
| Production | inchangée |
| Clés temporaires | révoquées |

Essais dans un vrai navigateur, sur l'adresse hébergée, appareils **simulés** : 12 écrans chacun (livre 3D, al-Fatiha, al-Baqara, 52:37, page aux signes, mémorisation, ancien prêche, référence valide, citation bloquée, savant, traduction, PDF), puis 31 fichiers, mode avion, sens de lecture, erreurs, appels à l'IA.

| Appareil | Langue | Résultat |
|---|---|---|
| Android | français | tout passe |
| Petit téléphone, 320 px | français | tout passe |
| iPhone | arabe | tout passe |
| Tablette | ourdou | tout passe |
| Ordinateur | français | tout passe |

Langue changée par le bouton (arabe, ourdou, français) et trois tailles de texte : rien ne déborde, le verset garde sa police et ses lettres exactes.

À savoir : une première série a échoué par endroits. Deux causes, dans l'essai et non dans l'app : des délais trop courts, trois livres 3D ouverts ensemble sur une machine sans carte graphique. L'essai signalait aussi une demande à `/api/imam` sur Android, petit téléphone et iPhone : c'est « rendre les textes exacts », sans IA ; vérifié dans le code, et le nouveau passage Android est sans réserve.

L'IA étant coupée, le menu montre des exemples écrits à la main et marqués comme tels. Une altération y est fabriquée dans la page, jamais enregistrée ni servie.

## Refaire
```
python3 outils/coran-protection/controle.py verifier
node outils/coran-protection/seconde.mjs dossier .
node tests/coran-hostile/mesurer-03b.mjs
python3 tests/coran-hostile/alerte.py
python3 tests/coran-hostile/attaque-controle.py
```
