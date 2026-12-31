"""Al-Albani, Zubair Ali Zai et Bashar : contrôle par d'autres chemins, puis statut de chaque attribution (A à E), nom par nom et ligne par ligne.
Usage : python3 -I outils/biblio01b/noms_restants.py <dossier>   (après origine_degres.py ; plus npm/package/data/hadith.db, paquet npm « hadith » 1.3.0, copie de sunnah.com)
Statuts : A documentée · B probable · C non démontrée · D contradictoire · E démontrée incorrecte."""
import collections, json, pathlib, re, sqlite3, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import origine_degres as O
import pandas as pd
D, ICI = O.D, O.ICI
ZUB = lambda g: 'faible' if re.search("da.?if|weak|munkar|mawdu|maudu|batil", g, re.I) else 'accepté' if re.search('sahih|hasan|agreed|authentic', g, re.I) else 'autre'


def main():
    B = {b: O.base(b) for b in O.EDITEURS}; c = sqlite3.connect(f'file:{D}/npm/package/data/hadith.db?mode=ro', uri=True); R = {}
    COL = {'abudawud': 10, 'tirmidhi': 30, 'nasai': 3, 'ibnmajah': 38}
    urn = {str(r[0]): (r[1] or '') for r in c.execute('select c0,c7 from hadith_en_content where c2 in (10,30,3,38)')}
    R['zubair'], R['albani'] = [], []
    for b, col in COL.items():
        k = collections.Counter(); a = collections.Counter(); et = collections.Counter(); ex = []
        for n, u, ch, t, ar in c.execute('select c4,c0,c6,c7,c13 from hadith_content where c1=?', (col,)):
            n = str(n).strip()
            if n not in B[b] or not O.meme((ch or '') + ' ' + (t or ''), B[b][n][0], .7): continue
            g = B[b][n][1]; a['hadiths recoupés (même numéro, même texte)'] += 1; m = O.anglais(re.sub(r'\(.*', '', ar or '')) if 'لباني' in (ar or '') else ''
            if m and 'Al-Albani' in g: a['verdict d’al-Albani dans sunnah.com'] += 1; a['identique mot pour mot'] += m == g['Al-Albani']; a['même famille'] += O.famille(m) == O.famille(g['Al-Albani'])
            e = urn.get(str(u), ''); et[re.sub(r'^.*?(\([^)]*\))?\s*$', r'\1', e)] += 1
            if 'Darussalam' in e and 'Zubair Ali Zai' in g:
                v = e.split('(')[0]; k['verdict « Darussalam » dans sunnah.com'] += 1; k['même famille'] += ZUB(v) == ZUB(g['Zubair Ali Zai']); k['faible des deux côtés'] += ZUB(v) == ZUB(g['Zubair Ali Zai']) == 'faible'; k['faible d’un côté au moins'] += 'faible' in (ZUB(v), ZUB(g['Zubair Ali Zai']))
                if ZUB(v) != ZUB(g['Zubair Ali Zai']): ex.append((n, v, g['Zubair Ali Zai'], g.get('Al-Albani')))
                if ZUB(g.get('Al-Albani', '')) != ZUB(g['Zubair Ali Zai']) and 'Al-Albani' in g: k['cas où il contredit al-Albani'] += 1; k['  … et sunnah.com le confirme'] += ZUB(v) == ZUB(g['Zubair Ali Zai'])
        print(b, dict(a), dict(k), et.most_common(3), ex[:3]); R['zubair'].append({'recueil': b, **k}); R['albani'].append({'recueil': b, **a})
    # Bashar : la parole d'at-Tirmidhi dans son édition même, et sa note
    L6 = pd.read_parquet(D / 'livres6.parquet'); x = L6[L6.book_id == '7895']; P = [(O.sans(t), O.sans(f) if f != 'None' else '') for t, f in zip(x.text, x.foot_note)]; idx = collections.defaultdict(list)
    for i, (t, _) in enumerate(P):
        for m in re.finditer(r'(?:^|\s)(\d{1,4}) ?- ', t[:80]): idx[m[1]].append(i)
    k = collections.Counter(); L = []; vus = []
    for n, (t, g) in B['tirmidhi'].items():
        v = g.get('Bashar Awad Maarouf')
        if not v: continue
        p = O.parole_tirmidhi(t); deb = ' '.join(O.nu(t).split()[:25]); q = [i for i in range(len(P)) if False] or [i for i in idx.get(n, []) if O.meme(deb, P[i][0], .8)]; page = P[q[0]] if q else ('', '')
        pe = O.parole_tirmidhi(page[0]); note = O.nu(page[1]); cle = {'Hasan Sahih': 'حسن صحيح', 'Hasan': 'حسن', 'Sahih': 'صحيح', 'Daif': 'ضعيف', 'Batil': 'باطل', 'Mauquf': 'موقوف'}[v]; dn = bool(re.search(cle, note))
        s = 'E' if v in (p, pe) else 'C'; k[f'{v} · {"parole d’at-Tirmidhi" if s == "E" else "note de l’édition" if dn else "origine non retrouvée"}'] += 1; L.append({'recueil': 'tirmidhi', 'numero': n, 'valeur': v, 'parole_d_at_Tirmidhi': p or pe, 'mot_present_dans_la_note_de_Bashar': dn, 'statut': s})
        if v == 'Daif' and len(vus) < 6: vus.append((n, note[:200], page[0][-200:]))
    print(k.most_common()); [print(v) for v in vus]; R['bashar'] = dict(k); O.ecrire('origine-bashar.csv', L)
    # Réserves : al-Albani exclut une partie du texte, la base n'en garde que « Sahih »
    rash = pd.read_parquet(D / 'rash.parquet'); res = []
    for b, (nom, livre, _) in O.EDITEURS.items():
        for n, l in O.par_numero(rash[rash.Book_name == livre].text).items():
            for t in l:
                m = re.split(r'\[\s*حكم الألباني\s*\]\s*:?', O.sans(t))
                if len(m) < 2 or n not in B[b] or not O.meme(B[b][n][0], m[0]): continue
                v = ' '.join(m[1].split())
                if re.search(r'دون|إلا |سوى|لكن|والصواب|والمحفوظ|مدرج|بزيادة|بلفظ', v): res.append({'recueil': b, 'numero': n, 'reserve_imprimee': v[:140], 'al_Albani_dans_la_base': B[b][n][1].get('Al-Albani', ''), 'sous_l_autre_nom': B[b][n][1].get(nom, '')})
    O.ecrire('reserves-perdues.csv', res); print('réserves', len(res), collections.Counter(r['recueil'] for r in res), collections.Counter(r['al_Albani_dans_la_base'] for r in res).most_common(6))
    import gzip; H = {h['i']: h for h in json.loads(gzip.open(O.ICI.parents[3] / 'assets/imam/hadiths.json.gz').read())}; tou = [r for r in res if f"{r['recueil']}:{r['numero']}" in H]; R['reserves'] = {'total': len(res), 'dans_le_recueil_de_l_IA': tou}; print(len(tou), tou[:12])
    (ICI / 'noms-restants.json').write_text(json.dumps(R, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__': main()
