"""Contrôle interne des 47 livres : début, fin, vides, restes de numérisation, répétitions, puis textes communs entre livres.
Usage : python3 outils/biblio01/structure.py     (sans réseau, lecture seule, moins d'une minute)
Ce contrôle trouve des signes de défaut. Il ne prouve jamais qu'un livre est entier : il faudrait l'imprimé."""
import hashlib
from collections import Counter, defaultdict
from multiprocessing import Pool
from commun import *
RESTES = {'balises': r'<\s*/?\s*[a-z]+|&[a-z]+;|&#\d+;|\[/?commentary|type=', 'syntaxe_wiki': r'\{\{|\}\}|\[\[|\]\]|تصنيف:|ملف:', 'numerisation_signalee': r'\[as\d\]|غير واضح|غير مقروء|انتهت المخطوطة|بياض في الأصل|سقط من الأصل', 'lettre_inconnue': '\ufffd', 'lettres_non_arabes': r'[A-Za-z]{3,}', 'lettres_persanes': '[\u067e\u0686\u0698\u06a9\u06af\u06cc]'}
MIN = 60    # lettres : en dessous, une formule commune n'est pas une répétition


def un(b):
    U = unites(b); P = [u for u in U if u[1] != 'k']; T = [texte(u) for u in P]; N = [norme(t) for t in T]
    r = {'livre': b, 'unites': len(U), 'titres': len(U) - len(P), 'passages': len(P), 'lettres': sum(len(n.replace(' ', '')) for n in N), 'vides': [u[0] for u, t in zip(P, T) if not t.strip()]}
    for k, m in RESTES.items():
        q = [u[0] for u, t in zip(P, T) if re.search(m, t)]; r[k] = len(q); r[k + '_exemples'] = q[:6]
    g = defaultdict(list)
    for u, n in zip(P, N):
        if len(n) >= MIN: g[n].append(u[0])
    d = [v for v in g.values() if len(v) > 1]; r['groupes_identiques'] = len(d); r['passages_en_trop'] = sum(len(v) - 1 for v in d); r['identiques_exemples'] = ['='.join(v[:4]) for v in d[:6]]
    r['titres_suivis_d_un_titre'] = sum(a[1] == 'k' and c[1] == 'k' and a[2] == c[2] for a, c in zip(U, U[1:]))
    r['premier'], r['dernier'] = ' '.join(T[0].split()[:14]), ' '.join(T[-1].split()[-14:]); r['premier_repere'], r['dernier_repere'] = P[0][0], P[-1][0]
    r['parties_absentes_annoncees_par_l_app'] = (registre()['editions'][b].get('tm') or {}).get('a', [])
    # Pour comparer les livres entre eux : le texte entier, et des morceaux de douze mots (contenance)
    f = [(hashlib.md5(n.encode()).hexdigest()[:16]) for n in N if len(n) >= MIN]
    return r, f


def main():
    ids = sorted(registre()['editions'], key=lambda b: -registre()['editions'][b]['u'])
    with Pool(4) as P: S = P.map(un, ids, chunksize=1)
    R = [r for r, _ in S]; ou = defaultdict(Counter)
    for r, f in S:
        for h in f: ou[h][r['livre']] += 1
    paires = Counter()
    for c in ou.values():
        for a in c:
            for b in c:
                if a < b: paires[(a, b)] += 1
    total = sum(sum(c.values()) for c in ou.values())
    entre = {'seuil_en_lettres': MIN, 'passages_annonces': sum(e['u'] for e in registre()['editions'].values()), 'passages_comptes': sum(r['passages'] for r in R), 'passages_assez_longs': total, 'textes_distincts_parmi_eux': len(ou), 'passages_trop_courts_pour_comparer': sum(r['passages'] for r in R) - total,
             'textes_presents_dans_plusieurs_livres': sum(len(c) > 1 for c in ou.values()), 'paires': [{'a': a, 'b': b, 'textes_identiques': n} for (a, b), n in paires.most_common(40)],
             'note': 'Identité exacte après retrait des voyelles et de la ponctuation. Un même récit écrit autrement compte pour deux textes.'}
    ecrire('structure.json', R); ecrire('doublons-entre-livres.json', entre)
    ecrire_csv('structure.csv', [{k: v for k, v in r.items()} for r in R]); ecrire_csv('doublons-entre-livres.csv', entre['paires'])
    print({k: v for k, v in entre.items() if k != 'paires'}, entre['paires'][:14])
    for r in R: print(r['livre'], r['passages'], r['lettres'], 'vides', len(r['vides']), 'bal', r['balises'], 'wiki', r['syntaxe_wiki'], 'num', r['numerisation_signalee'], 'latin', r['lettres_non_arabes'], 'pers', r['lettres_persanes'], 'dbl', r['passages_en_trop'])


if __name__ == '__main__': main()
