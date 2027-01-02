"""python3 outils/coran-04c/dossiers.py <acces-600.json> — registre unique des dossiers pour une personne qualifiée, et les 30 premiers.
Réunit, sans rien recopier des textes : CORAN 04 (549), second balayage (587 à trancher + 13 erreurs), BIBLIO 01B.4 (561). Un dossier = un passage ou un sujet ; une « décision » réunit les passages qu'une même réponse peut régler."""
import collections as C, csv, json, sys
D = 'docs/science/'; lire = lambda f: list(csv.DictReader(open(D + f, encoding='utf-8-sig'))); acc = json.load(open(sys.argv[1]))
A = [x for x in lire('coran-04/registre-2422.csv') if x['expertise_humaine'] != 'non']; B = [x for x in lire('coran-04b/registre-1358.csv') if x['decision_humaine']]; E = {x['identifiant']: x['empreinte_du_passage'] for x in lire('coran-04/registre-angle-mort.csv')}; U = lire('biblio-01b4/conseil/registre-unique.csv')
L = []
for x in A:
    err = x['categorie'] in ('12', '13', '14'); nour = x['nour_ia'] == 'transmis'; L.append(dict(identifiant=x['identifiant'], origine='CORAN 04', famille='erreur de copie démontrée' if err else {'7': 'lecture possible', '8': 'lecture documentée', '9': 'explication mêlée', '15': 'hadith à reconnaître'}.get(x['categorie'], 'écart à trancher'), ouvrage=x['livre'], lieu=x['repere'], verset=x['reference_supposee'], discipline={'relecteur des hadiths': 'hadith', 'spécialiste des lectures': 'lectures coraniques', "ouvrir l'édition imprimée": 'éditions imprimées'}.get(x['expertise_humaine'], 'texte coranique'), competence=x['expertise_humaine'], risque='fort' if x['gravite'] == 'forte' else 'élevé' if err else 'moyen' if x['gravite'] == 'moyenne' else 'faible', public='oui', nour='oui' if nour else 'non', imam='hadith commun' if x['espace_imam'] != 'non' else 'non', cle=x['empreinte_du_passage']))
for x in B:
    err = x['classe'] == 'erreur démontrée'; a = acc[x['identifiant']]; L.append(dict(identifiant=x['identifiant'], origine='second balayage', famille='erreur de copie démontrée' if err else 'voyelle à trancher' if 'voyelle' in x['motif'] else 'lettre à trancher', ouvrage=x['livre'], lieu=x['repere'], verset=x['verset'], discipline='éditions imprimées' if err else 'texte coranique', competence="ouvrir l'édition imprimée" if err else 'relecteur du Coran', risque='élevé' if err else 'moyen', public='oui', nour='oui' if a['nour'] == 'transmis' else 'non', imam='hadith commun' if a['preches'] == 'oui' else 'non', cle=E[x['identifiant']]))
for x in U: L.append(dict(identifiant=x['identifiant'], origine='BIBLIO 01B.4', famille=x['probleme'], ouvrage=x['reference'].split(':')[0] if ':' in x['reference'] and ' ' not in x['reference'] else '', lieu=x['reference'], verset='', discipline=x['discipline'].lower(), competence=x['competence'], risque={'haute': 'élevé', 'moyenne': 'moyen', 'basse': 'faible'}[x['gravite']], public='selon la règle 01B', nour='non', imam='non', cle=x['identifiant'], p=x['priorite']))
assert len({x['identifiant'] for x in L}) == len(L)
# Une même décision : même texte, ou même verset du même ouvrage relu par la même compétence
par = {}; tete = lambda i: i if par.setdefault(i, i) == i else tete(par[i]); vu = {}
for x in L:
    for k in (('t', x['cle']), ('v', x['ouvrage'], x['verset'], x['competence']) if x['verset'] else ('u', x['identifiant'])):
        if k in vu: par[tete(x['identifiant'])] = tete(vu[k])
        else: vu[k] = x['identifiant']; tete(x['identifiant'])
