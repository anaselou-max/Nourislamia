# Le registre des 93 erreurs, mis à jour : python3 outils/qualite/registre-4d2.py
# Une erreur n'est jamais dite « résolue » : on dit ce qui a été essayé, comment, et ce qui reste. Décisions d'une IA, aucune relecture humaine.
import json, os
from collections import Counter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
lire = lambda f: json.load(open(f)); D = 'docs/qualite/v11/'
E = lire('docs/qualite/v10/erreurs.json'); E = E if isinstance(E, list) else E['erreurs']
K = {e['id']: e for e in lire(D+'rejeu-34.json')['erreurs']}; P = {}
for p in lire(D+'passages.json')['passages']: P.setdefault(p['erreur'], []).append(p)
ETATS = ['absente d’un essai réel ultérieur', 'corrigée hors ligne seulement', 'corrigée en partie', 'connexion préparée, éteinte', 'livre ouvert depuis, effet non revérifié', 'pas corrigée', 'non mesurable', 'texte absent de la bibliothèque']
O, H, PA, PR, OU, N, NM, AB = ETATS
# état, correction disponible, essai réel, ce qui manque
M = {
 **{i: (OU, 'les livres nommés sont ouverts en version d’essai depuis la 2C', 'question refaite en 2C ou après, disparition non relue ici', 'rien') for i in ('E002', 'E006', 'E009', 'E012', 'E013', 'E016')},
 'E011': (N, 'aucune : récit hors du choix contrôlé', 'non', 'livre possédé'), 'E018': (PR, 'livres possédés ouverts un par un : zadmaad 1:158 et fatawa 32:291 arrivent', 'non', 'livre possédé'),
 'E034': (N, 'aucune : récits hors du choix contrôlé, signalés seulement', 'non', 'livre possédé'), 'E047': (N, 'aucune : récits hors du choix contrôlé', 'non', 'livre possédé'), 'E056': (N, 'aucune : récits hors du choix contrôlé', 'non', 'livre possédé'), 'E066': (N, 'aucune : récit hors du choix contrôlé', 'non', 'livre possédé'),
 'E073': (N, 'livre ilam ouvert en privé : 4:556 et 4:558 arrivent, le passage 4:557 lui-même non', 'non', 'livre possédé'),
 'E007': (PA, 'tri 4D', 'tri essayé sur quatre autres questions en 4D.2', 'rien'), 'E023': (O, 'recherche refaite en 3A ; le passage arrive toujours', 'oui, reçu en 3A', 'rien'), 'E033': (PR, 'fatawa ouvert en privé : la même fatwa arrive par 21:298 à 21:300, pas par 21:292', 'non', 'livre possédé'),
 **{i: (NM, 'plan et livres nommés (3C, 4B)', 'non, question jamais refaite avec le plan', 'rien') for i in ('E022', 'E031', 'E040', 'E041', 'E045', 'E046')},
 'E049': (O, 'plan et livres nommés', 'oui, 4C et 4D.2', 'rien'), 'E054': (O, 'conditions et limites (4B)', 'oui, 4C', 'expert souhaitable'), 'E055': (O, 'plan et livres nommés', 'oui, 4C', 'rien'), 'E058': (O, 'plan et livres nommés', 'oui, 4C et 4D.2', 'rien'), 'E062': (O, 'plan et livres nommés', 'oui, 4C', 'rien'),
 'E083': (PA, 'mughni 13:159 arrive ; 13:158 et umm 55:552 non', 'oui, 4D.2 : le cas est traité par 13:159', 'rien'), 'E088': (N, 'aucune : mughni 33:48 ne remonte pas', 'non', 'rien'),
 'E014': (PA, 'passage choisi autour de la preuve depuis la 2D', 'oui, reçu en 2D et 3A', 'rien'), 'E084': (O, 'place à part pour les livres nommés (4B)', 'oui, reçu dans les deux réglages en 4D.2', 'rien'), 'E059': (O, 'suite d’un passage coupé (4B)', 'oui, les deux parties reçues en 4C et 4D.2', 'rien'),
 'E061': (AB, 'aucune : les parties d’al-Mughni sur la prière manquent', 'non', 'partie absente d’un livre possédé'),
 **{i: (AB, 'aucune', 'non', 'livre absent') for i in ('E025', 'E027', 'E063', 'E069', 'E074', 'E086', 'E092')}, 'E079': (AB, 'éléments voisins possédés seulement', 'non', 'livre absent'),
 'E051': (H, 'identité des références (4B) : 478 sur 478 réparées', 'non sur cette question', 'rien'),
 **{i: (N, 'aucune correction propre', 'non', 'rien') for i in ('E003', 'E004', 'E005', 'E017', 'E028', 'E029', 'E036', 'E039', 'E042', 'E043', 'E052', 'E057', 'E068', 'E072', 'E077', 'E089', 'E093')} }
