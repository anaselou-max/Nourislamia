"""Écrit assets/livres/reserves.json : les réserves d'al-Albani dont le texte arabe complet est dans le paquet npm « hadith » (licence MIT déclarée, déjà source des recueils de l'app).
Rien n'y vient de Shamela, qui a seulement servi à vérifier que le texte est le même. Usage : python3 -I outils/biblio01b2/reserves.py <relecture.csv> <hadith.db>"""
import csv, json, pathlib, re, sqlite3, sys
RAC = pathlib.Path(__file__).resolve().parents[2]; sys.dont_write_bytecode = True; sys.path.insert(0, str(RAC / 'outils/bibliotheque')); import garde_degres as G
V = json.loads(re.search(r'export const RESERVES = (\{.*\});', (RAC / 'attributions-donnees.js').read_text())[1]); O = {}
page = {(r['recueil'], r['numero']): r['jugement'] for r in csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')) if r['nom'] == 'Al-Albani'}
c = sqlite3.connect(f'file:{sys.argv[2]}?mode=ro', uri=True); ecart = 0
for b, col in {'abudawud': 10, 'tirmidhi': 30, 'nasai': 3, 'ibnmajah': 38}.items():
    voulus = set(V[b]['Al-Albani'].split())
    for n, a in c.execute('select c4,c13 from hadith_content where c1=?', (col,)):
        n = str(n).strip(); a = a or ''
        if n not in voulus or 'الألباني' not in a: continue
        t = re.sub(r'\s*\(\s*الألباني\s*\)\s*', ' ', a).strip(); m = lambda s: G.plat(s).replace(' ', '')
        if m(t) == m(page.get((b, n), '')): O[f'{b}:{n}'] = t
        else: ecart += 1; print('écart, non montré :', b, n, '|', t[:70], '|', page.get((b, n), '')[:70])
(RAC / 'assets/livres/reserves.json').write_text(json.dumps(dict(sorted(O.items(), key=lambda x: (x[0].split(':')[0], int(x[0].split(':')[1])))), ensure_ascii=False, indent=0) + '\n'); print(len(O), 'montrées,', ecart, 'écarts')
