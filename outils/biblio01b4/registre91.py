"""Registre des 91 hadiths que l'IA ne reçoit plus : pourquoi, quel risque, que faire. Aucun n'est remis. Un classement par programme, pas un avis religieux.
Usage : python3 -I outils/biblio01b4/registre91.py"""
import collections, csv, json, pathlib
D = pathlib.Path(__file__).resolve().parents[2] / 'docs/science/biblio-01b4/donnees'
H = json.loads((D / 'les-91-brut.json').read_text()); R = {l['recueil'] + ':' + l['numero']: l for l in csv.DictReader(open(D / 'les-91-relecture.csv', encoding='utf-8-sig'))}; J = json.loads((D / 'les-91-rejeu.json').read_text())
QUINZE = 'nasai:3242 nasai:2626 nasai:3261 nasai:4281 ibnmajah:790 ibnmajah:1581 ibnmajah:1640 ibnmajah:3906 tirmidhi:356 tirmidhi:765 tirmidhi:782 tirmidhi:966 tirmidhi:2326 tirmidhi:2331 tirmidhi:2849'.split()
# Second témoin, cherché sur dorar.net (relayé par hdith.com) le 31/12/2026 : al-Albani, صحيح الترمذي, même numéro, même degré
DORAR = {f'tirmidhi:{n}' for n in (388, 1195, 1382, 2632, 2755, 2908, 2915, 2970)}
def classe(k, l):
    p, v = l['jugement'], l['valeur']
    if k in QUINZE: return ('indispensable', 'le savant s’est tu, notre base écrit pourtant « Sahih »' if 'سكت' in p else 'le jugement exclut ou change une partie du texte, et notre base a perdu cette précision', 'élevé : une phrase écartée par le savant pouvait servir de preuve', 'non en l’état', 'oui, hadith')
    if k == 'ibnmajah:2528': return ('défaut technique', 'le numéro porte deux récits ; le programme a comparé le jugement de l’un au texte de l’autre', 'moyen : numéro ambigu, le lien ouvre l’autre récit', 'oui, après séparation des deux récits', 'relecture simple')
    if not p: return ('défaut technique', 'la page de notre copie numérique ne porte aucun jugement ; dorar.net rapporte le même, sous le même numéro', 'faible', 'oui, après lecture de l’édition', 'relecture simple') if k in DORAR else ('expertise nécessaire', 'aucune page ne porte ce jugement, et dorar.net ne l’a pas rendu sous son nom', 'moyen : attribution sans preuve', 'pas avant une preuve', 'oui, hadith')
    if p == 'صحيح لغيره' or p == 'حسن لغيره': return ('par précaution', f'le savant écrit « {p} » (accepté grâce à d’autres voies), notre base écrit « {v} »', 'faible : le hadith reste accepté, la nuance est perdue', 'oui, en écrivant le mot exact', 'relecture simple')
    if {p, v} in ({'حسن صحيح', 'Sahih'}, {'صحيح', 'Hasan Sahih'}): return ('excessif', f'le savant écrit « {p} », notre base « {v} » : deux degrés acceptés, un mot de différence', 'faible', 'oui, en écrivant le mot exact', 'relecture simple')
    return ('par précaution', f'le savant écrit « {p} », notre base écrit un autre degré : « {v} »', 'moyen : degré changé, sans passer de faible à accepté', 'oui, en écrivant le mot exact', 'relecture simple')
par = collections.defaultdict(list); [par[k].append(f'{n} {d[0]}') for n, s in J['sets'].items() for d in s['det'] for k in d[1]]; dans = collections.defaultdict(list); [dans[k].append(f"{x['lot']} {x['id']}") for x in J['reponses'] for k in x['transmis']]; L = []
for x in H:
    k, l = x['k'], R[x['k']]; b, n = k.split(':'); c, motif, risque, retour, qui = classe(k, l); proches = [i for i, _ in J['hadiths'].get(k, [])]
    L.append({'reference': k, 'recueil': b, 'numero': n, 'variante': 'premier récit sous ce numéro dans le recueil de l’IA' if k != 'ibnmajah:2528' else 'second récit (2528~2) ; le lecteur ouvre le premier', 'avant': 'proposé à l’IA', 'maintenant': 'retiré de l’IA ; lisible dans la bibliothèque', 'ancien_jugement': f"{l['valeur']} (al-Albani)", 'jugement_lu_sur_la_page': l['jugement'], 'page': l['page'], 'reserve': 'oui' if x['r'] else 'non', 'classe': c, 'motif': motif, 'risque': risque, 'reintegration': retour, 'personne_qualifiee': qui, 'parmi_les_15': 'oui' if k in QUINZE else 'non',
              'plans_rejoues_touches': ' ; '.join(par[k]), 'reponses_ou_il_etait_transmis': ' ; '.join(dans[k]), 'cite_dans_une_reponse': 'non', 'texte_proche_encore_permis': ' '.join(proches)})
assert not any(x['cites'] for x in J['reponses'])
w = csv.DictWriter(open(D / 'registre-des-91.csv', 'w', encoding='utf-8-sig', newline=''), list(L[0])); w.writeheader(); w.writerows(sorted(L, key=lambda x: (x['classe'], x['recueil'], int(x['numero']))))
print(len(L), collections.Counter(x['classe'] for x in L), 'avec texte proche', sum(bool(x['texte_proche_encore_permis']) for x in L)); print('indispensables sans texte proche', [x['reference'] for x in L if x['classe'] == 'indispensable' and not x['texte_proche_encore_permis']])
