"""Les neuf recueils face à une édition nommée : le TEXTE d'abord, jamais le numéro seul.
Usage : python3 -I outils/biblio01b/neuf_recueils.py <dossier>    (<dossier>/livres6.parquet, voir origine_degres.py ; livre 25794 : même fichier)
Pour chaque texte numéroté de l'édition, part de ses suites de cinq mots que notre livre contient quelque part. Moins de la moitié : « à regarder », pas « absent ».
La copie de l'édition est elle-même une saisie (Shamela) : elle nomme son imprimé, personne n'a ouvert cet imprimé."""
import collections, csv, gzip, json, pathlib, re, sys
from multiprocessing import Pool
import pandas as pd
D = pathlib.Path(sys.argv[1]); RAC = pathlib.Path(__file__).resolve().parents[2]; ICI = RAC / 'docs/science/biblio-01b/donnees'
SIG = re.compile('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed\u200b-\u200f\u202a-\u202e]'); CH = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
sans = lambda s: SIG.sub('', s or '').translate(CH)
nu = lambda s: re.sub(' +', ' ', re.sub('[^\u0621-\u064a ]', ' ', re.sub(r'صل[يى] الله عليه وسلم|رضي الله عنه(?:ما|م|ا)?', ' ', sans(s).translate(str.maketrans('أإآٱىةؤئ', 'اااايهوي'))))).split()
E = {'bukhari': ('1681', 'as-Sultaniyya, Bulaq, 1311 H (copie Shamela)'), 'muslim': ('1727', "Muhammad Fu'ad Abd al-Baqi, 'Isa al-Babi al-Halabi, Le Caire (copie Shamela)"), 'abudawud': ('1726', "Muhammad Muhyi ad-Din Abd al-Hamid, al-Maktaba al-'Asriyya (copie Shamela)"),
     'tirmidhi': ('1435', "Shakir, Abd al-Baqi, Ibrahim 'Atwa, Mustafa al-Babi al-Halabi, 1975 (copie Shamela)"), 'nasai': ('829', "al-Maktaba at-Tijariyya, 1930, numéros d'Abu Ghudda (copie Shamela)"), 'ibnmajah': ('1198', "Muhammad Fu'ad Abd al-Baqi, 'Isa al-Babi al-Halabi (copie Shamela)"),
     'malik': ('1699', "Yahya al-Laythi, Muhammad Fu'ad Abd al-Baqi (copie Shamela)"), 'ahmad': ('25794', "al-Arna'ut et autres, ar-Risala (copie Shamela)"), 'darimi': ('21795', 'Husayn Salim Asad, Dar al-Mughni, 2000 (copie Shamela)')}


def nous(b):
    x = json.loads(gzip.open(RAC / f'assets/livres/{b}/index.json.gz').read()); L = []
    for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.json.gz')): L += json.loads(gzip.open(f).read())
    return L


