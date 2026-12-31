"""Un numéro prouve-t-il le récit ? Non : ici, chaque texte est comparé à celui de l'autre base sous le même numéro. Lecture seule, sans réseau, sans IA.
1. les six recueils : notre texte contre celui de la base d'où viennent les degrés ; 2. le recueil que lit l'IA contre la bibliothèque ; 3. les guides et les formules contre la bibliothèque.
Usage : python3 outils/biblio01b5/correspondance.py <dossier des q-<recueil>.parquet>"""
import collections, csv, gzip, json, pathlib, re, sys
from multiprocessing import Pool
import pandas as pd
RAC = pathlib.Path(__file__).resolve().parents[2]; SRC = pathlib.Path(sys.argv[1]); OUT = RAC / 'docs/science/biblio-01b5/donnees/correspondance.csv'
SIX = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah']; lire = lambda f: json.loads(gzip.open(RAC / f).read())
def nu(s): return re.sub('[^ء-ي ]', ' ', re.sub('[أإآٱ]', 'ا', re.sub('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed]', '', s or '')).replace('ى', 'ي').replace('ة', 'ه'))
VIDES = set(nu('صلى الله عليه وسلم رضي الله عنه عنها عنهما قال حدثنا أخبرنا عن بن أن').split())
def suites(s): m = [x for x in nu(s).split() if x not in VIDES]; return {tuple(m[i:i + 2]) for i in range(max(1, len(m) - 1))} if m else set()
part = lambda a, b: len(a & b) / max(1, min(len(a), len(b)))
def biblio(b): return {s[0]: suites(' '.join(x for x in s[2:5] if isinstance(x, str))) for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.gz')) for s in lire(f.relative_to(RAC)) if s[1] == 'h'}
def recueil(b):
    T = biblio(b); q = pd.read_parquet(SRC / f'q-{b}.parquet'); col = next(c for c in ('arabic', 'arabic_text', 'text_ar', 'text', 'hadith_text') if c in q.columns); Q = {str(n): suites(t) for n, t in zip(q.hadith_number, q[col])}; R = []; g = bool(b not in ('bukhari', 'muslim'))
    pub = {s[0]: s[5] for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.gz')) for s in lire(f.relative_to(RAC)) if s[1] == 'h' and len(s) > 5} if g else {}
    c = collections.Counter(); deux = {k.split('~')[0] for k in T if '~' in k}; vus = 0
    for k, t in T.items():
        n = k.split('~')[0]; o = Q.get(n) or Q.get(n.split(',')[0]) or Q.get(re.sub(r'\D.*', '', n)); vus += 1
        if o is None: c['sans équivalent'] += 1; etat, p = 'aucun texte sous ce numéro dans l’autre base', ''
        else:
            p = part(t, o); etat = 'même texte' if p >= .6 else 'proche' if p >= .35 else 'AUTRE RÉCIT'; c[etat] += 1; p = round(p, 2)
        if b != 'muslim' and (etat != 'même texte' or n in deux):      # Muslim : l'autre base suit une autre numérotation, et aucun degré n'y est joint
             R.append({'ou': b, 'numero': k, 'numero_double': 'oui' if n in deux else '', 'commun': p, 'constat': etat, 'avis_publies': ' ; '.join(f"{x[0]} {x[1]}{' (' + x[2] + ')' if len(x) > 2 else ''}" for x in pub.get(k, []))})
    return b, vus, c, R, T
if __name__ == '__main__':
    with Pool(4) as p: L = p.map(recueil, SIX, 1)
    R = []; T = {}
    for b, n, c, r, t in L: print(b, n, 'récits', dict(c), '| autre récit avec un avis publié :', [x['numero'] for x in r if x['constat'] == 'AUTRE RÉCIT' and x['avis_publies']][:30]); R += r; T[b] = t
    def suivre(ou, liste, permis=lambda x: True):
        c = collections.Counter()
        for i, t in liste:
            b, n = i.split(':'); l = [k for k in T[b] if n in k.replace(' ', '').split(',') or re.fullmatch(re.escape(n) + r'(~\d+)?', k)] or [k for k in T[b] if re.fullmatch(re.sub(r'\D.*', '', n) + r'[a-z]*(~\d+)?', k)]
            ps = {k: part(suites(t), T[b][k]) for k in l}; m = max(ps.values(), default=0); e = 'même texte' if m >= .6 else 'proche' if m >= .35 else 'AUTRE RÉCIT'; c[e] += 1
            if e != 'même texte': R.append({'ou': ou, 'numero': i, 'numero_double': 'oui' if len(l) > 1 else '', 'commun': round(m, 2), 'constat': e, 'avis_publies': ''})
        print(ou, len(liste), dict(c), [(x['numero'], x['commun']) for x in R if x['ou'] == ou][:12])
    H = lire('assets/imam/hadiths.json.gz'); suivre('recueil de l’IA, permis', [(h['i'], h['t']) for h in H if not h.get('m')]); suivre('recueil de l’IA, retenus', [(h['i'], h['t']) for h in H if h.get('m')])
    suivre('guides Hajj et Omra', [(h['r'] + ':' + h['n'], h['ar']) for h in json.loads((RAC / 'assets/rites/sources.json').read_text())['hadiths'].values()])
    with open(OUT, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(R[0])); w.writeheader(); w.writerows(R)
