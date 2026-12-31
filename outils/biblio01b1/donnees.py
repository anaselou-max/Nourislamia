"""Écrit attributions-donnees.js : la liste de 01B, à laquelle s'ajoute ce que le contre-audit a trouvé. Rien n'en est jamais retiré automatiquement.
Usage : python3 -I outils/biblio01b1/donnees.py <sortie de contre_audit.py> <attributions-donnees.js de 01B> <hadith.db> <reserves.csv>"""
import collections, csv, json, pathlib, re, sqlite3, sys
RAC = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAC / 'outils/bibliotheque')); sys.dont_write_bytecode = True; import garde_degres as G
D, VIEUX, DB, RES = map(pathlib.Path, sys.argv[1:5]); L = list(csv.DictReader(open(D / 'degres.csv', encoding='utf-8-sig'))); V = {k: json.loads(v) for k, v in re.findall(r'export const (\w+) = (\{.*\});', VIEUX.read_text())}
ens = lambda t, b, n=None: set((V[t].get(b, {}).get(n, '') if n else V[t].get(b, '')).split()); n0 = lambda l: l['numero'].split('~')[0]; B = ['abudawud', 'tirmidhi', 'nasai', 'ibnmajah']
C = {b: {k: ens('CONTRAIRES', b, k) for k in V['CONTRAIRES'][b]} for b in B}; A = {b: ens('ABSENTS', b, 'Shuaib Al Arnaut') for b in V['ABSENTS']}; R = {b: ens('RESERVES', b) for b in B}; P = collections.defaultdict(set); m = collections.Counter()
for l in csv.DictReader(open(RES, encoding='utf-8-sig')):
    b, n = l['reference'].split(':'); m['réserve nouvelle'] += n not in R[b]; R[b].add(n)
    if l['type'] == 'silence' or l['tete_contraire_a_l_affichage'] == 'True': m['réserve dont le sens affiché est contraire, ou silence'] += n not in C[b].setdefault('Al-Albani', set()); C[b]['Al-Albani'].add(n)
c = sqlite3.connect(f'file:{DB}?mode=ro', uri=True); T = {}
for b, col in {'abudawud': 10, 'tirmidhi': 30, 'nasai': 3, 'ibnmajah': 38}.items():
    for n, a in c.execute('select c4,c13 from hadith_content where c1=?', (col,)): T.setdefault((b, str(n).strip()), a or '')
for l in L:
    b, n, a, e = l['recueil'], n0(l), G.sens_ar(l['jugement_imprime']), G.sens_en(l['valeur_affichee'])
    if l['nom_affiche'] == 'Al-Albani':
        if l['numero_concordant'] == 'True' and a and e and a != e: m['al-Albani contredit, nouveau'] += n not in C[b]['Al-Albani']; C[b]['Al-Albani'].add(n)
        if l['preuve'] == 'page non retrouvée' and not ('لباني' in T.get((b, n), '') and G.sens_ar(T[b, n]) == e): P[b].add(n)
    if l['preuve'] == 'note présente, jugement absent': m['al-Arna’ut absent de sa note, nouveau'] += n not in A[b]; A[b].add(n)
tri = lambda s: ' '.join(sorted(s, key=lambda n: (int(re.match(r'\d+', n)[0]), n))); js = lambda o: json.dumps(o, ensure_ascii=False)
(RAC / 'attributions-donnees.js').write_text('// attributions-donnees.js — Écrit par outils/biblio01b1/donnees.py, jamais à la main. Des numéros de hadiths, aucun jugement.\n'
  '// CONTRAIRES : nos sources se contredisent sur ce que ce savant a dit, ou il s’est tu. ABSENTS : jugement non retrouvé dans sa note. RESERVES : le jugement imprimé porte une précision que notre base a perdue. PROBABLES : aucun second témoin retrouvé.\n'
  f'export const CONTRAIRES = {js({b: {k: tri(s) for k, s in sorted(v.items())} for b, v in C.items()})};\nexport const ABSENTS = {js({b: {"Shuaib Al Arnaut": tri(s)} for b, s in A.items()})};\nexport const RESERVES = {js({b: tri(s) for b, s in R.items()})};\nexport const PROBABLES = {js({b: {"Al-Albani": tri(P[b])} for b in B})};\n')
print(dict(m), 'contraires', {b: {k: len(s) for k, s in v.items()} for b, v in C.items()}, 'absents', {b: len(s) for b, s in A.items()}, 'réserves', sum(map(len, R.values())), 'probables', {b: len(s) for b, s in P.items()})
