"""Écrit les documents chiffrés de la 4D.3 (01, 07, 09) depuis les données : python3 outils/qualite/documents-4d3.py"""
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); lire = lambda n: json.load(open('docs/qualite/v12/'+n)); D = 'docs/science/phase-4d3/'
T, C, R, O = lire('trompeurs.json'), lire('comparaison.json'), lire('erreurs-34.json'), lire('ouvrages-31.json'); v = lambda x: str(x).replace('.', ',')
a, b = T['total']['avant'], T['total']['apres']; pct = lambda x, y: v(round(100*x/y, 1))+' %'
t = f"""# 01 — Les passages trompeurs : 11 % puis 13 %

**Le nombre a baissé : {a['trompeurs']} avant le tri, {b['trompeurs']} après.** Le pourcentage monte parce que le total diminue plus vite. Ce n'est ni une vraie hausse, ni un vrai progrès. Aucun passage trompeur n'a été cité dans une réponse.

Rejeu gratuit des plans déjà payés. Notes d'une IA seule. Les commentaires de versets ne sont pas dans ce rejeu.

## Toutes questions
| | Sans tri | Avec tri |
|---|---|---|
| Passages | {a['passages']} | {b['passages']} |
| dont notés (dénominateur) | {a['notes']} | {b['notes']} |
| Hors sujet | {a['hors_sujet']} ({pct(a['hors_sujet'], a['notes'])}) | {b['hors_sujet']} ({pct(b['hors_sujet'], b['notes'])}) |
| Trompeurs | {a['trompeurs']} ({pct(a['trompeurs'], a['notes'])}) | {b['trompeurs']} ({pct(b['trompeurs'], b['notes'])}) |
| dont critiques | {a['critiques']} | {b['critiques']} |
| Trompeurs cités | {a['trompeurs_cites']} | {b['trompeurs_cites']} |

Avec le même dénominateur qu'avant, {b['trompeurs']} passages sur {a['notes']} feraient {pct(b['trompeurs'], a['notes'])}. L'écart de 1,7 point vient donc du dénominateur.

## Par paire
| Question | Passages | Hors sujet | Trompeurs | Critiques | Cités | Retirés | Conservés |
|---|---|---|---|---|---|---|---|
"""
for q in T['questions']: x, y = q['avant'], q['apres']; t += f"| {q['question']} | {x['passages']} → {y['passages']} | {x['hors_sujet']} → {y['hors_sujet']} | {x['trompeurs']} → {y['trompeurs']} | {x['critiques']} → {y['critiques']} | {x['trompeurs_cites']} → {y['trompeurs_cites']} | {len(q['supprimes'])} | {y['passages']} |\n"
t += "\nTrois passages n'avaient pas de note : Q01 `mabsut/30:28`, Q15 `mughni/13:159` et `malik/1337`. Les deux de Q15 ont été notés depuis : preuves principales.\n\n**Conclusions incorrectes causées par un passage trompeur : aucune vue** dans les huit réponses.\n\n## Chaque passage trompeur\nTous sont des textes réels, bien copiés. « Trompeur » parle de leur usage pour cette question, pas de leur valeur.\n\n| Question | Passage | Pourquoi il trompe ici | La recherche qui l'a ramené | Mots communs | Après tri |\n|---|---|---|---|---|---|\n"
for p in T['passages']: t += f"| {p['question']} | `{p['passage']}`{' **critique**' if p['classe'] == 'I' else ''} | {p['pourquoi']} | {p['recherche_proche']} | {round(100*p['couverture'])} % | {'gardé' if p['apres_tri'] else 'retiré'} |\n"
pleins = sum(p['couverture'] == 1 for p in T['passages'])
t += f"""
## La cause
{pleins} sur {len(T['passages'])} contiennent **tous** les mots d'une recherche générale : « la certitude et le doute », « raccourcir la prière ». Le tri compte des mots ; il ne voit pas que l'acte ou la situation est autre.

## Cinq choses à ne pas confondre
| | Question posée |
|---|---|
| Texte authentique | Vient-il bien de ce livre ? |
| Pertinent | Parle-t-il du sujet ? |
| Applicable | Parle-t-il de **ce cas** ? |
| Preuve suffisante | Prouve-t-il toute la phrase ? |
| Conclusion justifiée | La réponse suit-elle des preuves ? |

Un passage trompeur passe les deux premières et échoue à la troisième.
"""
open(D+'01_ANALYSE_DES_11_ET_13_POUR_CENT.md', 'w').write(t)
B = R['bilan']; P = R['toujours_presentes']
t = f"""# 07 — L'état des 34 erreurs du vérificateur

**{P['en_partie']+P['non_corrigees']} persistent**, dont {P['en_partie']} en partie. Parmi elles, {P['dont_absentes_en_reel']} n'étaient plus là dans une vraie réponse, sans que le programme y soit pour quelque chose.

| Statut | Nombre |
|---|---|
""" + ''.join(f'| {k} | {n} |\n' for k, n in B.items()) + f"| **Total** | **{sum(B.values())}** |\n\n« Confirmée par essai réel » veut dire : la faute n'est pas revenue sur la même question. Cela ne prouve pas qu'elle ne reviendra jamais. Les 34 avis sont d'une IA ; aucun n'a de validation humaine. Cinq demandent en plus qu'une personne lise le texte religieux : " + ', '.join(x['id'] for x in R['erreurs'] if x['texte_religieux_a_faire_relire']) + ".\n\n| | Question | Erreur | Gravité | Statut | Preuve |\n|---|---|---|---|---|---|\n"
for x in R['erreurs']: q = x['question']; t += f"| {x['id']} | {', '.join(q) if isinstance(q, list) else q} | {x['erreur']} | {x['gravite']} | {x['statut']} | {x['preuve']} |\n"
t += "\n## Erreurs nouvelles, vues pendant la 4D.3\n| | Question | Erreur | État |\n|---|---|---|---|\n| N1 | Q15 B | sept questions au lecteur supprimées avec une phrase refusée ailleurs | corrigée, prouvée par un test seulement : la trace ne garde pas les liens donnés par la seconde lecture, le rejeu ne peut donc pas le montrer |\n| N2 | Q15 B | la réponse directe, qui refusait seulement de généraliser, refusée | corrigée au rejeu, test écrit |\n| N3 | Q14 A, R12 A | « Pour savoir si… : je n'ai pas trouvé… » à la place d'une phrase | consigne changée, **jamais essayée** |\n| N4 | Q15 B | dix passages reçus des deux livres, aucun cité | ouverte |\n| N5 | R12 | le récit où le Prophète ﷺ a bu debout n'est pas montré ; al-Bukhari 5615, 5617 et 1637 sont hors du choix contrôlé | ouverte |\n| N6 | Q15 B | le contrôle a noté « réponse essentielle gardée » alors qu'elle était partie | ouverte ; sans effet dans ce cas depuis N2 |\n"
open(D+'07_ETAT_DES_34_ERREURS.md', 'w').write(t)
t = """# 09 — Le registre des 31 ouvrages

**47 livres = 15 donnés à l'IA en essai + 31 possibles + 1 bloqué par son droit.** Le dernier est al-Mukhtasar : l'app l'affiche, mais son droit d'être donné à une IA reste « à confirmer ».

Zad al-Ma'ad et I'lam al-Muwaqqi'in restent dans les 31 : ils ne s'ouvrent qu'en essai privé.

| Groupe | Nombre |
|---|---|
""" + ''.join(f'| {k} | {n} |\n' for k, n in sorted(O['groupes'].items())) + "\nÉditions imprimées : **aucune identifiée** pour ces livres. Le classement, l'utilité, les risques et l'ordre sont l'avis d'une IA seule. Édition du fichier, licence et nombre de passages : `docs/qualite/v12/ouvrages-31.csv`.\n\n" + open('docs/qualite/v12/ouvrages-31.md').read()
open(D+'09_REGISTRE_DES_31_OUVRAGES.md', 'w').write(t); print('écrits', pleins)
