# Apprendre l'arabe : données, sources et licences

## Dictionnaire (`dico/`)
Écrit par `python3 outils/arabe/dictionnaire.py`, jamais à la main.

| Source | Ce qui vient d'elle | Licence |
|---|---|---|
| Wiktionnaire anglais, extrait wiktextract du 01/10/2026 (`DataDock/wiktextract`, Hugging Face) | entrées, sens anglais, formes, racines, exemples traduits, tables de traduction | CC BY-SA 4.0 |
| Wiktionnaire français, extrait wiktextract de 2026 (`Matjiii/MTranslate-Wiktextract-Multilingual`, Hugging Face) | entrées, sens français, tables de traduction | CC BY-SA 4.0 |
| `outils/arabe/mots-lecons.json` | quelques traductions des mots des leçons, écrites pour Nour Islamia quand les sources n'en donnent pas de simple | signalées sur la fiche, sans relecture humaine |

La licence demande de nommer la source et de garder la même licence : **tout le dossier `dico/` est donc sous CC BY-SA 4.0**. Chaque fiche renvoie vers ses sources.

- Le nombre d'entrées par langue est compté dans `dico/bilan.json`, puis affiché tel quel dans l'app.
- Une traduction sans voyelles qui peut désigner plusieurs mots est laissée de côté : on ne devine pas.
- Les mots grossiers et les dialectes sont écartés. Les citations du Coran ne sont pas reprises : la fiche ouvre le verset dans le lecteur.
- Aucune définition arabe-arabe n'est disponible ; l'app le dit.

### Familles de mots (`dico/racines/`)
Écrites par `node outils/arabe/racines.mjs` d'après la racine déjà notée dans chaque fiche : 1 773 racines d'au moins deux mots. Aucune racine n'est devinée. À relancer après un changement du dictionnaire.

## Voix (`voix/`)
Écrites par `outils/arabe/voix.py`. Voix de synthèse « Yara » (ElevenLabs, par Higgsfield), une seule voix partout. **Aucune personne ne l'a encore validée.**

- 28 noms de lettres, 84 sons (lettre et voyelle courte), et les mots de `liste.json`.
- Mots : gardés seulement si un programme d'écoute de l'arabe voyellé (`rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v3`, Apache-2.0) entend les bonnes consonnes et aucune voyelle contraire. Il lui arrive de ne pas noter une voyelle : ce cas est accepté.
- Sons : confirmés par un classement appris sur des lecteurs humains (`Reinjin/Pelafalan_Huruf_Hijaiyah`, AFL-3.0, utilisé pour contrôler, jamais publié), ou, pour huit d'entre eux (تَ تُ دُ صِ ضُ ضِ ظِ لَ), par le programme d'écoute pour la consonne et par le classement pour la voyelle.
- Noms des lettres : le programme d'écoute entend la bonne consonne ou une très proche. Le classement confirme 24 noms sur 28 ; il hésite pour ت، د، س، ف.
- **À écouter en premier par une personne compétente** : les huit sons et les quatre noms ci-dessus. Le classement leur préférait une lettre voisine (تُ entendu proche de دُ, صِ de سِ, ظِ de غِ).
- Sans voix confirmée, la fiche dit « Pas encore d'enregistrement fiable » : jamais de voix de remplacement.

## Lettres (`lettres.json`) et textes (`textes/`)
Ordre, noms, formes et exemples des 28 lettres. Textes écrits par IA dans les 20 langues, sans relecture humaine.