def un(b):
    livre, nom = E[b]; L = nous(b); S = set(); T = []
    for s in L:
        w = nu(' '.join(y for y in s[2:5] if isinstance(y, str))); T.append((s[0], s[1], w)); S.update(zip(w, w[1:], w[2:], w[3:], w[4:]))
    t = pd.read_parquet(D / 'livres6.parquet', filters=[('book_id', '==', livre)]); suite = '\n'.join(sans(x) for x in t.text)
    # Une unité commence à un numéro suivi d'un tiret ; le numéro doit avancer dans l'ordre du livre
    M = [m for m in re.finditer(r'(?:^|\n|\s)\[?(\d{1,5})\]? ?(?:\(\d+\) ?)?(?:م )?[-–] ?(?=[^\d])', suite)]; U, der = [], 0
    if b in ('muslim', 'malik'): M = [m for m in re.finditer(r'(?:^|\n)\s*(\d{1,4}) ?- ', suite)]; U = [(int(m[1]), suite[m.end():(M[i + 1].start() if i + 1 < len(M) else None)]) for i, m in enumerate(M)]
    else:
        gardes = []
        for m in M:
            n = int(m[1])
            if der < n <= der + 60: gardes.append(m); der = n
        U = [(int(m[1]), suite[m.end():(gardes[i + 1].start() if i + 1 < len(gardes) else None)]) for i, m in enumerate(gardes)]
    vus = []
    for n, x in U:
        w = nu(x)[:120]; g = list(zip(w, w[1:], w[2:], w[3:], w[4:])); vus.append((n, len(w), sum(k in S for k in g) / len(g) if g else None, x[:110].replace('\n', ' ').strip()))
    longs = [v for v in vus if v[1] >= 12]; bas = [v for v in longs if v[2] is not None and v[2] < .5]; tres = [v for v in longs if v[2] is not None and v[2] < .15]
    # À l'envers : nos textes que l'édition ne porte pas
    Z = nu(suite); SE = set(zip(Z, Z[1:], Z[2:], Z[3:], Z[4:])); inv = []
    for i, k, w in T:
        if k != 'k' and len(w) >= 12:
            g = list(zip(w, w[1:], w[2:], w[3:], w[4:]))[:115]; c = sum(q in SE for q in g) / len(g)
            if c < .5: inv.append((i, round(c, 2)))
    nos = set()
    for i, k, w in T:
        if k != 'k':
            for q in re.findall(r'\d+', i.split('~')[0]): nos.add(int(q))
            for a, z in re.findall(r'(\d+)-(\d+)', i): nos |= set(range(int(a), int(z) + 1))
    par = collections.defaultdict(list); [par[v[0]].append(v) for v in vus]; maxi = max(nos); trous = []
    if b != 'malik' and b != 'muslim':
        for n in range(1, maxi + 1):
            if n not in nos: v = par.get(n); trous.append({'recueil': b, 'numero_sans_entree': n, 'edition': nom, 'dans_l_edition': 'oui' if v else 'numéro non lu dans la copie', 'part_du_texte_trouvee_chez_nous_%': round(100 * max((x[2] or 0) for x in v)) if v else '', 'debut_dans_l_edition': v[0][3] if v else ''})
    return b, {'edition_de_comparaison': nom, 'livre_shamela': int(livre), 'textes_numerotes_dans_l_edition': len(U), 'dernier_numero_edition': max(v[0] for v in vus), 'nos_passages': sum(k != 'k' for _, k, _ in T), 'textes_longs_compares': len(longs), 'retrouves_a_50_%_ou_plus': len(longs) - len(bas), 'a_regarder_moins_de_50_%': len(bas), 'dont_moins_de_15_%': len(tres), 'numeros_a_regarder': [v[0] for v in bas][:400], 'nos_textes_peu_presents_dans_l_edition': len(inv), 'exemples_inverses': inv[:15]}, trous, [{'recueil': b, 'numero_edition': v[0], 'mots': v[1], 'part_trouvee_%': round(100 * v[2]), 'debut': v[3]} for v in bas]


def main():
    ICI.mkdir(parents=True, exist_ok=True)
    with Pool(3) as P: X = P.map(un, E, chunksize=1)
    R = {b: r for b, r, _, _ in X}; T = [t for *_, t, _ in X for t in t]; A = [a for *_, a in X for a in a]
    (ICI / 'neuf-recueils-edition-nommee.json').write_text(json.dumps(R, ensure_ascii=False, indent=1) + '\n')
    for nom, L in (('numeros-sans-entree.csv', T), ('textes-a-regarder.csv', A)):
        with open(ICI / nom, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, L[0]); w.writeheader(); w.writerows(L)
    for b, r in R.items(): print(b, {k: v for k, v in r.items() if k not in ('numeros_a_regarder', 'exemples_inverses', 'edition_de_comparaison')}, r['numeros_a_regarder'][:8])
    for t in T: print(t['recueil'], t['numero_sans_entree'], t['dans_l_edition'], t['part_du_texte_trouvee_chez_nous_%'], t['debut_dans_l_edition'][:70])


if __name__ == '__main__': main()
