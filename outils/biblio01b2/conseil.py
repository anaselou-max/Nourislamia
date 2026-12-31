"""Range les dossiers du Conseil par spécialité, gravité et priorité, à l'aveugle : l'étape 1 ne montre ni le motif, ni ce que le programme a lu. Personne n'est contacté.
Usage : python3 -I outils/biblio01b2/conseil.py"""
import collections, csv, pathlib
R = pathlib.Path(__file__).resolve().parents[2] / 'docs/science'; lire = lambda f: list(csv.DictReader(open(R / f, encoding='utf-8-sig'))); V = lire('biblio-01b1/conseil/etape-2-a-ouvrir-apres.csv'); C = {x['reference']: x for x in lire('biblio-01b2/donnees/les-34-cas.csv')}; T = {x['reference']: x for x in lire('biblio-01b2/donnees/temoin-du-lot.csv')}
ED = {'abudawud': 1726, 'tirmidhi': 1435, 'nasai': 829, 'ibnmajah': 1198}; O = []; vus = {x['reference']: x for x in V}
def spec(m, ref):
    if ref in C: return 'spécialiste des chaînes' if 'page sans jugement' in C[ref]['cause'] else 'spécialiste du hadith'
    return 'relecteur arabophone' if 'illisible' in m or 'indéterminable' in m else 'spécialiste des éditions' if 'provenance' in m or 'faux nom' in m or 'probable' in m else 'spécialiste du hadith'
for ref in [*vus, *(r for r in C if r not in vus)]:
    x = vus.get(ref); m = x['motif'] if x else 'cas étudié un par un'; p = float(x['priorite']) if x else 1; pr = 1 if p == 1 or ref in C else 2 if p <= 2.5 else 3
    O.append({'priorite': pr, 'gravite': 'haute' if p <= 2 or ref in C else 'moyenne' if p <= 4 else 'basse', 'specialite': spec(m, ref), 'reference': ref, 'motif': m, 'ancien_dossier': x['dossier'] if x else '', 'jugement_lu_par_le_programme': (C[ref]['jugement_lu_sur_la_page'] if ref in C else x['jugement_original']), 'cause_proposee': C[ref]['cause'] if ref in C else ''})
O.sort(key=lambda x: (x['priorite'], x['specialite'], x['reference'].split(':')[0], int(''.join(c for c in x['reference'].split(':')[1].split('~')[0] if c.isdigit())))); [x.__setitem__('dossier', f'E{i + 1:03d}') for i, x in enumerate(O)]
d = R / 'biblio-01b2/conseil'
with open(d / 'etape-1-a-remplir.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['dossier', 'priorite', 'specialite', 'reference', 'où lire le texte', 'savant qui a jugé', 'jugement exact, en arabe', 'une partie du texte est-elle exclue ?', 'édition imprimée et page', 'certitude', 'remarques'])
    for x in O: b, n = x['reference'].split(':'); w.writerow([x['dossier'], x['priorite'], x['specialite'], x['reference'], f'bibliothèque de l’app, {b}, hadith {n} ; édition en ligne https://shamela.ws/book/{ED[b]}', *[''] * 6])
with open(d / 'etape-2-a-ouvrir-apres.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, ['dossier', 'reference', 'gravite', 'motif', 'jugement_lu_par_le_programme', 'cause_proposee', 'ancien_dossier'], extrasaction='ignore'); w.writeheader(); w.writerows(O)
print(len(O), collections.Counter((x['priorite'], x['specialite']) for x in O), collections.Counter(x['gravite'] for x in O))
