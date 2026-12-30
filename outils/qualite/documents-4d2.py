# Les trois tableaux longs de la phase 4D.2, écrits depuis les données : python3 outils/qualite/documents-4d2.py
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
lire = lambda f: json.load(open('docs/qualite/v11/'+f)); D = 'docs/science/phase-4d2/'; c = lambda s: str(s if s is not None else '').replace('|', '/').replace('\n', ' ')
L = lire('livres.json'); l = L['livres']; oui = lambda v: 'oui' if v is True else 'non' if v is False else c(v)
t = '| Livre | Texte | Index du moteur | Le plan peut le nommer | Droit IA | Donné à l’IA en essai | Reçu | Cité | Ce qui bloque |\n|---|---|---|---|---|---|---|---|---|\n'
for x in l: t += f"| {c(x['titre'])} (`{x['id']}`) | {x['texte']} | {'oui' if x['indexe'].startswith('index du moteur') else 'choix contrôlé' if x['indexe'] is not False and 'choix' in str(x['indexe']) else 'non'} | {oui(x['nommable_par_le_plan'])} | {oui(x['autorise_ia'])} | {oui(x['selectionnable'])} | {x['reponses_transmis']} | {x['reponses_cite']} | {c(x[[k for k in x if k.startswith('bloqu') or k == 'blocage'][0]] if [k for k in x if k.startswith('bloqu') or k == 'blocage'] else '')} |\n"
reste = [x for x in l if not x['selectionnable'] and x['autorise_ia'] == 'oui']; print(len(l), len(reste), sum(x['texte'] == 'complet' for x in reste), list(l[0]))
open(D+'01_AUDIT_DES_47_OUVRAGES.md', 'w').write(f"""# 01 — Les 47 ouvrages, un par un
> Lu dans le code et dans les traces des essais, par programme (`outils/qualite/livres-4d2.mjs`). Aucune édition imprimée n'a été comparée. Aucun livre ouvert avant la campagne payante.

| | Nombre |
|---|---|
| Livres avec un texte dans l'app | 47 |
| Complets / partiels | 32 / 15 |
| Indexés dans le moteur | 7 |
| Aux droits « oui » pour l'IA | 46 (al-Mukhtasar est « à confirmer ») |
| **Que le moteur peut donner à l'IA, en version d'essai** | **15** |
| Que le site en ligne peut donner à l'IA | 9 |
| Possédés, autorisés, jamais reliés | 31, dont {sum(x['texte'] == 'complet' for x in reste)} complets |

« Reçu » et « Cité » comptent des réponses, sur tous les essais enregistrés, les huit de la 4D.2 comprises. Édition, campagne par campagne, parties absentes : `docs/qualite/v11/livres.csv`.

- Les six recueils de hadiths ne sont pas cherchés en entier : l'IA reçoit un **choix contrôlé** (Bukhari 1 106 hadiths, Muslim 1 226, Abu Dawud 602, Tirmidhi 642, an-Nasa'i 991, Ibn Majah 854).
- As-Sa'di et Ibn Kathir s'ouvrent par le verset, jamais par une recherche de mots.
- Al-Mughni, al-Mabsut et al-Umm s'ouvrent si la question compare des avis ou si le plan les nomme.

{t}""")
R = lire('rejeu-34.json'); b = R['bilan']
t = '| Erreur | Question | Ce qui n’allait pas | Aujourd’hui | Constat | Effet sur le sens | Risque restant |\n|---|---|---|---|---|---|---|\n'
for x in R['erreurs']: t += f"| {x['id']} | {', '.join(x['question'])} | {c(x['erreur'])} | **{x['decision_aujourdhui']}** | {c(x['constat'])} | {c(x['effet_sur_le_sens'])} | {c('la phrase piège est refusée depuis la 4D.2' if x['id'] == 'E050' else x['risque_restant'])} |\n"
open(D+'03_REJEU_DES_ERREURS_DU_VERIFICATEUR.md', 'w').write(f"""# 03 — Les 34 erreurs du vérificateur, rejouées
> 0 $. Les anciennes réponses de l'IA repassent dans le contrôle d'aujourd'hui, avec les mêmes sources. Lecture par une IA seule.

| Résultat | Erreurs |
|---|---|
| Corrigée hors ligne | {b['corrigée hors ligne']} |
| Corrigée en partie | {b['corrigée en partie hors ligne']} |
| Pas corrigée | {b['pas corrigée']} |
| Pas corrigée par le programme, absente quand la vraie IA a répondu de nouveau | {b['pas corrigée par le programme, absente avec la vraie IA en 4C']} |
| Non mesurable, trace trop ancienne | {b['non mesurable']} |

**16 sur 34, soit 47 %** (16 sur 29 mesurables, 55 %). Ce n'est pas « 37 % des erreurs de l'app corrigées » : c'est 16 erreurs connues sur 93, soit 17 %.

## Laisse-t-il passer des fautes ?
- 58 refus notés en 4A. Les 35 injustes : 30 gardés aujourd'hui. Les 23 justes ou défendables : **les 23 restent refusés**.
- 2D, 3A et 3B : 23 phrases autrefois refusées sont gardées, 20 restent refusées, aucune n'a fait le chemin inverse.
- Phrases pièges écrites en 4C : une fausse passait encore, « ne permet pas d'ignorer l'avis majoritaire ». **Elle est refusée depuis la 4D.2.** Il reste deux défauts, dans l'autre sens : deux phrases justes refusées.
- Limite : ces phrases sont connues. Une faute d'une forme nouvelle peut passer. Garder plus de phrases n'est pas, en soi, un progrès.
- E085 : la 4D.1 la disait corrigée. **C'était faux**, elle reste refusée au rejeu ; la vraie IA l'a écrite autrement en 4D.2 et la distinction a été gardée.

## Le contrôle à quatre niveaux, écrit après les essais
| Niveau | Ce qu'il fait |
|---|---|
| 1. Preuve suffisante | garde la phrase et sa référence |
| 2. Information incomplète | nomme les mots à chercher, ne présente jamais la phrase comme définitive |
| 3. Incertitude | garde ce qui est sûr, dit la limite, propose une précision à demander |
| 4. Erreur démontrée | retire la partie fausse, garde les phrases indépendantes |

- `api/_quatre.js` classe ; **il ne lève aucun refus**. Les protections contre les citations inventées sont inchangées.
- Rejeu des 28 réponses de la 4A et de la 4C : textes **identiques** avec et sans. Donc aucune régression, mais **aucun gain démontré** non plus.
- En 4D.2, quatre avertissements de limite ont été affichés, dont trois inutiles : ces trois-là disparaissent avec le nouveau réglage.
- Une règle dont la condition a été retirée reçoit maintenant un avertissement : elle ne devient plus absolue en silence.
- Le programme ne sait pas couper une phrase en deux. Au niveau 3, sans correction de l'IA, la phrase entière part.
- La recherche complémentaire du niveau 2 est préparée, pas lancée : elle demanderait un appel de plus.
- **Jamais essayé avec la vraie IA.** Retour en arrière : `NOUR_CONTROLE=4c`.

## Erreur par erreur
Phrases, preuves, ancienne et nouvelle décision : `docs/qualite/v11/rejeu-phrases.json`.

{t}""")
X = lire('erreurs.json'); b = X['bilan']; NOMS = dict(A='livre absent', B='partie absente', C='livre fermé', D='recherche', E='passage coupé ou laissé dehors', G='terme sans définition', I='langue', J='raisonnement', K='vérificateur', L='découpage', T='technique')
t = '| Erreur | Question | Défaut | Cause | Autres causes | État | Correction disponible | Essai hors ligne | Essai réel | Livre possédé utile | Livre absent | Expert | Risque restant |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n'
for x in X['erreurs']: t += f"| {x['id']} | {', '.join(x['questions'])} | {c(x['defaut'])} | {NOMS.get(x['cause'], x['cause'])} | {', '.join(x['causes_secondaires'])} | **{x['etat']}** | {c(x['correction'])} | {c(x['hors_ligne'])} | {c(x['vraie_ia'])} | {oui(x['livre_existant'])} | {oui(x['livre_absent'])} | {oui(x['expertise_humaine'])} | {c(x['risque'])} |\n"
open(D+'10_ETAT_DES_93_ERREURS.md', 'w').write(f"""# 10 — Les 93 erreurs aujourd'hui
> Suivi de 93 défauts **connus**. Il ne mesure pas la fiabilité de l'app : chaque réponse neuve peut en montrer d'autres. Décisions d'une IA, aucune relecture humaine.

| État | Erreurs |
|---|---|
""" + ''.join(f'| {k[0].upper()+k[1:]} | {v} |\n' for k, v in b['etats'].items()) + f"""
- « Absente d'un essai réel ultérieur » : vue absente une fois ou deux. **Ce n'est pas « résolue ».**
- Les trois erreurs critiques (E020, E021, E054) ne se sont pas reproduites.
- Un livre déjà possédé aiderait dans {b['livre_existant']} cas ; un livre ou une partie absente manque dans {b['livre_absent']} ; une personne qualifiée est souhaitable dans {b['expertise_humaine']}.
- Les 13 erreurs de raisonnement n'ont reçu **aucune** correction propre.

Données : `docs/qualite/v11/erreurs.json`, refaites par `outils/qualite/registre-4d2.py`.

{t}""")