for x in L:
    x['decision'] = tete(x['identifiant']); err = 'erreur de copie' in x['famille']
    x['points'] = {'fort': 6, 'élevé': 4, 'moyen': 2, 'faible': 0}[x['risque']] + (5 if x['nour'] == 'oui' else 0) + (1 if err else 0) + (2 if x.get('p') == '1' else 0) + (1 if 'donné à l’IA' in x['famille'] or x['discipline'] in ('fiqh', 'fondements du droit') else 0)
    x['urgence'] = 'haute' if x['points'] >= 7 else 'moyenne' if x['points'] >= 4 else 'basse'
L.sort(key=lambda x: (-x['points'], x['discipline'], x['identifiant']))
CH = ['identifiant', 'decision', 'origine', 'famille', 'ouvrage', 'lieu', 'verset', 'discipline', 'competence', 'risque', 'urgence', 'points', 'public', 'nour', 'imam']
def ecrire(f, X, ch):
    with open(D + 'coran-04c/' + f, 'w', encoding='utf-8-sig', newline='') as o: w = csv.DictWriter(o, ch, extrasaction='ignore'); w.writeheader(); w.writerows(X)
ecrire('dossiers-uniques.csv', L, CH)
# 30 dossiers : un par décision ; d'abord ce que l'IA peut recevoir et les sens renversés, puis une part pour chaque discipline
T, prises = [], set()
def prendre(X, n):
    for x in X:
        if n <= 0: break
        if x['decision'] not in prises: prises.add(x['decision']); T.append(x); n -= 1
coran = [x for x in L if x['origine'] != 'BIBLIO 01B.4']; prendre([x for x in coran if x['risque'] == 'fort'], 3); prendre([x for x in coran if x['nour'] == 'oui'], 15); bib = [x for x in L if x['origine'] == 'BIBLIO 01B.4' and x['points'] >= 6]
prendre([x for x in bib if x['discipline'] in ('fiqh', 'fondements du droit')], 4); prendre([x for x in bib if x['discipline'] == 'chaînes de transmission'], 2); prendre([x for x in bib if x['discipline'] == 'hadith'], 30 - len(T)); assert len(T) == 30
QUESTION = {'texte coranique': 'Le mot cité dans cet ouvrage est-il une faute de copie, une lecture reçue, ou l’usage de l’auteur ?', 'éditions imprimées': 'Que porte l’édition imprimée à cet endroit ?', 'hadith': 'Quel savant a jugé ce récit, dans quel livre, et avec quelle réserve ?', 'chaînes de transmission': 'Quelle chaîne ce jugement vise-t-il ?', 'fiqh': 'La réponse est-elle juste, complète, avec ses conditions ?', 'fondements du droit': 'Ce texte prouve-t-il ce qu’on lui fait dire ?'}
for i, x in enumerate(T, 1): x['rang'] = i; x['question'] = QUESTION[x['discipline']]; x['conclusion_de_la_personne'] = ''; x['source_consultee'] = ''
ecrire('prioritaires-30-etape-1.csv', T, ['rang', 'identifiant', 'discipline', 'competence', 'ouvrage', 'lieu', 'verset', 'question', 'conclusion_de_la_personne', 'source_consultee']); ecrire('prioritaires-30-etape-2.csv', T, ['rang', 'identifiant', 'famille', 'risque', 'urgence', 'nour', 'origine'])
K = [x for x in coran]; print('coran', len(K), 'décisions', len({x['decision'] for x in K}), '| biblio', len(L) - len(K), '| total', len(L), 'décisions', len({x['decision'] for x in L}))
for k in ('urgence', 'risque', 'discipline', 'nour', 'imam'): print(k, dict(C.Counter(x[k] for x in L)))
print('30 :', C.Counter(x['discipline'] for x in T)); print('textes distincts (coran)', len({x['cle'] for x in K}))