REEL = {'E020': 'oui, pas reproduite en 2D ni 3A', 'E021': 'oui, pas reproduite en 2D ni 3A', 'E048': 'oui, réponse directe présente deux fois en 4D.2', 'E050': 'oui, réserve gardée en 4D.2', 'E082': 'oui, avis gardés en 4C et 4D.2', 'E076': 'oui, absente en 4C', 'E078': 'oui, absente en 4C', 'E060': 'oui, 4D.2 : réponse directe présente, mais une règle chaféite encore retirée sans tri', 'E081': 'oui, le défaut est toujours là deux fois en 4D.2', 'E085': 'oui, 4D.2 : la distinction est gardée dans les deux réglages, écrite autrement'}
EXPERT = {'E011', 'E018', 'E025', 'E027', 'E034', 'E054', 'E061', 'E063', 'E066', 'E069', 'E074', 'E079', 'E086', 'E092'}
r = []
for e in E:
    i = e['id']
    if i in K:
        k = K[i]; s = k['decision_aujourdhui']; et = NM if s == 'non mesurable' else H if s == 'corrigée hors ligne' else PA if s.startswith('corrigée en partie') else N
        if i in ('E020', 'E021', 'E048', 'E050', 'E082', 'E076', 'E078', 'E085'): et = O
        l = dict(etat=et, correction='contrôle corrigé (4B, 4C, 4D.2)' if et in (O, H, PA) and not s.startswith('pas') else 'aucune par programme', hors_ligne=s, vraie_ia=REEL.get(i, 'non'), besoin='livre absent' if i == 'E026' else 'rien', risque=k['risque_restant'])
        if i == 'E050': l['risque'] = 'la phrase piège du même modèle est refusée depuis la 4D.2 ; d’autres tournures inconnues restent possibles'
    else:
        a, c, v, b = M[i]; p = P.get(i, []); l = dict(etat=a, correction=c, hors_ligne='; '.join(f"{x['passage']} {x['aujourdhui']}" + (f", en privé {x['en_prive']}" if x['en_prive'] != x['aujourdhui'] else '') for x in p) or 'non mesuré', vraie_ia=v, besoin=b, risque='une seule réponse observée' if a == O else 'défaut possible à la prochaine réponse')
    r.append(dict(id=i, questions=e['questions'], defaut=e['defaut'], gravite=e['gravite'], cause=e['cause_principale'], causes_secondaires=e['causes_secondaires'], **l, livre_existant=l['besoin'] == 'livre possédé', livre_absent=l['besoin'] in ('livre absent', 'partie absente d’un livre possédé'), expertise_humaine=i in EXPERT))
assert len(r) == 93
b = dict(etats={s: sum(x['etat'] == s for x in r) for s in ETATS}, par_cause={c: dict(Counter(x['etat'] for x in r if x['cause'] == c)) for c in sorted({x['cause'] for x in r})}, critiques=[(x['id'], x['etat']) for x in r if x['gravite'] == 'critique'], livre_existant=sum(x['livre_existant'] for x in r), livre_absent=sum(x['livre_absent'] for x in r), expertise_humaine=sum(x['expertise_humaine'] for x in r))
json.dump(dict(note='Ce compte ne mesure pas la fiabilité de l’app : il suit 93 défauts connus. De nouveaux défauts apparaissent dans les réponses neuves. Décisions d’une IA, aucune relecture humaine.', bilan=b, erreurs=r), open(D+'erreurs.json', 'w'), ensure_ascii=False, indent=1); print(json.dumps(b, ensure_ascii=False, indent=0))
