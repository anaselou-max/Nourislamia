"""Même numéro, même texte ? Table de concordance à éprouver AVANT de comparer deux numérotations.
Usage : python3 -I outils/biblio01b/concordance.py <dossier>
1. Pour chaque numéro porté par les deux, part des suites de cinq mots communes. 2. Pour chaque numéro sans entrée chez nous, l'entrée qui porte son texte.
3. Muwatta' : textes de l'édition nommée presque introuvables chez nous, par chapitre."""
import collections, csv, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import neuf_recueils as N
import pandas as pd
from multiprocessing import Pool
G = lambda w: set(zip(w, w[1:], w[2:], w[3:], w[4:]))


def unites(b):
    t = pd.read_parquet(N.D / 'livres6.parquet', filters=[('book_id', '==', N.E[b][0])]); s = '\n'.join(N.sans(x) for x in t.text); der, M = 0, []
    if b == 'ahmad': s = s[s.find('مسند أبي بكر الصديق'):]
    for m in re.finditer(r'(?:^|\n|\s)\[?(\d{1,5})\]? ?(?:\(\d+\) ?)?(?:م )?[-–] ?(?=[^\d])', s):
        if der < int(m[1]) <= der + 60: M.append(m); der = int(m[1])
    return {int(m[1]): s[m.end():(M[i + 1].start() if i + 1 < len(M) else None)] for i, m in enumerate(M)}


def un(b):
    U = unites(b); L = [(s[0], G(N.nu(' '.join(y for y in s[2:5] if isinstance(y, str))))) for s in N.nous(b) if s[1] != 'k']; par = collections.defaultdict(list); inv = collections.defaultdict(set)
    for k, (i, g) in enumerate(L):
        for n in re.findall(r'\d+', i.split('~')[0].split(':')[-1]): par[int(n)].append(k)
        for q in g: inv[q].add(k)
    c = collections.Counter(); dec = collections.Counter(); trous = []
    for n, x in U.items():
        g = G(N.nu(x)[:120])
        if len(g) < 8: continue
        if n in par:
            c['numéros portés par les deux'] += 1; m = max(len(g & L[k][1]) / len(g) for k in par[n]); c['même texte sous le même numéro (moitié des suites de cinq mots)'] += m >= .5
            if m < .5:
                v = collections.Counter(k for q in g for k in inv.get(q, ())).most_common(1)
                if v and v[0][1] / len(g) >= .5: c['  autre numéro chez nous'] += 1; z = re.findall(r'\d+', L[v[0][0]][0].split(':')[-1]); dec[int(z[0]) - n] += 1 if z else 0
                else: c['  texte peu retrouvé'] += 1
        else:
            v = collections.Counter(k for q in g for k in inv.get(q, ())).most_common(1); trous.append({'recueil': b, 'numero_edition': n, 'notre_entree_la_plus_proche': L[v[0][0]][0] if v else '', 'part_du_texte_%': round(100 * v[0][1] / len(g)) if v else 0})
    return b, dict(c), dec.most_common(5), trous


def muwatta():
    t = pd.read_parquet(N.D / 'livres6.parquet', filters=[('book_id', '==', '1699')]); S = set()
    for s in N.nous('malik'): S |= G(N.nu(' '.join(y for y in s[2:5] if isinstance(y, str))))
    s = '\n'.join(N.sans(x) for x in t.text); P = [m for m in re.finditer(r'(كتاب [^\n]{2,40}?)\s{2,}باب', s)]; R = collections.OrderedDict(); tot = [0, 0]
    for i, m in enumerate(P):
        w = N.nu(s[m.start():(P[i + 1].start() if i + 1 < len(P) else None)]); g = list(zip(w, w[1:], w[2:], w[3:], w[4:])); v = sum(q in S for q in g); r = R.setdefault(m[1].strip(), [0, 0]); r[0] += len(g); r[1] += v; tot[0] += len(g); tot[1] += v
    return {'part_du_texte_de_l_edition_retrouvee_%': round(100 * tot[1] / max(1, tot[0]), 1), 'par_livre_%': {k: round(100 * v / n) for k, (n, v) in R.items() if n > 100}}


def main():
    with Pool(3) as P: X = P.map(un, ['bukhari', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'ahmad', 'darimi'], chunksize=1)
    m = muwatta(); (N.ICI / 'concordance.json').write_text(json.dumps({'concordance': {b: {**c, 'decalages_les_plus_frequents': d} for b, c, d, _ in X}, 'muwatta': m}, ensure_ascii=False, indent=1) + '\n')
    T = [t for *_, t in X for t in t]
    with open(N.ICI / 'numeros-sans-entree-concordance.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, T[0]); w.writeheader(); w.writerows(T)
    for b, c, d, t in X: print(b, c, d, 'sans entrée', len(t), 'dont retrouvés à 50 %', sum(x['part_du_texte_%'] >= 50 for x in t))
    print(m)


if __name__ == '__main__': main()
