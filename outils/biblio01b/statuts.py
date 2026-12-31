"""Statut de chaque attribution (A à E), ligne par ligne, et ce que l'app doit mettre en quarantaine.
Usage : python3 -I outils/biblio01b/statuts.py <dossier>   (après origine_degres.py et noms_restants.py)
Écrit attributions-donnees.js (numéros seulement, lu par attributions-hadith.js), registre-attributions.csv et echantillon-aleatoire.csv.
A documentée · B probable · C non démontrée · D contradictoire (nos sources se contredisent) · E démontrée incorrecte."""
import collections, csv, gzip, html, json, pathlib, random, re, sqlite3, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import origine_degres as O, noms_restants as Z
import pandas as pd
D, ICI, RAC = O.D, O.ICI, O.ICI.parents[3]; lire = lambda n: list(csv.DictReader(open(ICI / n, encoding='utf-8-sig')))
num = lambda n: (int(re.match(r'\d+', n)[0]), n)


def app(b):
    for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.gz')):
        for s in json.loads(gzip.open(f).read()):
            if len(s) > 5 and isinstance(s[5], list): yield s[0], s[5]


def main():
    B = {b: O.base(b) for b in O.EDITEURS}; d = collections.defaultdict(lambda: collections.defaultdict(set)); r = collections.defaultdict(set); motifs = collections.Counter()
    for l in lire('origine-editeurs.csv'):
        a, x = l['verdict_traduit'], l['valeur_al_Albani_de_la_base']
        if a and x and O.famille(a) != O.famille(x): d[l['recueil']]['Al-Albani'].add(l['numero']); motifs['al-Albani : étiquette imprimée de l’autre camp'] += 1
    for l in lire('reserves-perdues.csv'): r[l['recueil']].add(l['numero'])
    c = sqlite3.connect(f'file:{D}/npm/package/data/hadith.db?mode=ro', uri=True); COL = {'abudawud': 10, 'tirmidhi': 30, 'nasai': 3, 'ibnmajah': 38}
    urn = {str(q[0]): (q[1] or '') for q in c.execute('select c0,c7 from hadith_en_content where c2 in (10,30,3,38)')}
    for b, col in COL.items():
        for n, u, ch, t, ar in c.execute('select c4,c0,c6,c7,c13 from hadith_content where c1=?', (col,)):
            n = str(n).strip()
            if n not in B[b] or not O.meme((ch or '') + ' ' + (t or ''), B[b][n][0], .7): continue
            g = B[b][n][1]; m = O.anglais(re.sub(r'\(.*', '', ar or '')) if 'لباني' in (ar or '') else ''; e = urn.get(str(u), '')
            if m and 'Al-Albani' in g and O.famille(m) != O.famille(g['Al-Albani']): motifs['al-Albani : sunnah.com dit l’autre camp'] += n not in d[b]['Al-Albani']; d[b]['Al-Albani'].add(n)
            if 'Darussalam' in e and 'Zubair Ali Zai' in g:
                x, y = Z.ZUB(e.split('(')[0]), Z.ZUB(g['Zubair Ali Zai'])
                if x != y and 'autre' not in (x, y): d[b]['Zubair Ali Zai'].add(n); motifs['Zubair : sunnah.com dit l’autre camp'] += 1
    # al-Arna'ut : verdict cherché dans sa note, page lue, et absent
    L6 = pd.read_parquet(D / 'livres6.parquet'); abs_ = collections.defaultdict(set)
    for b, livre in (('abudawud', '117359'), ('ibnmajah', '98138')):
        x = L6[L6.book_id == livre]; P = [(O.sans(a) or '', O.sans(n) if n != 'None' else '') for a, n in zip(x.text, x.foot_note)]; idx = collections.defaultdict(list)
        for i, (a, _) in enumerate(P):
            for m in re.finditer(r'(?:^|\s)(\d{1,4}) ?- (?=\S)', a): idx[m[1]].append(i)
        CIBLE = {'Sahih': 'صحيح', 'Daif': 'ضعيف', 'Hasan': 'حسن', 'Sahih Lighairihi': 'صحيح لغيره', 'Hasan Lighairihi': 'حسن لغيره', 'Very Daif': 'ضعيف جدا', 'Hasan Sahih': 'صحيح|حسن', 'Mawdu': 'موضوع|كذب', 'Sanad Daif': 'ضعيف', 'Munkar': 'منكر'}
        for n, (t, g) in B[b].items():
            v = g.get('Shuaib Al Arnaut'); q = [i for i in idx.get(n, []) if O.meme(' '.join(O.nu(t).split()[:25]), P[i][0] + (P[i + 1][0] if i + 1 < len(P) else ''), .8)] if v in CIBLE else []
            if q and not re.search(CIBLE[v], ' '.join(O.nu(P[j][1]) for j in range(q[0], min(q[0] + 3, len(P))))): abs_[b].add(n)
    tri = lambda s: sorted(s, key=num)
    (RAC / 'attributions-donnees.js').write_text("// attributions-donnees.js — Écrit par outils/biblio01b/statuts.py, jamais à la main. Des numéros de hadiths, aucun jugement.\n"
        "// CONTRAIRES : nos sources se contredisent sur ce que ce savant a dit. ABSENTS : verdict cherché dans sa note, et pas trouvé. RESERVES : le verdict imprimé porte une réserve que notre base a perdue.\n"
        + f"export const CONTRAIRES = {json.dumps({b: {k: ' '.join(tri(s)) for k, s in sorted(v.items())} for b, v in d.items()}, ensure_ascii=False)};\n"
        + f"export const ABSENTS = {json.dumps({b: {'Shuaib Al Arnaut': ' '.join(tri(s))} for b, s in abs_.items()})};\nexport const RESERVES = {json.dumps({b: ' '.join(tri(s)) for b, s in r.items()})};\n")
    print(motifs, {b: {k: len(s) for k, s in v.items()} for b, v in d.items()}, {b: len(s) for b, s in abs_.items()}, {b: len(s) for b, s in r.items()})
    # Registre : ce que l'app affichait, par recueil et par nom
    bash = {l['numero']: l['statut'] for l in lire('origine-bashar.csv')}; NOM = {b: e[0] for b, e in O.EDITEURS.items()}; R = []
    for b in O.EDITEURS:
        k = collections.defaultdict(collections.Counter)
        for n, g in app(b):
            for q, v in g:
                n0 = n.split('~')[0]; s = 'E' if q == NOM[b] else bash.get(n0, 'C') if q.startswith('Bashar') else 'D' if n0 in d[b].get(q, ()) else 'C' if n0 in abs_[b] and q.startswith('Shuaib') else 'A' if q == 'Al-Albani' or q.startswith('Shuaib') else ('C' if b == 'abudawud' else 'B')
                k[q][s] += 1
        for q, v in k.items(): R.append({'recueil': b, 'nom': q, 'affiches_avant': sum(v.values()), **{s: v[s] for s in 'ABCDE'}, 'affiches_apres_en_developpement': v['A'] + v['B']})
    O.ecrire('registre-attributions.csv', R); T = collections.Counter(); [T.update({s: x[s] for s in 'ABCDE'}) for x in R]; print(*R, sep='\n'); print(dict(T), sum(T.values()))
    # Échantillon tiré au sort (graine fixe), dans les pages lues sur shamela.ws, par recueil et par verdict
    E = {l['recueil'] + l['numero']: l for l in lire('origine-editeurs.csv')}; ID = {str(e[2]): b for b, e in O.EDITEURS.items()}; pris = collections.defaultdict(list)
    for f in sorted((D / 'pages').glob('*.html')):
        l, p = f.stem.split('-')[:2]
        if l not in ID: continue
        m = re.search(r'<div class="nass[^>]*>(.*?)(?=تحميل الصفحة التالية|<script)', f.read_text(encoding='utf8', errors='replace'), re.S); t = O.sans(html.unescape(re.sub('<[^>]+>', ' ', m[1]))).translate(O.CH) if m else ''; v = re.search(r'\[\s*حكم الألباني\s*\]\s*:?\s*([^\n\[]{2,60})', t); n = re.search(r'(?:^|\s)(\d{1,4}) ?- ', t[:80])
        if v and n and ID[l] + n[1] in E and O.meme(B[ID[l]][n[1]][0], t): x = E[ID[l] + n[1]]; pris[ID[l], O.famille(x['valeur_sous_le_nom_affiche']), x['base_distingue_les_deux']].append({'recueil': ID[l], 'numero': n[1], 'nom_affiche': x['nom_affiche'], 'valeur_affichee': x['valeur_sous_le_nom_affiche'], 'lu_en_ligne': 'حكم الألباني : ' + v[1].strip(), 'page': f'https://shamela.ws/book/{l}/{p}'})
    random.seed(20261231); X = [y for k in sorted(pris) for y in random.sample(pris[k], min(5, len(pris[k])))]; O.ecrire('echantillon-aleatoire.csv', X); print(len(X), sum(O.famille(O.anglais(x['lu_en_ligne'].split(':', 1)[1])) == O.famille(x['valeur_affichee']) for x in X), X[:2])


if __name__ == '__main__': main()
